import {
  CourseCompletedEvent,
  CourseCompletedPayload,
} from '../../../domain/progress/events/course-completed.event';
import {
  LessonCompletedEvent,
  LessonCompletedPayload,
} from '../../../domain/progress/events/lesson-completed.event';
import {
  ProgressUpdatedEvent,
  ProgressUpdatedPayload,
} from '../../../domain/progress/events/progress-updated.event';
import { ProgressEvent } from '../../../domain/progress/progress.types';
import { DomainEventPrimitives } from '../../../domain/shared/domain-event';

export function deserializeProgressEvent(
  primitive: DomainEventPrimitives,
): ProgressEvent | null {
  switch (primitive.type) {
    case LessonCompletedEvent.TYPE:
      return LessonCompletedEvent.fromPrimitives(
        primitive as DomainEventPrimitives<LessonCompletedPayload>,
      );
    case ProgressUpdatedEvent.TYPE:
      return ProgressUpdatedEvent.fromPrimitives(
        primitive as DomainEventPrimitives<ProgressUpdatedPayload>,
      );
    case CourseCompletedEvent.TYPE:
      return CourseCompletedEvent.fromPrimitives(
        primitive as DomainEventPrimitives<CourseCompletedPayload>,
      );
    default:
      return null;
  }
}
