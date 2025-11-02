import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { asc, eq, like } from 'drizzle-orm';
import { domainEvents } from '../db/schema/domain-events.schema';
import type { DrizzleConnection } from '../db/drizzle-client.provider';
import { DomainEventPrimitives } from '../../domain/shared/domain-event';
import type { EventStore } from './event-store.interface';

@Injectable()
export class DrizzleEventStore implements EventStore, OnModuleDestroy {
  private readonly logger = new Logger(DrizzleEventStore.name);

  constructor(private readonly connection: DrizzleConnection) {}

  async append(events: readonly DomainEventPrimitives[]): Promise<void> {
    if (events.length === 0) {
      return;
    }

    const rows = events.map((event) => ({
      aggregateId: event.aggregateId,
      type: event.type,
      payload: JSON.stringify(event.payload),
      occurredAt: new Date(event.occurredAt),
    }));

    await this.connection.db.insert(domainEvents).values(rows);
  }

  async load(aggregateId: string): Promise<DomainEventPrimitives[]> {
    const rows = await this.connection.db
      .select()
      .from(domainEvents)
      .where(eq(domainEvents.aggregateId, aggregateId))
      .orderBy(asc(domainEvents.occurredAt));

    return rows.map((row) => {
      const payload = JSON.parse(row.payload) as unknown;
      return {
        aggregateId: row.aggregateId,
        type: row.type,
        payload: payload,
        occurredAt: (row.occurredAt ?? new Date()).toISOString(),
      };
    });
  }

  async loadByPrefix(prefix: string): Promise<DomainEventPrimitives[]> {
    const rows = await this.connection.db
      .select()
      .from(domainEvents)
      .where(like(domainEvents.aggregateId, `${prefix}%`))
      .orderBy(asc(domainEvents.occurredAt));

    return rows.map((row) => {
      const payload = JSON.parse(row.payload) as unknown;
      return {
        aggregateId: row.aggregateId,
        type: row.type,
        payload: payload,
        occurredAt: (row.occurredAt ?? new Date()).toISOString(),
      };
    });
  }

  async listAggregateIds(prefix?: string): Promise<string[]> {
    if (prefix) {
      const rowsWithPrefix = await this.connection.db
        .selectDistinct({ aggregateId: domainEvents.aggregateId })
        .from(domainEvents)
        .where(like(domainEvents.aggregateId, `${prefix}%`));

      return rowsWithPrefix.map((row) => row.aggregateId);
    }

    const rows = await this.connection.db
      .selectDistinct({ aggregateId: domainEvents.aggregateId })
      .from(domainEvents);
    return rows.map((row) => row.aggregateId);
  }

  async onModuleDestroy(): Promise<void> {
    try {
      await this.connection.pool.end();
    } catch (error) {
      this.logger.error(
        'Failed to close database pool cleanly',
        error as Error,
      );
    }
  }
}
