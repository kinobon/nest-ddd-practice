import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Course } from '../../domain/course/course.aggregate';
import { COURSE_REPOSITORY } from '../../domain/course/repository/course.repository';
import type { CourseRepository } from '../../domain/course/repository/course.repository';
import { EVENT_PUBLISHER } from '../ports/event-publisher.port';
import type { EventPublisherPort } from '../ports/event-publisher.port';
import { CreateCourseCommand } from '../commands/create-course.command';

@CommandHandler(CreateCourseCommand)
export class CreateCourseHandler
  implements ICommandHandler<CreateCourseCommand>
{
  constructor(
    @Inject(COURSE_REPOSITORY)
    private readonly courseRepository: CourseRepository,
    @Inject(EVENT_PUBLISHER)
    private readonly eventPublisher: EventPublisherPort,
  ) {}

  async execute(command: CreateCourseCommand): Promise<void> {
    const course = Course.create({
      id: command.courseId,
      instructorId: command.instructorId,
      title: command.title,
      description: command.description,
    });

    const events = await this.courseRepository.save(course);
    await this.eventPublisher.publish(events);
  }
}
