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
} from '@nestjs/common';
import type { Response } from 'express';

import {
  ApiAcceptedResponse,
  ApiBadRequestResponse,
  ApiTags,
  ApiOkResponse,
  ApiNotFoundResponse,
  ApiUnprocessableEntityResponse,
} from '@nestjs/swagger';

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
    @Res({ passthrough: true }) res: Response,
  ): Promise<CreateSubmissionResponse> {
    const submission = await this.submissionsService.create(body);
    res.location(`/submissions/${submission.id}`);
    return { data: submission };
  }

  @Get(':id')
  @SerializeOptions({ schema: submissionResponseSchema })
  @ApiOkResponse({
    description: 'The submission status, and the verdict once it is judged.',
    standardSchema: submissionResponseSchema,
  })
  @ApiBadRequestResponse({ description: 'The id is not a UUID.' })
  @ApiNotFoundResponse({ description: 'No submission has this id.' })
  async getById(
    @Param('id', { schema: submissionIdSchema }) id: string,
  ): Promise<SubmissionResponse> {
    return { data: await this.submissionsService.getById(id) };
  }
}
