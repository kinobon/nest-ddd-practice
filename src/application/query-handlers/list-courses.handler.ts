import { Inject } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { CourseListItemDto } from '../dto/course.dto';
import { ListCoursesQuery } from '../queries/list-courses.query';
import { COURSE_READ_REPOSITORY } from '../queries/ports/course-read.repository';
import type { CourseReadRepository } from '../queries/ports/course-read.repository';

@QueryHandler(ListCoursesQuery)
export class ListCoursesHandler implements IQueryHandler<ListCoursesQuery> {
  constructor(
    @Inject(COURSE_READ_REPOSITORY)
    private readonly courseReadRepository: CourseReadRepository,
  ) {}

  async execute(query: ListCoursesQuery): Promise<CourseListItemDto[]> {
    return this.courseReadRepository.list(query.instructorId);
  }
}
