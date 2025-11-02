import { Inject, NotFoundException } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { StudentProgressDto } from '../dto/progress.dto';
import { GetStudentProgressQuery } from '../queries/get-student-progress.query';
import { PROGRESS_READ_REPOSITORY } from '../queries/ports/progress-read.repository';
import type { ProgressReadRepository } from '../queries/ports/progress-read.repository';

@QueryHandler(GetStudentProgressQuery)
export class GetStudentProgressHandler
  implements IQueryHandler<GetStudentProgressQuery>
{
  constructor(
    @Inject(PROGRESS_READ_REPOSITORY)
    private readonly progressReadRepository: ProgressReadRepository,
  ) {}

  async execute(query: GetStudentProgressQuery): Promise<StudentProgressDto> {
    const progress = await this.progressReadRepository.findByStudentAndCourse(
      query.studentId,
      query.courseId,
    );

    if (!progress) {
      throw new NotFoundException(
        `Progress for student ${query.studentId} and course ${query.courseId} not found`,
      );
    }

    return progress;
  }
}
