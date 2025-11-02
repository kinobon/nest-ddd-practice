import { AggregateRoot } from '../shared/aggregate-root';
import { DomainError } from '../shared/domain-error';
import { CourseArchivedEvent } from './events/course-archived.event';
import { CourseCreatedEvent } from './events/course-created.event';
import { CoursePublishedEvent } from './events/course-published.event';
import { LessonAddedToCourseEvent } from './events/lesson-added.event';
import { CourseEvent, CourseStatus } from './course.types';

export interface CreateCourseParams {
  id: string;
  instructorId: string;
  title: string;
  description?: string;
}

export class Course extends AggregateRoot<CourseEvent> {
  private title!: string;
  private description?: string;
  private instructorId!: string;
  private lessons: string[] = [];
  private status: CourseStatus = 'draft';

  private constructor(private readonly id: string) {
    super();
  }

  static create(params: CreateCourseParams): Course {
    const course = new Course(params.id);
    course.record(
      new CourseCreatedEvent(params.id, {
        instructorId: params.instructorId,
        title: params.title,
        description: params.description,
      }),
    );
    return course;
  }

  static rehydrate(id: string, events: readonly CourseEvent[]): Course {
    const course = new Course(id);
    course.loadFromHistory(events);
    return course;
  }

  getId(): string {
    return this.id;
  }

  getStatus(): CourseStatus {
    return this.status;
  }

  getTitle(): string {
    return this.title;
  }

  getDescription(): string | undefined {
    return this.description;
  }

  getInstructorId(): string {
    return this.instructorId;
  }

  getLessons(): readonly string[] {
    return this.lessons;
  }

  addLesson(lessonId: string): void {
    this.ensureEditable();

    if (this.lessons.includes(lessonId)) {
      throw new DomainError(
        `Lesson ${lessonId} already exists in course ${this.id}`,
      );
    }

    this.record(new LessonAddedToCourseEvent(this.id, { lessonId }));
  }

  publish(): void {
    if (this.status === 'published') {
      return;
    }

    if (this.status === 'archived') {
      throw new DomainError('Archived course cannot be published again');
    }

    if (this.lessons.length === 0) {
      throw new DomainError(
        'Course must have at least one lesson before publishing',
      );
    }

    this.record(new CoursePublishedEvent(this.id));
  }

  archive(): void {
    if (this.status === 'archived') {
      return;
    }

    this.record(new CourseArchivedEvent(this.id));
  }

  protected when(event: CourseEvent): void {
    if (event instanceof CourseCreatedEvent) {
      this.title = event.payload.title;
      this.description = event.payload.description;
      this.instructorId = event.payload.instructorId;
      this.status = 'draft';
      this.lessons = [];
      return;
    }

    if (event instanceof LessonAddedToCourseEvent) {
      this.lessons = [...this.lessons, event.payload.lessonId];
      return;
    }

    if (event instanceof CoursePublishedEvent) {
      this.status = 'published';
      return;
    }

    if (event instanceof CourseArchivedEvent) {
      this.status = 'archived';
      return;
    }
  }

  private ensureEditable(): void {
    if (this.status === 'published' || this.status === 'archived') {
      throw new DomainError('Published or archived courses are read-only');
    }
  }
}
