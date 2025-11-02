import { pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

export const domainEvents = pgTable('domain_events', {
  id: uuid('id').primaryKey().defaultRandom(),
  aggregateId: text('aggregate_id').notNull(),
  type: text('type').notNull(),
  payload: text('payload').notNull(),
  occurredAt: timestamp('occurred_at').defaultNow(),
});
