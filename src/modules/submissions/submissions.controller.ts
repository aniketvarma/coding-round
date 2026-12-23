import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Get,
  Param,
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
  type CreateSubmissionRequest,
  type CreateSubmissionResponse,
  createSubmissionRequestSchema,
  createSubmissionResponseSchema,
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
