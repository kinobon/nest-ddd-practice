# 🎓 LMS API Design  
**Tech Stack:** NestJS + Drizzle ORM + PostgreSQL  
**Architecture:** DDD + Event Sourcing + CQRS + Clean Architecture

---

## 🧱 アーキテクチャ概要

- **構成層**
  - `domain/`: エンティティ、値オブジェクト、ドメインイベント
  - `application/`: コマンド・クエリとそのハンドラ、ユースケース
  - `infrastructure/`: DB（Drizzle + Postgres）、EventStore、Projection、MessageBus
  - `interfaces/`: REST / GraphQL / 認証

- **パターン**
  - DDD（集約ルート / 値オブジェクト / リポジトリ）
  - Event Sourcing（履歴から状態を再構築）
  - CQRS（コマンドとクエリを分離）
  - Clean Architecture（依存方向を内向きに）

---

## 🧩 コアドメイン

### 1️⃣ Course ドメイン
- 教員がコースを作成し、レッスンを追加・公開できる

**集約:** `Course`
```ts
Course {
  id: UUID
  title: string
  description: string
  instructorId: UUID
  lessons: LessonId[]
  status: 'draft' | 'published' | 'archived'
}
````

**主要イベント**

* `CourseCreated`
* `LessonAddedToCourse`
* `CoursePublished`
* `CourseArchived`

---

### 2️⃣ Progress ドメイン

* 学習者ごとの進捗とスコアを管理

**集約:** `Progress`

```ts
Progress {
  studentId: UUID
  courseId: UUID
  completedLessons: LessonId[]
  score: number
  status: 'in_progress' | 'completed'
}
```

**主要イベント**

* `LessonCompleted`
* `ProgressUpdated`
* `CourseCompleted`

---

## ⚙️ アプリケーション層（CQRS）

### Commands

```ts
CreateCourseCommand
AddLessonCommand
PublishCourseCommand
CompleteLessonCommand
UpdateProgressCommand
```

### Command Handlers

```ts
CreateCourseHandler
AddLessonHandler
PublishCourseHandler
CompleteLessonHandler
UpdateProgressHandler
```

### Queries

```ts
GetCourseDetailsQuery
ListCoursesQuery
GetStudentProgressQuery
ListActiveStudentsQuery
```

### Query Handlers

```ts
GetCourseDetailsHandler
ListCoursesHandler
GetStudentProgressHandler
ListActiveStudentsHandler
```

---

## 🗃️ Event Store（PostgreSQL + Drizzle）

```ts
// schema/events.schema.ts
import { pgTable, uuid, text, timestamp } from "drizzle-orm/pg-core";

export const domainEvents = pgTable("domain_events", {
  id: uuid("id").primaryKey().defaultRandom(),
  aggregateId: uuid("aggregate_id").notNull(),
  type: text("type").notNull(),
  payload: text("payload").notNull(), // JSON
  occurredAt: timestamp("occurred_at").defaultNow(),
});
```

```ts
// infrastructure/event-store/postgres-event-store.ts
import { drizzle } from "drizzle-orm/node-postgres";
import { domainEvents } from "../db/schema/events.schema";
import { eq } from "drizzle-orm";

export class PostgresEventStore {
  constructor(private readonly db: ReturnType<typeof drizzle>) {}

  async append(aggregateId: string, eventType: string, payload: any) {
    await this.db.insert(domainEvents).values({
      aggregateId,
      type: eventType,
      payload: JSON.stringify(payload),
    });
  }

  async getEvents(aggregateId: string) {
    return this.db.select().from(domainEvents).where(eq(domainEvents.aggregateId, aggregateId));
  }
}
```

---

## 🧠 ドメインイベント定義

```ts
// domain/course/events/course-created.event.ts
import { DomainEvent } from "../../shared/base.event";

