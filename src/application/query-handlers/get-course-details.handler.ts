import { Inject, NotFoundException } from '@nestjs/common';
import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { CourseDetailsDto } from '../dto/course.dto';
import { GetCourseDetailsQuery } from '../queries/get-course-details.query';
import { COURSE_READ_REPOSITORY } from '../queries/ports/course-read.repository';
import type { CourseReadRepository } from '../queries/ports/course-read.repository';

@QueryHandler(GetCourseDetailsQuery)
export class GetCourseDetailsHandler
  implements IQueryHandler<GetCourseDetailsQuery>
{
  constructor(
    @Inject(COURSE_READ_REPOSITORY)
    private readonly courseReadRepository: CourseReadRepository,
  ) {}

  async execute(query: GetCourseDetailsQuery): Promise<CourseDetailsDto> {
    const course = await this.courseReadRepository.findById(query.courseId);
    if (!course) {
      throw new NotFoundException(`Course ${query.courseId} not found`);
    }

    return course;
  }
}
