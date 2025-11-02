import { integer, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

export const progressProjection = pgTable('progress_projection', {
  id: uuid('id').primaryKey(),
  studentId: uuid('student_id').notNull(),
  courseId: uuid('course_id').notNull(),
  completedLessons: text('completed_lessons').array().default([]),
  score: integer('score').default(0),
  status: text('status').default('in_progress'),
  updatedAt: timestamp('updated_at').defaultNow(),
});
