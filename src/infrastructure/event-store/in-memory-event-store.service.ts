import { Injectable } from '@nestjs/common';
import { DomainEventPrimitives } from '../../domain/shared/domain-event';
import type { EventStore } from './event-store.interface';

@Injectable()
export class InMemoryEventStore implements EventStore {
  private readonly events = new Map<string, DomainEventPrimitives[]>();

  append(events: readonly DomainEventPrimitives[]): Promise<void> {
    for (const event of events) {
      const existing = this.events.get(event.aggregateId) ?? [];
      const updated = [...existing, { ...event }];
      this.events.set(event.aggregateId, updated);
    }
    return Promise.resolve();
  }

  load(aggregateId: string): Promise<DomainEventPrimitives[]> {
    const stored = this.events.get(aggregateId) ?? [];
    const cloned = stored.map((event) => ({ ...event }));
    return Promise.resolve(cloned);
  }

  loadByPrefix(prefix: string): Promise<DomainEventPrimitives[]> {
    const matched: DomainEventPrimitives[] = [];
    for (const [aggregateId, events] of this.events.entries()) {
      if (aggregateId.startsWith(prefix)) {
        matched.push(...events.map((event) => ({ ...event })));
      }
    }
    return Promise.resolve(matched);
  }

  listAggregateIds(prefix?: string): Promise<string[]> {
    const ids = Array.from(this.events.keys());
    if (!prefix) {
      return Promise.resolve(ids);
    }
    const filtered = ids.filter((id) => id.startsWith(prefix));
    return Promise.resolve(filtered);
  }
}
