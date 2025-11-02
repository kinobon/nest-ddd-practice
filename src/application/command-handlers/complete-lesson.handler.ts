import { Inject, NotFoundException } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { COURSE_REPOSITORY } from '../../domain/course/repository/course.repository';
import type { CourseRepository } from '../../domain/course/repository/course.repository';
import { Progress } from '../../domain/progress/progress.aggregate';
import { PROGRESS_REPOSITORY } from '../../domain/progress/repository/progress.repository';
import type { ProgressRepository } from '../../domain/progress/repository/progress.repository';
import { EVENT_PUBLISHER } from '../ports/event-publisher.port';
import type { EventPublisherPort } from '../ports/event-publisher.port';
import { CompleteLessonCommand } from '../commands/complete-lesson.command';

@CommandHandler(CompleteLessonCommand)
export class CompleteLessonHandler
  implements ICommandHandler<CompleteLessonCommand>
{
  constructor(
    @Inject(COURSE_REPOSITORY)
    private readonly courseRepository: CourseRepository,
    @Inject(PROGRESS_REPOSITORY)
    private readonly progressRepository: ProgressRepository,
    @Inject(EVENT_PUBLISHER)
    private readonly eventPublisher: EventPublisherPort,
  ) {}

  async execute(command: CompleteLessonCommand): Promise<void> {
    const course = await this.courseRepository.findById(command.courseId);
    if (!course) {
      throw new NotFoundException(`Course ${command.courseId} not found`);
    }

    const lessonExists = course.getLessons().includes(command.lessonId);
    if (!lessonExists) {
      throw new NotFoundException(
        `Lesson ${command.lessonId} does not belong to course ${command.courseId}`,
      );
    }

    let progress = await this.progressRepository.findByStudentAndCourse(
      command.studentId,
      command.courseId,
    );
    if (!progress) {
      progress = Progress.create(command.studentId, command.courseId);
    }

    const totalLessons = Math.max(
      command.totalLessons,
      course.getLessons().length,
    );
    progress.completeLesson(command.lessonId, totalLessons, command.scoreDelta);

    const events = await this.progressRepository.save(progress);
    await this.eventPublisher.publish(events);
  }
}
