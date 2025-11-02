export type ProgressStatus = 'in_progress' | 'completed';

export type ProgressEvent =
  | import('./events/lesson-completed.event').LessonCompletedEvent
  | import('./events/progress-updated.event').ProgressUpdatedEvent
  | import('./events/course-completed.event').CourseCompletedEvent;
