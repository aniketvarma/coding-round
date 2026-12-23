import { Injectable, NotFoundException } from '@nestjs/common';
import type {
  JudgeSpec,
  Language,
  ProblemDetail,
  ProblemSummary,
} from './problems.dto.js';
import { ProblemsRepository } from './problems.repository.js';

@Injectable()
export class ProblemsService {
  constructor(private readonly problemsRepository: ProblemsRepository) {}

  async list(): Promise<ProblemSummary[]> {
    return this.problemsRepository.findAllSummaries();
  }

  async findIdBySlug(slug: string): Promise<number | undefined> {
    return this.problemsRepository.findIdBySlug(slug);
  }

  // In id order, so callers get the same order the problem list shows.
  async findSlugsByIds(ids: number[]): Promise<string[]> {
    if (ids.length === 0) {
      return [];
    }
    const rows = await this.problemsRepository.findSlugsByIds(ids);
    return rows.map((row) => row.slug);
  }

  async getBySlug(slug: string): Promise<ProblemDetail> {
    const problem = await this.problemsRepository.findPublicBySlug(slug);

    if (!problem) {
      throw new NotFoundException(`Problem '${slug}' was not found`);
    }

    return problem;
  }

  async findIdBySlugAndLanguage(
    slug: string,
    language: Language,
  ): Promise<number | undefined> {
    return this.problemsRepository.findIdBySlugAndLanguage(slug, language);
  }

  async findJudgeSpec(problemId: number): Promise<JudgeSpec | undefined> {
    return this.problemsRepository.findJudgeSpec(problemId);
  }
}
