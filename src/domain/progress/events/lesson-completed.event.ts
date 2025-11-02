import { DomainEvent, DomainEventPrimitives } from '../../shared/domain-event';

export interface LessonCompletedPayload {
  studentId: string;
  courseId: string;
  lessonId: string;
}

export class LessonCompletedEvent extends DomainEvent<LessonCompletedPayload> {
  public static readonly TYPE = 'LessonCompleted';

  constructor(payload: LessonCompletedPayload, occurredAt?: Date) {
    super(
      LessonCompletedEvent.TYPE,
      `${payload.courseId}:${payload.studentId}`,
      payload,
      occurredAt,
    );
  }

  static fromPrimitives(
    primitives: DomainEventPrimitives<LessonCompletedPayload>,
  ): LessonCompletedEvent {
    return new LessonCompletedEvent(
      primitives.payload,
      new Date(primitives.occurredAt),
    );
  }
}
