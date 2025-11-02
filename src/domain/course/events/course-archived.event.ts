import { DomainEvent, DomainEventPrimitives } from '../../shared/domain-event';

export class CourseArchivedEvent extends DomainEvent<Record<string, never>> {
  public static readonly TYPE = 'CourseArchived';

  constructor(aggregateId: string, occurredAt?: Date) {
    super(CourseArchivedEvent.TYPE, aggregateId, {}, occurredAt);
  }

  static fromPrimitives(
    primitives: DomainEventPrimitives<Record<string, never>>,
  ): CourseArchivedEvent {
    return new CourseArchivedEvent(
      primitives.aggregateId,
      new Date(primitives.occurredAt),
    );
  }
}
