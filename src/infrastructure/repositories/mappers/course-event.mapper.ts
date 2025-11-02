import { CourseArchivedEvent } from '../../../domain/course/events/course-archived.event';
import {
  CourseCreatedEvent,
  CourseCreatedPayload,
} from '../../../domain/course/events/course-created.event';
import { CoursePublishedEvent } from '../../../domain/course/events/course-published.event';
import {
  LessonAddedToCourseEvent,
  LessonAddedPayload,
} from '../../../domain/course/events/lesson-added.event';
import { CourseEvent } from '../../../domain/course/course.types';
import { DomainEventPrimitives } from '../../../domain/shared/domain-event';

export function deserializeCourseEvent(
  primitive: DomainEventPrimitives,
): CourseEvent | null {
  switch (primitive.type) {
    case CourseCreatedEvent.TYPE:
      return CourseCreatedEvent.fromPrimitives(
        primitive as DomainEventPrimitives<CourseCreatedPayload>,
      );
    case LessonAddedToCourseEvent.TYPE:
      return LessonAddedToCourseEvent.fromPrimitives(
        primitive as DomainEventPrimitives<LessonAddedPayload>,
      );
    case CoursePublishedEvent.TYPE:
      return CoursePublishedEvent.fromPrimitives(
        primitive as DomainEventPrimitives<Record<string, never>>,
      );
    case CourseArchivedEvent.TYPE:
      return CourseArchivedEvent.fromPrimitives(
        primitive as DomainEventPrimitives<Record<string, never>>,
      );
    default:
      return null;
  }
}
