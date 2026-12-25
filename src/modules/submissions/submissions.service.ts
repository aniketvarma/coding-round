import {
  Injectable,
  Logger,
  UnprocessableEntityException,
  NotFoundException,
} from '@nestjs/common';
import type { Queue } from 'bullmq';
import { InjectQueue } from '@nestjs/bullmq';
import { ProblemsService } from '../problems/index.js';
import { SubmissionsRepository } from './submissions.repository.js';
import type {
  AcceptedCode,
  CreateSubmissionRequest,
  SubmissionStatus,
} from './submissions.dto.js';
import { SubmissionDetail } from './submissions.dto.js';

import {
  JUDGE_JOB,
  JudgeJobData,
  SUBMISSIONS_QUEUE,
  withQueueTimeout,
} from './submissions.queue.js';

@Injectable()
export class SubmissionsService {
  private readonly logger = new Logger(SubmissionsService.name);

  constructor(
    private readonly problemsService: ProblemsService,
    private readonly submissionsRepository: SubmissionsRepository,
    @InjectQueue(SUBMISSIONS_QUEUE)
    private readonly submissionsQueue: Queue<JudgeJobData>,
  ) {}

  async create(
    request: CreateSubmissionRequest,
    userId: string,
  ): Promise<{ id: string; status: SubmissionStatus }> {
    const problemId = await this.problemsService.findIdBySlugAndLanguage(
      request.problemSlug,
      request.language,
    );

    if (problemId === undefined) {
      throw new UnprocessableEntityException(
        `Problem '${request.problemSlug}' isn't offered in ${request.language}.`,
      );
    }

    const submission = await this.submissionsRepository.create({
      userId,
      problemId,
      language: request.language,
      code: request.code,
    });
    // After the INSERT, so the worker never picks up a job whose row doesn't exist yet.
    try {
      await withQueueTimeout(
        this.submissionsQueue.add(
          JUDGE_JOB,
          { submissionId: submission.id },
          // Adding the same submission twice is ignored while its job is still in Redis.
          { jobId: submission.id },
        ),
      );
    } catch (error) {
      // The row is saved, so the reconciler adds the job once Redis answers again; the client still gets its 202.
      this.logger.warn(
        `Couldn't queue submission ${submission.id}, leaving it to the reconciler: ${error instanceof Error ? error.message : String(error)}`,
      );
    }

    return submission;
  }

  // Someone else's submission gets the same 404 as one that doesn't exist, so nobody can probe which ids are real.
  async getById(id: string, userId: string): Promise<SubmissionDetail> {
    const submission = await this.submissionsRepository.findById(id, userId);

    if (!submission) {
      throw new NotFoundException(`Submission '${id}' was not found`);
    }

    return submission;
  }

  async listSolvedProblems(userId: string): Promise<{ problemSlug: string }[]> {
    const problemIds =
      await this.submissionsRepository.findSolvedProblemIds(userId);
    const slugs = await this.problemsService.findSlugsByIds(problemIds);
    return slugs.map((problemSlug) => ({ problemSlug }));
  }

  // An unsolved problem is an empty list, but a slug no problem has is a 404, as on GET /problems/:slug.
  async listLatestAcceptedCode(
    userId: string,
    problemSlug: string,
  ): Promise<AcceptedCode[]> {
    const problemId = await this.problemsService.findIdBySlug(problemSlug);

    if (problemId === undefined) {
      throw new NotFoundException(`Problem '${problemSlug}' was not found`);
    }

    return this.submissionsRepository.findLatestAcceptedCode(userId, problemId);
  }
}
