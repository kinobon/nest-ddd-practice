import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { randomUUID } from 'crypto';
import { AddLessonCommand } from '../../application/commands/add-lesson.command';
import { CreateCourseCommand } from '../../application/commands/create-course.command';
import { PublishCourseCommand } from '../../application/commands/publish-course.command';
import { GetCourseDetailsQuery } from '../../application/queries/get-course-details.query';
import { ListCoursesQuery } from '../../application/queries/list-courses.query';
import {
  CourseDetailsDto,
  CourseListItemDto,
} from '../../application/dto/course.dto';

class CreateCourseRequest {
  instructorId!: string;
  title!: string;
  description?: string;
  id?: string;
}

class AddLessonRequest {
  lessonId!: string;
}

@Controller('courses')
export class CourseController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post()
  async createCourse(
    @Body() body: CreateCourseRequest,
  ): Promise<{ id: string }> {
    const courseId = body.id ?? randomUUID();
    await this.commandBus.execute(
      new CreateCourseCommand(
        courseId,
        body.instructorId,
        body.title,
        body.description,
      ),
    );
    return { id: courseId };
  }

  @Post(':courseId/lessons')
  async addLesson(
    @Param('courseId') courseId: string,
    @Body() body: AddLessonRequest,
  ): Promise<void> {
    await this.commandBus.execute(
      new AddLessonCommand(courseId, body.lessonId),
    );
  }

  @Post(':courseId/publish')
  async publishCourse(@Param('courseId') courseId: string): Promise<void> {
    await this.commandBus.execute(new PublishCourseCommand(courseId));
  }

  @Get(':courseId')
  async getCourse(
    @Param('courseId') courseId: string,
  ): Promise<CourseDetailsDto> {
    return this.queryBus.execute(new GetCourseDetailsQuery(courseId));
  }

  @Get()
  async listCourses(
    @Query('instructorId') instructorId?: string,
  ): Promise<CourseListItemDto[]> {
    return this.queryBus.execute(new ListCoursesQuery(instructorId));
  }
}
