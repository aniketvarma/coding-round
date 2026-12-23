import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Get,
  Param,
  Query,
  SerializeOptions,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';

import {
  ApiAcceptedResponse,
  ApiBadRequestResponse,
  ApiTags,
  ApiOkResponse,
  ApiNotFoundResponse,
  ApiUnauthorizedResponse,
  ApiUnprocessableEntityResponse,
} from '@nestjs/swagger';

import { AuthGuard, CurrentUser, type User } from '../auth/index.js';
import { API_PREFIX } from '../../platform/http/api-prefix.js';

import {
  type AcceptedCodeQuery,
  acceptedCodeQuerySchema,
  type AcceptedCodeResponse,
  acceptedCodeResponseSchema,
  type CreateSubmissionRequest,
  type CreateSubmissionResponse,
  createSubmissionRequestSchema,
  createSubmissionResponseSchema,
  type SolvedProblemsResponse,
  solvedProblemsResponseSchema,
  type SubmissionResponse,
  submissionIdSchema,
  submissionResponseSchema,
} from './submissions.dto.js';

import { SubmissionsService } from './submissions.service.js';

@ApiTags('submissions')
// Every route here needs a signed-in user: submitting records who sent the code, and reading checks it.
@UseGuards(AuthGuard)
@ApiUnauthorizedResponse({
  description: 'No session cookie, or the session is unknown or expired.',
})
@Controller('submissions')
export class SubmissionsController {
  constructor(private readonly submissionsService: SubmissionsService) {}

  @Post()
  // The verdict isn't ready yet; 202 says "accepted, check back".
  @HttpCode(HttpStatus.ACCEPTED)
  @SerializeOptions({ schema: createSubmissionResponseSchema })
  @ApiAcceptedResponse({
    description: 'The submission is queued for judging.',
    standardSchema: createSubmissionResponseSchema,
  })
  @ApiBadRequestResponse({ description: 'The body is malformed.' })
  @ApiUnprocessableEntityResponse({
    description:
      'No problem has this slug, or it is not offered in this language.',
  })
  async create(
    @Body({ schema: createSubmissionRequestSchema })
    body: CreateSubmissionRequest,
    @CurrentUser() user: User,
    @Res({ passthrough: true }) res: Response,
  ): Promise<CreateSubmissionResponse> {
    const submission = await this.submissionsService.create(body, user.id);
    res.location(`/${API_PREFIX}/submissions/${submission.id}`);
    return { data: submission };
  }

  // 'solved' and 'accepted' come before ':id': Express tries routes in the order they're declared, and ':id'
  // would otherwise claim them and answer 400 because they aren't UUIDs.
  @Get('solved')
  @SerializeOptions({ schema: solvedProblemsResponseSchema })
  @ApiOkResponse({
    description:
      'The problems you have solved: at least one accepted submission, in any language.',
    standardSchema: solvedProblemsResponseSchema,
  })
  async listSolved(@CurrentUser() user: User): Promise<SolvedProblemsResponse> {
    return { data: await this.submissionsService.listSolvedProblems(user.id) };
  }

  @Get('accepted')
  @SerializeOptions({ schema: acceptedCodeResponseSchema })
  @ApiOkResponse({
    description:
      'Your newest accepted code in each language for the problem; an empty list if you have not solved it.',
    standardSchema: acceptedCodeResponseSchema,
  })
  @ApiBadRequestResponse({
    description: 'problemSlug is missing or malformed.',
  })
  @ApiNotFoundResponse({ description: 'No problem has this slug.' })
  async listAccepted(
    @Query({ schema: acceptedCodeQuerySchema }) query: AcceptedCodeQuery,
    @CurrentUser() user: User,
  ): Promise<AcceptedCodeResponse> {
    return {
      data: await this.submissionsService.listLatestAcceptedCode(
        user.id,
        query.problemSlug,
      ),
    };
  }

  @Get(':id')
  @SerializeOptions({ schema: submissionResponseSchema })
  @ApiOkResponse({
    description: 'The submission status, and the verdict once it is judged.',
    standardSchema: submissionResponseSchema,
  })
  @ApiBadRequestResponse({ description: 'The id is not a UUID.' })
  @ApiNotFoundResponse({ description: 'You have no submission with this id.' })
  async getById(
    @Param('id', { schema: submissionIdSchema }) id: string,
    @CurrentUser() user: User,
  ): Promise<SubmissionResponse> {
    return { data: await this.submissionsService.getById(id, user.id) };
  }
}
