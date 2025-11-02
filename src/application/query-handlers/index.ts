import { GetCourseDetailsHandler } from './get-course-details.handler';
import { GetStudentProgressHandler } from './get-student-progress.handler';
import { ListActiveStudentsHandler } from './list-active-students.handler';
import { ListCoursesHandler } from './list-courses.handler';

export const QueryHandlers = [
  GetCourseDetailsHandler,
  ListCoursesHandler,
  GetStudentProgressHandler,
  ListActiveStudentsHandler,
];
