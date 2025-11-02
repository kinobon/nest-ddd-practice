import { AggregateRoot } from '../shared/aggregate-root';
import { DomainError } from '../shared/domain-error';
import { CourseCompletedEvent } from './events/course-completed.event';
import { LessonCompletedEvent } from './events/lesson-completed.event';
import { ProgressUpdatedEvent } from './events/progress-updated.event';
import { ProgressEvent, ProgressStatus } from './progress.types';

export class Progress extends AggregateRoot<ProgressEvent> {
  private completedLessons: string[] = [];
  private status: ProgressStatus = 'in_progress';
  private score = 0;

  private constructor(
    private readonly studentId: string,
    private readonly courseId: string,
  ) {
    super();
  }

  static create(studentId: string, courseId: string): Progress {
    const progress = new Progress(studentId, courseId);
    progress.record(
      new ProgressUpdatedEvent({
        studentId,
        courseId,
        completedLessons: [],
        score: 0,
        status: 'in_progress',
      }),
    );
    return progress;
  }

  static rehydrate(
    studentId: string,
    courseId: string,
    events: readonly ProgressEvent[],
  ): Progress {
    const progress = new Progress(studentId, courseId);
    progress.loadFromHistory(events);
    return progress;
  }

  getStudentId(): string {
    return this.studentId;
  }

  getCourseId(): string {
    return this.courseId;
  }

  getStatus(): ProgressStatus {
    return this.status;
  }

  getScore(): number {
    return this.score;
  }

  getCompletedLessons(): readonly string[] {
    return this.completedLessons;
  }

  completeLesson(lessonId: string, totalLessons: number, scoreDelta = 0): void {
    if (this.completedLessons.includes(lessonId)) {
      throw new DomainError(
        `Lesson ${lessonId} already completed for course ${this.courseId}`,
      );
    }

    this.record(
      new LessonCompletedEvent({
        studentId: this.studentId,
        courseId: this.courseId,
        lessonId,
      }),
    );

    const updatedLessons = [...this.completedLessons, lessonId];
    const updatedScore = this.score + scoreDelta;
    const status: ProgressStatus =
      updatedLessons.length >= totalLessons ? 'completed' : 'in_progress';

    this.record(
      new ProgressUpdatedEvent({
        studentId: this.studentId,
        courseId: this.courseId,
        completedLessons: updatedLessons,
        score: updatedScore,
        status,
      }),
    );

    if (status === 'completed') {
      this.record(
        new CourseCompletedEvent({
          studentId: this.studentId,
          courseId: this.courseId,
        }),
      );
    }
  }

  updateScore(score: number): void {
    const normalizedScore = Math.max(score, 0);

    this.record(
      new ProgressUpdatedEvent({
        studentId: this.studentId,
        courseId: this.courseId,
        completedLessons: this.completedLessons,
        score: normalizedScore,
        status: this.status,
      }),
    );
  }

  protected when(event: ProgressEvent): void {
    if (event instanceof ProgressUpdatedEvent) {
      this.completedLessons = [...event.payload.completedLessons];
      this.score = event.payload.score;
      this.status = event.payload.status;
      return;
    }

    if (event instanceof LessonCompletedEvent) {
      // state change handled via ProgressUpdatedEvent
      return;
    }

    if (event instanceof CourseCompletedEvent) {
      this.status = 'completed';
    }
  }
}
