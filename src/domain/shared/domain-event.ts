export interface DomainEventPrimitives<TPayload = unknown> {
  aggregateId: string;
  type: string;
  payload: TPayload;
  occurredAt: string;
}

export abstract class DomainEvent<TPayload = unknown> {
  public readonly occurredAt: Date;

  protected constructor(
    public readonly type: string,
    public readonly aggregateId: string,
    public readonly payload: TPayload,
    occurredAt?: Date,
  ) {
    this.occurredAt = occurredAt ?? new Date();
  }

  toPrimitives(): DomainEventPrimitives<TPayload> {
    return {
      aggregateId: this.aggregateId,
      type: this.type,
      payload: this.payload,
      occurredAt: this.occurredAt.toISOString(),
    };
  }
}

export type DomainEventConstructor<TEvent extends DomainEvent> = {
  readonly TYPE: string;
  fromPrimitives(primitives: DomainEventPrimitives): TEvent;
};
