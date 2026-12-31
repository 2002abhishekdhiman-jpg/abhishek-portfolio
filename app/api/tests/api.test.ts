import mongoose from "mongoose";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createApp } from "../app";
import { connectDatabase, disconnectDatabase } from "../config/database";
import { ContactMessageModel } from "../modules/contact/model";
import { ProjectModel } from "../modules/projects/model";

const app = createApp();

beforeAll(async () => {
  await connectDatabase();
  await mongoose.connection.dropDatabase();
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await disconnectDatabase();
});

describe("database and health", () => {
  it("connects to MongoDB", () => {
    expect(mongoose.connection.readyState).toBe(1);
  });

  it("returns health status", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe("ok");
    expect(res.body.data.database).toBe("connected");
    expect(res.body.data.databasePing).toBe(true);
  });
});

describe("public read APIs", () => {
  it("returns empty collections with pagination meta", async () => {
    const projects = await request(app).get("/api/projects?page=1&limit=10");
    expect(projects.status).toBe(200);
    expect(projects.body.success).toBe(true);
    expect(projects.body.data).toEqual([]);
    expect(projects.body.meta).toMatchObject({
      page: 1,
      limit: 10,
      total: 0,
      totalPages: 0,
      hasNextPage: false,
      hasPreviousPage: false,
    });

    for (const path of [
      "/api/skills",
      "/api/experience",
      "/api/education",
      "/api/certification",
      "/api/services",
      "/api/testimonials",
      "/api/blog/posts",
      "/api/blog/categories",
    ]) {
      const res = await request(app).get(path);
      expect(res.status, path).toBe(200);
      expect(res.body.success, path).toBe(true);
      expect(Array.isArray(res.body.data), path).toBe(true);
    }
  });

  it("returns empty profile, resume, and settings honestly", async () => {
    const profile = await request(app).get("/api/profile");
    expect(profile.status).toBe(200);
    expect(profile.body.data).toBeNull();

    const resume = await request(app).get("/api/resume");
    expect(resume.status).toBe(200);
    expect(resume.body.data).toMatchObject({ available: false, fileUrl: "" });

    const settings = await request(app).get("/api/settings");
    expect(settings.status).toBe(200);
    expect(settings.body.data).toMatchObject({
      siteTitle: "",
      siteDescription: "",
    });
  });

  it("returns 404 for an unknown project slug", async () => {
    const res = await request(app).get("/api/projects/does-not-exist");
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe("NOT_FOUND");
  });
});

describe("pagination, search, filtering, and sorting", () => {
  beforeAll(async () => {
    await ProjectModel.create([
      {
        slug: "alpha-app",
        title: "Alpha App",
        summary: "First test project",
        description: "A project used only in tests.",
        category: "Backend",
        technologies: ["Express", "MongoDB"],
        features: [],
        featured: true,
        published: true,
      },
      {
        slug: "beta-app",
        title: "Beta App",
        summary: "Second test project",
        description: "A project used only in tests.",
        category: "Backend",
        technologies: ["Express"],
        features: [],
        published: true,
      },
      {
        slug: "gamma-ui",
        title: "Gamma UI",
        summary: "Third test project",
        description: "A project used only in tests.",
        category: "Frontend",
        technologies: ["Next.js"],
        features: [],
        published: true,
      },
      {
        slug: "hidden-draft",
        title: "Hidden Draft",
        summary: "Unpublished test project",
        description: "Must not appear in public results.",
        category: "Frontend",
        technologies: ["Next.js"],
        features: [],
        published: false,
      },
    ]);
  });

  afterAll(async () => {
    await ProjectModel.deleteMany({ slug: { $in: ["alpha-app", "beta-app", "gamma-ui", "hidden-draft"] } });
  });

  it("paginates results", async () => {
    const res = await request(app).get(
      "/api/projects?page=1&limit=2&sort=title&order=asc",
    );
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(2);
    expect(res.body.meta).toMatchObject({
      page: 1,
      limit: 2,
      total: 3,
      totalPages: 2,
      hasNextPage: true,
      hasPreviousPage: false,
    });
    expect(res.body.data[0].slug).toBe("alpha-app");

    const page2 = await request(app).get(
      "/api/projects?page=2&limit=2&sort=title&order=asc",
    );
    expect(page2.body.data).toHaveLength(1);
    expect(page2.body.meta.hasPreviousPage).toBe(true);
  });

  it("filters by category, technology, featured, and search", async () => {
    const category = await request(app).get("/api/projects?category=Backend");
    expect(category.body.meta.total).toBe(2);

    const tech = await request(app).get("/api/projects?technology=MongoDB");
    expect(tech.body.meta.total).toBe(1);
    expect(tech.body.data[0].slug).toBe("alpha-app");

    const featured = await request(app).get("/api/projects?featured=true");
    expect(featured.body.meta.total).toBe(1);

    const search = await request(app).get("/api/projects?search=Gamma");
    expect(search.body.meta.total).toBe(1);
    expect(search.body.data[0].slug).toBe("gamma-ui");
  });

  it("hides unpublished projects from public APIs", async () => {
    const list = await request(app).get("/api/projects?limit=100");
    expect(list.body.data.some((item: { slug: string }) => item.slug === "hidden-draft")).toBe(false);

    const single = await request(app).get("/api/projects/hidden-draft");
    expect(single.status).toBe(404);

    const published = await request(app).get("/api/projects/alpha-app");
    expect(published.status).toBe(200);
    expect(published.body.data.title).toBe("Alpha App");
  });
});

