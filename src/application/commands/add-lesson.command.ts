export class AddLessonCommand {
  constructor(
    public readonly courseId: string,
    public readonly lessonId: string,
  ) {}
}
