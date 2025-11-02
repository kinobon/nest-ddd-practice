import { DomainEventPrimitives } from '../../domain/shared/domain-event';

export const EVENT_STORE = 'EVENT_STORE';

export interface EventStore {
  append(events: readonly DomainEventPrimitives[]): Promise<void>;
  load(aggregateId: string): Promise<DomainEventPrimitives[]>;
  loadByPrefix(prefix: string): Promise<DomainEventPrimitives[]>;
  listAggregateIds(prefix?: string): Promise<string[]>;
}
