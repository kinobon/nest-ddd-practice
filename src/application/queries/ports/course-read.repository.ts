import { CourseDetailsDto, CourseListItemDto } from '../../dto/course.dto';

export const COURSE_READ_REPOSITORY = 'COURSE_READ_REPOSITORY';

export interface CourseReadRepository {
  findById(courseId: string): Promise<CourseDetailsDto | null>;
  list(instructorId?: string): Promise<CourseListItemDto[]>;
}
