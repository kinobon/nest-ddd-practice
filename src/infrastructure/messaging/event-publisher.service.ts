import { Injectable, Logger } from '@nestjs/common';
import { EventBus } from '@nestjs/cqrs';
import { DomainEvent } from '../../domain/shared/domain-event';
import { EventPublisherPort } from '../../application/ports/event-publisher.port';

@Injectable()
export class EventPublisherService implements EventPublisherPort {
  private readonly logger = new Logger(EventPublisherService.name);

  constructor(private readonly eventBus: EventBus) {}

  async publish(events: readonly DomainEvent[]): Promise<void> {
    for (const event of events) {
      this.logger.debug(
        `Publishing domain event ${event.type} for ${event.aggregateId}`,
      );
      await this.eventBus.publish(event);
    }
  }
}
