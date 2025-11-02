import { Course } from '../course.aggregate';
import { DomainEvent } from '../../shared/domain-event';

export const COURSE_REPOSITORY = 'COURSE_REPOSITORY';

export interface CourseRepository {
  save(course: Course): Promise<DomainEvent[]>;
  findById(courseId: string): Promise<Course | null>;
}