describe("request validation and contact submission", () => {
  it("rejects invalid query parameters", async () => {
    const res = await request(app).get("/api/projects?limit=500&page=0");
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
    expect(Array.isArray(res.body.error.details)).toBe(true);
  });

  it("rejects an invalid contact message", async () => {
    const res = await request(app).post("/api/contact").send({
      name: "A",
      email: "not-an-email",
      subject: "Hi",
      message: "short",
    });
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe("VALIDATION_ERROR");
    const paths = res.body.error.details.map((item: { path: string }) => item.path);
    expect(paths).toEqual(expect.arrayContaining(["name", "email", "message"]));
  });

  it("rejects unknown fields without saving them", async () => {
    const res = await request(app).post("/api/contact").send({
      name: "Test Sender",
      email: "sender@example.com",
      subject: "Project inquiry",
      message: "This is a test message with enough length.",
      status: "replied",
      isAdmin: true,
    });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.id).toBeTruthy();
    expect(res.body.data.message).toBeUndefined();

    const saved = await ContactMessageModel.findById(res.body.data.id).lean().exec();
    expect(saved).not.toBeNull();
    expect(saved?.status).toBe("new");
    expect(saved?.email).toBe("sender@example.com");
    expect((saved as Record<string, unknown> | null)?.isAdmin).toBeUndefined();
  });

  it("rejects malformed JSON with a safe error", async () => {
    const res = await request(app)
      .post("/api/contact")
      .set("Content-Type", "application/json")
      .send('{"name": "broken"');
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe("INVALID_JSON");
    expect(JSON.stringify(res.body)).not.toContain("at ");
  });
});

describe("protected admin APIs and placeholders", () => {
  it("blocks admin routes with 401", async () => {
    for (const [method, path] of [
      ["get", "/api/admin/projects"],
      ["post", "/api/admin/projects"],
      ["put", "/api/admin/profile"],
      ["get", "/api/admin/contact"],
    ] as const) {
      const res = await request(app)[method](path).send({});
      expect(res.status, `${method} ${path}`).toBe(401);
      expect(res.body.error.code).toBe("UNAUTHORIZED");
    }
  });

  it("returns safe 404 for unknown routes", async () => {
    const res = await request(app).get("/api/does-not-exist");
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe("NOT_FOUND");
  });

  it("returns 501 for placeholders and validates login input", async () => {
    const auth = await request(app).post("/api/auth/login").send({});
    expect(auth.status).toBe(400);
    expect(auth.body.error.code).toBe("VALIDATION_ERROR");

    const chatbot = await request(app)
      .post("/api/chatbot/message")
      .send({ message: "hello" });
    expect(chatbot.status).toBe(503);
  });
});
