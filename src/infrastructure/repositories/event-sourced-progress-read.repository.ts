import { Inject, Injectable } from '@nestjs/common';
import { Progress } from '../../domain/progress/progress.aggregate';
import { ProgressEvent } from '../../domain/progress/progress.types';
import { DomainEventPrimitives } from '../../domain/shared/domain-event';
import {
  ActiveStudentDto,
  StudentProgressDto,
} from '../../application/dto/progress.dto';
import { ProgressReadRepository } from '../../application/queries/ports/progress-read.repository';
import { EVENT_STORE } from '../event-store/event-store.interface';
import type { EventStore } from '../event-store/event-store.interface';
import { deserializeProgressEvent } from './mappers/progress-event.mapper';

@Injectable()
export class EventSourcedProgressReadRepository
  implements ProgressReadRepository
{
  constructor(@Inject(EVENT_STORE) private readonly eventStore: EventStore) {}

  async findByStudentAndCourse(
    studentId: string,
    courseId: string,
  ): Promise<StudentProgressDto | null> {
    const progress = await this.getProgress(studentId, courseId);
    if (!progress) {
      return null;
    }

    return this.toDto(progress);
  }

  async listActiveStudents(courseId?: string): Promise<ActiveStudentDto[]> {
    const aggregateIds = await this.eventStore.listAggregateIds();
    const progressAggregates = aggregateIds.filter((id) => id.includes(':'));

    const active: ActiveStudentDto[] = [];

    for (const aggregateId of progressAggregates) {
      const [course, student] = aggregateId.split(':');
      if (courseId && course !== courseId) {
        continue;
      }

      const progress = await this.getProgress(student, course);
      if (!progress) {
        continue;
      }

      if (progress.getStatus() === 'in_progress') {
        active.push({
          studentId: progress.getStudentId(),
          courseId: progress.getCourseId(),
          status: progress.getStatus(),
        });
      }
    }

    return active;
  }

  private async getProgress(
    studentId: string,
    courseId: string,
  ): Promise<Progress | null> {
    const aggregateId = `${courseId}:${studentId}`;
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

  private deserializeEvents(
    primitives: DomainEventPrimitives[],
  ): ProgressEvent[] {
    return primitives
      .map(deserializeProgressEvent)
      .filter((event): event is ProgressEvent => event !== null);
  }

  private toDto(progress: Progress): StudentProgressDto {
    return {
      studentId: progress.getStudentId(),
      courseId: progress.getCourseId(),
      completedLessons: [...progress.getCompletedLessons()],
      score: progress.getScore(),
      status: progress.getStatus(),
    };
  }
}
