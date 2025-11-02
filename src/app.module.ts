import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { CqrsModule } from '@nestjs/cqrs';
import { CommandHandlers } from './application/command-handlers';
import { QueryHandlers } from './application/query-handlers';
import { InfrastructureModule } from './infrastructure/infrastructure.module';
import { CourseController } from './interfaces/http/course.controller';
import { ProgressController } from './interfaces/http/progress.controller';
import { RolesGuard } from './interfaces/auth/auth.guard';

@Module({
  imports: [CqrsModule, InfrastructureModule],
  controllers: [CourseController, ProgressController],
  providers: [
    ...CommandHandlers,
    ...QueryHandlers,
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
  ],
})
export class AppModule {}
