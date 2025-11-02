import { DomainEvent, DomainEventPrimitives } from '../../shared/domain-event';

export interface CourseCompletedPayload {
  studentId: string;
  courseId: string;
}

export class CourseCompletedEvent extends DomainEvent<CourseCompletedPayload> {
  public static readonly TYPE = 'CourseCompleted';

  constructor(payload: CourseCompletedPayload, occurredAt?: Date) {
    super(
      CourseCompletedEvent.TYPE,
      `${payload.courseId}:${payload.studentId}`,
      payload,
      occurredAt,
    );
  }

  static fromPrimitives(
    primitives: DomainEventPrimitives<CourseCompletedPayload>,
  ): CourseCompletedEvent {
    return new CourseCompletedEvent(
      primitives.payload,
      new Date(primitives.occurredAt),
    );
  }
}
