import { DomainEvent } from '../../domain/shared/domain-event';

export const EVENT_PUBLISHER = 'EVENT_PUBLISHER';

export interface EventPublisherPort {
  publish(events: readonly DomainEvent[]): Promise<void>;
}
