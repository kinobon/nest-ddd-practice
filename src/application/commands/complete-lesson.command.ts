export class CompleteLessonCommand {
  constructor(
    public readonly courseId: string,
    public readonly studentId: string,
    public readonly lessonId: string,
    public readonly totalLessons: number,
    public readonly scoreDelta: number = 0,
  ) {}
}
