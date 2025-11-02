import { Inject } from '@nestjs/common';
import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { Progress } from '../../domain/progress/progress.aggregate';
import { PROGRESS_REPOSITORY } from '../../domain/progress/repository/progress.repository';
import type { ProgressRepository } from '../../domain/progress/repository/progress.repository';
import { EVENT_PUBLISHER } from '../ports/event-publisher.port';
import type { EventPublisherPort } from '../ports/event-publisher.port';
import { UpdateProgressCommand } from '../commands/update-progress.command';

@CommandHandler(UpdateProgressCommand)
export class UpdateProgressHandler
  implements ICommandHandler<UpdateProgressCommand>
{
  constructor(
    @Inject(PROGRESS_REPOSITORY)
    private readonly progressRepository: ProgressRepository,
    @Inject(EVENT_PUBLISHER)
    private readonly eventPublisher: EventPublisherPort,
  ) {}

  async execute(command: UpdateProgressCommand): Promise<void> {
    let progress = await this.progressRepository.findByStudentAndCourse(
      command.studentId,
      command.courseId,
    );

    if (!progress) {
      progress = Progress.create(command.studentId, command.courseId);
    }

    progress.updateScore(command.score);
    const events = await this.progressRepository.save(progress);
    await this.eventPublisher.publish(events);
  }
}
