import { DomainEvent, DomainEventPrimitives } from '../../shared/domain-event';

export interface CourseCreatedPayload {
  instructorId: string;
  title: string;
  description?: string;
}

export class CourseCreatedEvent extends DomainEvent<CourseCreatedPayload> {
  public static readonly TYPE = 'CourseCreated';

  constructor(
    aggregateId: string,
    payload: CourseCreatedPayload,
    occurredAt?: Date,
  ) {
    super(CourseCreatedEvent.TYPE, aggregateId, payload, occurredAt);
  }

  static fromPrimitives(
    primitives: DomainEventPrimitives<CourseCreatedPayload>,
  ): CourseCreatedEvent {
    return new CourseCreatedEvent(
      primitives.aggregateId,
      primitives.payload,
      new Date(primitives.occurredAt),
    );
  }
}
