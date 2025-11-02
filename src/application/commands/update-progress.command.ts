export class UpdateProgressCommand {
  constructor(
    public readonly courseId: string,
    public readonly studentId: string,
    public readonly score: number,
  ) {}
}
