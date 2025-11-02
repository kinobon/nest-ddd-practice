import { Inject, NotFoundException } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { COURSE_REPOSITORY } from '../../domain/course/repository/course.repository';
import type { CourseRepository } from '../../domain/course/repository/course.repository';
import { EVENT_PUBLISHER } from '../ports/event-publisher.port';
import type { EventPublisherPort } from '../ports/event-publisher.port';
import { AddLessonCommand } from '../commands/add-lesson.command';

@CommandHandler(AddLessonCommand)
export class AddLessonHandler implements ICommandHandler<AddLessonCommand> {
  constructor(
    @Inject(COURSE_REPOSITORY)
    private readonly courseRepository: CourseRepository,
    @Inject(EVENT_PUBLISHER)
    private readonly eventPublisher: EventPublisherPort,
  ) {}

  async execute(command: AddLessonCommand): Promise<void> {
    const course = await this.courseRepository.findById(command.courseId);
    if (!course) {
      throw new NotFoundException(`Course ${command.courseId} not found`);
    }

    course.addLesson(command.lessonId);
    const events = await this.courseRepository.save(course);
    await this.eventPublisher.publish(events);
  }
}
