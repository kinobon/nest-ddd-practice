import { CourseStatus } from '../../domain/course/course.types';

export interface CourseDetailsDto {
  id: string;
  title: string;
  description?: string;
  instructorId: string;
  lessons: string[];
  status: CourseStatus;
}

export interface CourseListItemDto {
  id: string;
  title: string;
  status: CourseStatus;
}
