export class CreateCourseCommand {
  constructor(
    public readonly courseId: string,
    public readonly instructorId: string,
    public readonly title: string,
    public readonly description?: string,
  ) {}
}
