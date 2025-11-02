import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App as SupertestApp } from 'supertest/types';
import { AppModule } from './../src/app.module';

interface CreateCourseResponse {
  id: string;
}

interface CourseDetailsResponse {
  id: string;
  title: string;
  status: string;
}

function resolveHttpServer(app: INestApplication): SupertestApp {
  const server: unknown = app.getHttpServer();
  if (
    server === null ||
    (typeof server !== 'function' && typeof server !== 'object')
  ) {
    throw new Error('Invalid HTTP server instance');
  }
  return server as SupertestApp;
}

function isCreateCourseResponse(
  payload: unknown,
): payload is CreateCourseResponse {
  return (
    typeof payload === 'object' &&
    payload !== null &&
    typeof (payload as { id?: unknown }).id === 'string'
  );
}

function isCourseDetailsResponse(
  payload: unknown,
): payload is CourseDetailsResponse {
  if (typeof payload !== 'object' || payload === null) {
    return false;
  }
  const candidate = payload as {
    id?: unknown;
    title?: unknown;
    status?: unknown;
  };
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.title === 'string' &&
    typeof candidate.status === 'string'
  );
}

describe('Courses API (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('creates, publishes, and retrieves a course', async () => {
    const instructorId = '11111111-1111-1111-1111-111111111111';

    const agent = request(resolveHttpServer(app));

    const createResponse = await agent
      .post('/courses')
      .send({ instructorId, title: 'Nest DDD', description: 'Sample course' })
      .expect(201);

    const createBody: unknown = createResponse.body;
    if (!isCreateCourseResponse(createBody)) {
      throw new Error('Invalid response body for course creation');
    }

    const courseId = createBody.id;
    expect(courseId).toBeDefined();

    await agent
      .post(`/courses/${courseId}/lessons`)
      .send({ lessonId: 'lesson-1' })
      .expect(201);

    await agent.post(`/courses/${courseId}/publish`).expect(201);

    const courseDetails = await agent.get(`/courses/${courseId}`).expect(200);

    const detailsBody: unknown = courseDetails.body;
    if (!isCourseDetailsResponse(detailsBody)) {
      throw new Error('Invalid course details response');
    }

    expect(detailsBody.id).toBe(courseId);
    expect(detailsBody.title).toBe('Nest DDD');
    expect(detailsBody.status).toBe('published');
  });
});
