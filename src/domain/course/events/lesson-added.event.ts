import { DomainEvent, DomainEventPrimitives } from '../../shared/domain-event';

export interface LessonAddedPayload {
  lessonId: string;
}

export class LessonAddedToCourseEvent extends DomainEvent<LessonAddedPayload> {
  public static readonly TYPE = 'LessonAddedToCourse';

  constructor(
    aggregateId: string,
    payload: LessonAddedPayload,
    occurredAt?: Date,
  ) {
    super(LessonAddedToCourseEvent.TYPE, aggregateId, payload, occurredAt);
  }

  static fromPrimitives(
    primitives: DomainEventPrimitives<LessonAddedPayload>,
  ): LessonAddedToCourseEvent {
    return new LessonAddedToCourseEvent(
      primitives.aggregateId,
      primitives.payload,
      new Date(primitives.occurredAt),
    );
  }
}
