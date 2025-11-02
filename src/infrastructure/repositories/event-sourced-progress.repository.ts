import { Inject, Injectable } from '@nestjs/common';
import { Progress } from '../../domain/progress/progress.aggregate';
import { ProgressEvent } from '../../domain/progress/progress.types';
import { ProgressRepository } from '../../domain/progress/repository/progress.repository';
import {
  DomainEvent,
  DomainEventPrimitives,
} from '../../domain/shared/domain-event';
import { EVENT_STORE } from '../event-store/event-store.interface';
import type { EventStore } from '../event-store/event-store.interface';
import { deserializeProgressEvent } from './mappers/progress-event.mapper';

@Injectable()
export class EventSourcedProgressRepository implements ProgressRepository {
  constructor(@Inject(EVENT_STORE) private readonly eventStore: EventStore) {}

  async save(progress: Progress): Promise<DomainEvent[]> {
    const events = progress.pullDomainEvents();
    if (events.length === 0) {
      return [];
    }

    await this.eventStore.append(events.map((event) => event.toPrimitives()));
    return events;
  }

  async findByStudentAndCourse(
    studentId: string,
    courseId: string,
  ): Promise<Progress | null> {
    const aggregateId = this.toAggregateId(studentId, courseId);
    const primitives = await this.eventStore.load(aggregateId);
    if (primitives.length === 0) {
      return null;
    }

    const events: ProgressEvent[] = this.deserializeEvents(primitives);
    if (events.length === 0) {
      return null;
    }

    return Progress.rehydrate(studentId, courseId, events);
  }

  private toAggregateId(studentId: string, courseId: string): string {
    return `${courseId}:${studentId}`;
  }

  private deserializeEvents(
    primitives: DomainEventPrimitives[],
  ): ProgressEvent[] {
    return primitives
      .map(deserializeProgressEvent)
      .filter((event): event is ProgressEvent => event !== null);
  }
}
