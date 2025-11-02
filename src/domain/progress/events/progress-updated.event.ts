import { DomainEvent, DomainEventPrimitives } from '../../shared/domain-event';

export interface ProgressUpdatedPayload {
  studentId: string;
  courseId: string;
  completedLessons: string[];
  score: number;
  status: 'in_progress' | 'completed';
}

export class ProgressUpdatedEvent extends DomainEvent<ProgressUpdatedPayload> {
  public static readonly TYPE = 'ProgressUpdated';

  constructor(payload: ProgressUpdatedPayload, occurredAt?: Date) {
    super(
      ProgressUpdatedEvent.TYPE,
      `${payload.courseId}:${payload.studentId}`,
      payload,
      occurredAt,
    );
  }

  static fromPrimitives(
    primitives: DomainEventPrimitives<ProgressUpdatedPayload>,
  ): ProgressUpdatedEvent {
    return new ProgressUpdatedEvent(
      primitives.payload,
      new Date(primitives.occurredAt),
    );
  }
}
