export type CourseStatus = 'draft' | 'published' | 'archived';

export type CourseEvent =
  | import('./events/course-created.event').CourseCreatedEvent
  | import('./events/lesson-added.event').LessonAddedToCourseEvent
  | import('./events/course-published.event').CoursePublishedEvent
  | import('./events/course-archived.event').CourseArchivedEvent;
