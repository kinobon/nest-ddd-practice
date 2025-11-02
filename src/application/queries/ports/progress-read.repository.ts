import { ActiveStudentDto, StudentProgressDto } from '../../dto/progress.dto';

export const PROGRESS_READ_REPOSITORY = 'PROGRESS_READ_REPOSITORY';

export interface ProgressReadRepository {
  findByStudentAndCourse(
    studentId: string,
    courseId: string,
  ): Promise<StudentProgressDto | null>;
  listActiveStudents(courseId?: string): Promise<ActiveStudentDto[]>;
}
