import { Inject } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { ActiveStudentDto } from '../dto/progress.dto';
import { ListActiveStudentsQuery } from '../queries/list-active-students.query';
import { PROGRESS_READ_REPOSITORY } from '../queries/ports/progress-read.repository';
import type { ProgressReadRepository } from '../queries/ports/progress-read.repository';

@QueryHandler(ListActiveStudentsQuery)
export class ListActiveStudentsHandler
  implements IQueryHandler<ListActiveStudentsQuery>
{
  constructor(
    @Inject(PROGRESS_READ_REPOSITORY)
    private readonly progressReadRepository: ProgressReadRepository,
  ) {}

  async execute(query: ListActiveStudentsQuery): Promise<ActiveStudentDto[]> {
    return this.progressReadRepository.listActiveStudents(query.courseId);
  }
}
