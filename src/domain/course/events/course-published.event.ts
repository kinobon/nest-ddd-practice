import { DomainEvent, DomainEventPrimitives } from '../../shared/domain-event';

export class CoursePublishedEvent extends DomainEvent<Record<string, never>> {
  public static readonly TYPE = 'CoursePublished';

  constructor(aggregateId: string, occurredAt?: Date) {
    super(CoursePublishedEvent.TYPE, aggregateId, {}, occurredAt);
  }

  static fromPrimitives(
    primitives: DomainEventPrimitives<Record<string, never>>,
  ): CoursePublishedEvent {
    return new CoursePublishedEvent(
      primitives.aggregateId,
      new Date(primitives.occurredAt),
    );
  }
}
