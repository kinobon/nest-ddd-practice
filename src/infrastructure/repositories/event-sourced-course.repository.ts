import { Inject, Injectable } from '@nestjs/common';
import { Course } from '../../domain/course/course.aggregate';
import { CourseEvent } from '../../domain/course/course.types';
import { CourseRepository } from '../../domain/course/repository/course.repository';
import {
  DomainEvent,
  DomainEventPrimitives,
} from '../../domain/shared/domain-event';
import { EVENT_STORE } from '../event-store/event-store.interface';
import type { EventStore } from '../event-store/event-store.interface';
import { deserializeCourseEvent } from './mappers/course-event.mapper';

@Injectable()
export class EventSourcedCourseRepository implements CourseRepository {
  constructor(@Inject(EVENT_STORE) private readonly eventStore: EventStore) {}

  async save(course: Course): Promise<DomainEvent[]> {
    const events = course.pullDomainEvents();
    if (events.length === 0) {
      return [];
    }

    const primitives = events.map((event) => event.toPrimitives());
    await this.eventStore.append(primitives);
    return events;
  }

  async findById(courseId: string): Promise<Course | null> {
    const primitives = await this.eventStore.load(courseId);
    if (primitives.length === 0) {
      return null;
    }

    const events: CourseEvent[] = this.deserializeEvents(primitives);
    if (events.length === 0) {
      return null;
    }

    return Course.rehydrate(courseId, events);
  }

  private deserializeEvents(
    primitives: DomainEventPrimitives[],
  ): CourseEvent[] {
    return primitives
      .map(deserializeCourseEvent)
      .filter((event): event is CourseEvent => event !== null);
  }
}
