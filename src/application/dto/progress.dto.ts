import { ProgressStatus } from '../../domain/progress/progress.types';

export interface StudentProgressDto {
  studentId: string;
  courseId: string;
  completedLessons: string[];
  score: number;
  status: ProgressStatus;
}

export interface ActiveStudentDto {
  studentId: string;
  courseId: string;
  status: ProgressStatus;
}
