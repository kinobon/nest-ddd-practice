import { Inject, Injectable } from '@nestjs/common';
import { Course } from '../../domain/course/course.aggregate';
import { CourseEvent } from '../../domain/course/course.types';
import { DomainEventPrimitives } from '../../domain/shared/domain-event';
import {
  CourseDetailsDto,
  CourseListItemDto,
} from '../../application/dto/course.dto';
import { CourseReadRepository } from '../../application/queries/ports/course-read.repository';
import { EVENT_STORE } from '../event-store/event-store.interface';
import type { EventStore } from '../event-store/event-store.interface';
import { deserializeCourseEvent } from './mappers/course-event.mapper';

@Injectable()
export class EventSourcedCourseReadRepository implements CourseReadRepository {
  constructor(@Inject(EVENT_STORE) private readonly eventStore: EventStore) {}

  async findById(courseId: string): Promise<CourseDetailsDto | null> {
    const course = await this.getCourse(courseId);
    if (!course) {
      return null;
    }

    return this.toDetailsDto(course);
  }

  async list(instructorId?: string): Promise<CourseListItemDto[]> {
    const aggregateIds = (await this.eventStore.listAggregateIds()).filter(
      (id) => !id.includes(':'),
    );
    const courses: CourseListItemDto[] = [];

    for (const id of aggregateIds) {
      const course = await this.getCourse(id);
      if (!course) {
        continue;
      }

      if (instructorId && course.getInstructorId() !== instructorId) {
        continue;
      }

      courses.push({
        id: course.getId(),
        title: course.getTitle(),
        status: course.getStatus(),
      });
    }

    return courses;
  }

  private async getCourse(courseId: string): Promise<Course | null> {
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

  private toDetailsDto(course: Course): CourseDetailsDto {
    return {
      id: course.getId(),
      title: course.getTitle(),
      description: course.getDescription(),
      instructorId: course.getInstructorId(),
      lessons: [...course.getLessons()],
      status: course.getStatus(),
    };
  }
}
