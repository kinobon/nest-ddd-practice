import { AddLessonHandler } from './add-lesson.handler';
import { CompleteLessonHandler } from './complete-lesson.handler';
import { CreateCourseHandler } from './create-course.handler';
import { PublishCourseHandler } from './publish-course.handler';
import { UpdateProgressHandler } from './update-progress.handler';

export const CommandHandlers = [
  CreateCourseHandler,
  AddLessonHandler,
  PublishCourseHandler,
  CompleteLessonHandler,
  UpdateProgressHandler,
];
