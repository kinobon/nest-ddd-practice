import { Progress } from '../progress.aggregate';
import { DomainEvent } from '../../shared/domain-event';

export const PROGRESS_REPOSITORY = 'PROGRESS_REPOSITORY';

export interface ProgressRepository {
  save(progress: Progress): Promise<DomainEvent[]>;
  findByStudentAndCourse(
    studentId: string,
    courseId: string,
  ): Promise<Progress | null>;
}
