import { pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

export const coursesProjection = pgTable('courses_projection', {
  id: uuid('id').primaryKey(),
  instructorId: uuid('instructor_id').notNull(),
  title: text('title').notNull(),
  description: text('description'),
  status: text('status').notNull(),
  lessons: text('lessons').array().default([]),
  updatedAt: timestamp('updated_at').defaultNow(),
});