export class CourseCreatedEvent extends DomainEvent {
  constructor(
    public readonly courseId: string,
    public readonly instructorId: string,
    public readonly title: string
  ) {
    super("CourseCreated", { courseId, instructorId, title });
  }
}
```

---

## ⚙️ Command Handler 例

```ts
// application/command-handlers/create-course.handler.ts
import { CommandHandler, ICommandHandler } from "@nestjs/cqrs";
import { CreateCourseCommand } from "../commands/create-course.command";
import { CourseRepository } from "../../domain/course/repository/course.repository";
import { EventPublisherService } from "../../infrastructure/messaging/event-publisher.service";

@CommandHandler(CreateCourseCommand)
export class CreateCourseHandler implements ICommandHandler<CreateCourseCommand> {
  constructor(
    private readonly repo: CourseRepository,
    private readonly publisher: EventPublisherService
  ) {}

  async execute(command: CreateCourseCommand): Promise<void> {
    const course = await this.repo.create(command.instructorId, command.title, command.description);
    const event = course.createEvent(); // CourseCreatedEvent
    await this.publisher.publish(event);
  }
}
```

---

## 🧩 Drizzle スキーマ例

```ts
// db/schema/courses.schema.ts
import { pgTable, uuid, text, timestamp } from "drizzle-orm/pg-core";

export const courses = pgTable("courses", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  description: text("description"),
  instructorId: uuid("instructor_id").notNull(),
  status: text("status").default("draft"),
  createdAt: timestamp("created_at").defaultNow(),
});
```

```ts
// db/schema/progress.schema.ts
export const progress = pgTable("progress", {
  id: uuid("id").primaryKey().defaultRandom(),
  studentId: uuid("student_id").notNull(),
  courseId: uuid("course_id").notNull(),
  completedLessons: text("completed_lessons").$type<string[]>(),
  score: text("score").default("0"),
  status: text("status").default("in_progress"),
});
```

---

## 🧩 Projection（CQRS Read Model）

```ts
// infrastructure/projections/student-progress-view.projection.ts
export class StudentProgressProjection {
  async applyLessonCompleted(event: LessonCompletedEvent) {
    // e.g. UPDATE student_progress_view SET completed_count += 1
  }

  async applyCourseCompleted(event: CourseCompletedEvent) {
    // e.g. UPDATE leaderboard_view SET completed_courses += 1
  }
}
```

---

## 🔐 認証・認可

* JWT ベース認証
* ロール: `Instructor`, `Student`

```ts
// interfaces/auth/roles.decorator.ts
import { SetMetadata } from "@nestjs/common";
export const Roles = (...roles: string[]) => SetMetadata("roles", roles);
```

```ts
// interfaces/auth/auth.guard.ts
import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";

@Injectable()
export class RolesGuard implements CanActivate {
  canActivate(ctx: ExecutionContext): boolean {
    const req = ctx.switchToHttp().getRequest();
    const user = req.user;
    return !!user && ["Instructor", "Student"].includes(user.role);
  }
}
```

---

## 🧠 ドメインルール

**Course**

* 公開状態のコースは編集不可
* Lesson追加時は重複禁止
* 全Lesson完了でCourseCompleted発火

**Progress**

* 同Lessonの重複完了は禁止
* CourseCompletedは全LessonCompleted後に自動生成

---

## 🧱 ディレクトリ構成概要

```
src/
├── domain/
│   ├── course/
│   ├── progress/
│   └── shared/
├── application/
│   ├── commands/
│   ├── queries/
│   ├── command-handlers/
│   └── query-handlers/
├── infrastructure/
│   ├── db/
│   ├── repositories/
│   ├── event-store/
│   ├── projections/
│   └── messaging/
├── interfaces/
│   ├── http/
│   ├── graphql/
│   └── auth/
└── main.ts
```

---

## 🚀 将来的拡張

* **Notification サービス**（イベント購読でリアルタイム通知）
* **Gamification**（バッジ・スコア・ランキング）
* **Recommendation**（AIによる次のコース提案）
