import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { CompleteLessonCommand } from '../../application/commands/complete-lesson.command';
import { UpdateProgressCommand } from '../../application/commands/update-progress.command';
import { GetStudentProgressQuery } from '../../application/queries/get-student-progress.query';
import { ListActiveStudentsQuery } from '../../application/queries/list-active-students.query';
import {
  ActiveStudentDto,
  StudentProgressDto,
} from '../../application/dto/progress.dto';

class CompleteLessonRequest {
  lessonId!: string;
  totalLessons!: number;
  scoreDelta?: number;
}

class UpdateProgressRequest {
  score!: number;
}

@Controller('progress')
export class ProgressController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post('courses/:courseId/students/:studentId/lessons')
  async completeLesson(
    @Param('courseId') courseId: string,
    @Param('studentId') studentId: string,
    @Body() body: CompleteLessonRequest,
  ): Promise<void> {
    await this.commandBus.execute(
      new CompleteLessonCommand(
        courseId,
        studentId,
        body.lessonId,
        body.totalLessons,
        body.scoreDelta ?? 0,
      ),
    );
  }

  @Patch('courses/:courseId/students/:studentId')
  async updateProgress(
    @Param('courseId') courseId: string,
    @Param('studentId') studentId: string,
    @Body() body: UpdateProgressRequest,
  ): Promise<void> {
    await this.commandBus.execute(
      new UpdateProgressCommand(courseId, studentId, body.score),
    );
  }

  @Get('courses/:courseId/students/:studentId')
  async getProgress(
    @Param('courseId') courseId: string,
    @Param('studentId') studentId: string,
  ): Promise<StudentProgressDto> {
    return this.queryBus.execute(
      new GetStudentProgressQuery(studentId, courseId),
    );
  }

  @Get('active-students')
  async listActiveStudents(
    @Query('courseId') courseId?: string,
  ): Promise<ActiveStudentDto[]> {
    return this.queryBus.execute(new ListActiveStudentsQuery(courseId));
  }
}
