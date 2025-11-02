export class GetStudentProgressQuery {
  constructor(
    public readonly studentId: string,
    public readonly courseId: string,
  ) {}
}
