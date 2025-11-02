import { DomainEvent } from './domain-event';

export abstract class AggregateRoot<TEvent extends DomainEvent = DomainEvent> {
  private readonly pendingEvents: TEvent[] = [];

  protected abstract when(event: TEvent): void;

  protected record(event: TEvent): void {
    this.when(event);
    this.pendingEvents.push(event);
  }

  protected replay(event: TEvent): void {
    this.when(event);
  }

  public loadFromHistory(events: readonly TEvent[]): void {
    events.forEach((event) => this.replay(event));
  }

  public pullDomainEvents(): TEvent[] {
    const events = [...this.pendingEvents];
    this.pendingEvents.length = 0;
    return events;
  }
}
