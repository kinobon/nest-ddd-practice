import { Module, Provider } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { EVENT_PUBLISHER } from '../application/ports/event-publisher.port';
import { COURSE_READ_REPOSITORY } from '../application/queries/ports/course-read.repository';
import { PROGRESS_READ_REPOSITORY } from '../application/queries/ports/progress-read.repository';
import { EventPublisherService } from './messaging/event-publisher.service';
import {
  DrizzleConnection,
  DrizzleConnectionProvider,
  DRIZZLE_CONNECTION,
} from './db/drizzle-client.provider';
import { DrizzleEventStore } from './event-store/drizzle-event-store.service';
import { EVENT_STORE } from './event-store/event-store.interface';
import type { EventStore } from './event-store/event-store.interface';
import { InMemoryEventStore } from './event-store/in-memory-event-store.service';
import { EventSourcedCourseRepository } from './repositories/event-sourced-course.repository';
import { EventSourcedProgressRepository } from './repositories/event-sourced-progress.repository';
import { COURSE_REPOSITORY } from '../domain/course/repository/course.repository';
import { PROGRESS_REPOSITORY } from '../domain/progress/repository/progress.repository';
import { EventSourcedCourseReadRepository } from './repositories/event-sourced-course-read.repository';
import { EventSourcedProgressReadRepository } from './repositories/event-sourced-progress-read.repository';

const eventStoreProvider: Provider<EventStore> = {
  provide: EVENT_STORE,
  useFactory: (connection: DrizzleConnection | null) => {
    if (connection) {
      return new DrizzleEventStore(connection);
    }

    return new InMemoryEventStore();
  },
  inject: [DRIZZLE_CONNECTION],
};

@Module({
  imports: [CqrsModule],
  providers: [
    DrizzleConnectionProvider,
    eventStoreProvider,
    { provide: COURSE_REPOSITORY, useClass: EventSourcedCourseRepository },
    { provide: PROGRESS_REPOSITORY, useClass: EventSourcedProgressRepository },
    {
      provide: COURSE_READ_REPOSITORY,
      useClass: EventSourcedCourseReadRepository,
    },
    {
      provide: PROGRESS_READ_REPOSITORY,
      useClass: EventSourcedProgressReadRepository,
    },
    { provide: EVENT_PUBLISHER, useClass: EventPublisherService },
  ],
  exports: [
    EVENT_STORE,
    COURSE_REPOSITORY,
    PROGRESS_REPOSITORY,
    COURSE_READ_REPOSITORY,
    PROGRESS_READ_REPOSITORY,
    EVENT_PUBLISHER,
  ],
})
export class InfrastructureModule {}
