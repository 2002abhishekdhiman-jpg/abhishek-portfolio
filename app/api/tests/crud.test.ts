import bcrypt from "bcryptjs";
import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import request from "supertest";
import type TestAgent from "supertest/lib/agent";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createApp } from "../app";
import { connectDatabase, disconnectDatabase } from "../config/database";
import { UserModel } from "../modules/users/model";

const app = createApp();
const ADMIN_EMAIL = "crud-admin@example.com";
const EDITOR_EMAIL = "crud-editor@example.com";
const PASSWORD = "CrudPassword123";

let admin: TestAgent;
let adminCsrf = "";
let editor: TestAgent;
let editorCsrf = "";

async function login(email: string) {
  const agent = request.agent(app);
  const res = await agent.post("/api/auth/login").send({ email, password: PASSWORD });
  expect(res.status).toBe(200);
  return { agent, csrf: res.body.data.csrfToken as string };
}

const projectPayload = {
  title: "Chunk Seven Project",
  summary: "A real test project stored in MongoDB.",
  description: "Full description for the CRUD test project.",
  category: "Web App",
  technologies: ["Next.js", "Express", "MongoDB"],
  features: ["Admin CRUD"],
  featured: true,
  order: 2,
  githubUrl: "https://github.com/example/repo",
  liveUrl: "https://example.com/demo",
};

const tinyPng = Buffer.from(
  "89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d4944415478da63f8cfc0f01f00050001ff89993d1d0000000049454e44ae426082",
  "hex",
);

const pdfBuffer = Buffer.from(
  "%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Count 0/Kids[]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF",
  "utf8",
);

beforeAll(async () => {
  await connectDatabase();
  await mongoose.connection.dropDatabase();

  const passwordHash = await bcrypt.hash(PASSWORD, 10);
  await UserModel.create({
    email: ADMIN_EMAIL,
    name: "CRUD Admin",
    passwordHash,
    role: "admin",
    isActive: true,
  });
  await UserModel.create({
    email: EDITOR_EMAIL,
    name: "CRUD Editor",
    passwordHash,
    role: "editor",
    isActive: true,
  });

  const adminSession = await login(ADMIN_EMAIL);
  admin = adminSession.agent;
  adminCsrf = adminSession.csrf;
  const editorSession = await login(EDITOR_EMAIL);
  editor = editorSession.agent;
  editorCsrf = editorSession.csrf;
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await disconnectDatabase();
  await fs.promises.rm(path.resolve(process.cwd(), "uploads-test"), {
    recursive: true,
    force: true,
  });
});

describe("profile and settings", () => {
  it("updates the profile and reflects it on the public API", async () => {
    const payload = {
      name: "Abhishek Dhiman",
      title: "Full Stack Developer",
      shortBio: "Test bio for CRUD verification.",
      location: "Punjab, India",
      email: "hello@example.com",
      availability: "open_to_work",
      resumeInfo: "Resume summary for test coverage.",
      profileImage: "",
      socials: [{ label: "GitHub", href: "https://github.com/example", platform: "github" }],
      about: { introduction: "Test introduction." },
    };

    const unauthorized = await request(app).put("/api/admin/profile").send(payload);
    expect(unauthorized.status).toBe(401);

    const saved = await admin
      .put("/api/admin/profile")
      .set("x-csrf-token", adminCsrf)
      .send(payload);
    expect(saved.status).toBe(200);
    expect(saved.body.data.location).toBe("Punjab, India");

    const publicProfile = await request(app).get("/api/profile");
    expect(publicProfile.status).toBe(200);
    expect(publicProfile.body.data).toMatchObject({
      name: "Abhishek Dhiman",
      location: "Punjab, India",
      availability: "open_to_work",
      email: "hello@example.com",
    });

    const invalid = await admin
      .put("/api/admin/profile")
      .set("x-csrf-token", adminCsrf)
      .send({ email: "not-an-email" });
    expect(invalid.status).toBe(400);
  });

  it("saves settings as admin and filters public fields", async () => {
    const payload = {
      siteTitle: "Abhishek Portfolio",
      siteDescription: "Portfolio description.",
      seoKeywords: ["portfolio", "full stack"],
      contactEmail: "contact@example.com",
      contactPhone: "+91 00000 00000",
      contactLocation: "India",
      socialLinks: [
        { label: "LinkedIn", href: "https://linkedin.com/in/example", platform: "linkedin" },
      ],
      availability: "available",
      showProjects: true,
      showBlog: false,
      maintenanceMode: true,
      analyticsEnabled: false,
    };

    const denied = await editor
      .put("/api/admin/settings")
      .set("x-csrf-token", editorCsrf)
      .send(payload);
    expect(denied.status).toBe(403);

    const saved = await admin
      .put("/api/admin/settings")
      .set("x-csrf-token", adminCsrf)
      .send(payload);
    expect(saved.status).toBe(200);

    const publicSettings = await request(app).get("/api/settings");
    expect(publicSettings.status).toBe(200);
    expect(publicSettings.body.data).toMatchObject({
      siteTitle: "Abhishek Portfolio",
      contactEmail: "contact@example.com",
      showBlog: false,
    });
    expect(publicSettings.body.data.maintenanceMode).toBeUndefined();
    expect(publicSettings.body.data.analyticsEnabled).toBeUndefined();
  });
});

describe("projects CRUD and public visibility", () => {
  let projectId = "";
  let draftId = "";

  it("creates a project with slug generation and lists it publicly", async () => {
    const created = await admin
      .post("/api/admin/projects")
      .set("x-csrf-token", adminCsrf)
      .send(projectPayload);
    expect(created.status).toBe(201);
    projectId = created.body.data._id;
    expect(created.body.data.slug).toBe("chunk-seven-project");
    expect(created.body.data.slug).toBeTruthy();

    const publicList = await request(app).get("/api/projects?search=Chunk%20Seven");
    expect(publicList.status).toBe(200);
    expect(publicList.body.data).toHaveLength(1);
    expect(publicList.body.meta.total).toBe(1);
  });

  it("hides drafts from public APIs and publishes on update", async () => {
    const created = await admin
      .post("/api/admin/projects")
      .set("x-csrf-token", adminCsrf)
      .send({ ...projectPayload, slug: "draft-project", published: false, title: "Draft Project" });
    expect(created.status).toBe(201);
    draftId = created.body.data._id;

    const publicList = await request(app).get("/api/projects?limit=100");
    expect(publicList.body.data.some((item: { slug: string }) => item.slug === "draft-project")).toBe(false);
    const publicOne = await request(app).get("/api/projects/draft-project");
    expect(publicOne.status).toBe(404);

    const adminList = await admin.get("/api/admin/projects?published=false&limit=10");
    expect(adminList.status).toBe(200);
    expect(adminList.body.data.some((item: { _id: string }) => item._id === draftId)).toBe(true);

    const published = await admin
      .patch(`/api/admin/projects/${draftId}`)
      .set("x-csrf-token", adminCsrf)
      .send({ published: true });
    expect(published.status).toBe(200);

    const nowPublic = await request(app).get("/api/projects/draft-project");
    expect(nowPublic.status).toBe(200);

    const duplicateSlug = await admin
      .patch(`/api/admin/projects/${draftId}`)
      .set("x-csrf-token", adminCsrf)
      .send({ slug: "chunk-seven-project" });
    expect(duplicateSlug.status).toBe(409);
  });

  it("validates URLs and deletes a project", async () => {
    const invalid = await admin
      .post("/api/admin/projects")
      .set("x-csrf-token", adminCsrf)
      .send({ ...projectPayload, title: "Bad URL", liveUrl: "javascript:alert(1)" });
    expect(invalid.status).toBe(400);
    expect(invalid.body.error.code).toBe("VALIDATION_ERROR");

    const removed = await admin
      .delete(`/api/admin/projects/${draftId}`)
      .set("x-csrf-token", adminCsrf);
    expect(removed.status).toBe(200);
    const missing = await request(app).get("/api/projects/draft-project");
    expect(missing.status).toBe(404);

    const stats = await admin.get("/api/admin/projects?limit=1&page=1");
    expect(stats.status).toBe(200);
    expect(stats.body.meta.total).toBe(1);
    expect(projectId).toBeTruthy();
  });
});

describe("skills, experience, education, services, and testimonials", () => {
  let skillId = "";
  let experienceId = "";
  let educationId = "";
  let serviceId = "";
  let testimonialId = "";

  it("handles skills CRUD with duplicate protection", async () => {
    const created = await editor
      .post("/api/admin/skills")
      .set("x-csrf-token", editorCsrf)
      .send({ name: "TypeScript", category: "programming", featured: true, order: 1 });
    expect(created.status).toBe(201);
    skillId = created.body.data._id;
    expect(created.body.data.featured).toBe(true);

    const duplicate = await editor
      .post("/api/admin/skills")
      .set("x-csrf-token", editorCsrf)
      .send({ name: "TypeScript", category: "programming" });
    expect(duplicate.status).toBe(409);

    const updated = await editor
      .patch(`/api/admin/skills/${skillId}`)
      .set("x-csrf-token", editorCsrf)
      .send({ published: false, featured: false });
    expect(updated.status).toBe(200);
    expect(updated.body.data.published).toBe(false);

    const publicList = await request(app).get("/api/skills?limit=100");
    expect(publicList.body.data.some((item: { _id: string }) => item._id === skillId)).toBe(false);

    const filtered = await admin.get("/api/admin/skills?featured=false&published=false");
    expect(filtered.status).toBe(200);
    expect(filtered.body.meta.total).toBe(1);
  });

  it("handles experience CRUD and clears end date for current positions", async () => {
    const created = await editor
      .post("/api/admin/experience")
      .set("x-csrf-token", editorCsrf)
      .send({
        role: "Full Stack Developer",
        organization: "Example Studio",
        employmentType: "full-time",
        startDate: "2025-01",
        endDate: "2025-06",
        current: true,
        summary: "Test role.",
        highlights: ["Built APIs"],
        order: 1,
      });
    expect(created.status).toBe(201);
    experienceId = created.body.data._id;
    expect(created.body.data.endDate).toBe("");
    expect(created.body.data.current).toBe(true);

    const updated = await editor
      .patch(`/api/admin/experience/${experienceId}`)
      .set("x-csrf-token", editorCsrf)
      .send({ current: false, endDate: "2026-01" });
    expect(updated.status).toBe(200);
    expect(updated.body.data.endDate).toBe("2026-01");

    const publicList = await request(app).get("/api/experience");
    expect(publicList.body.data.some((item: { _id: string }) => item._id === experienceId)).toBe(true);
  });

  it("handles education CRUD", async () => {
    const created = await editor
      .post("/api/admin/education")
      .set("x-csrf-token", editorCsrf)
      .send({
        qualification: "B.Tech Computer Science",
        institution: "Example University",
        startDate: "2020",
        endDate: "2024",
        summary: "Test education.",
        highlights: ["Relevant coursework"],
        order: 1,
      });
    expect(created.status).toBe(201);
    educationId = created.body.data._id;
    expect(created.body.data.highlights).toEqual(["Relevant coursework"]);
    const removed = await admin
      .delete(`/api/admin/education/${educationId}`)
      .set("x-csrf-token", adminCsrf);
    expect(removed.status).toBe(200);
    educationId = "";
  });

  it("handles certification CRUD", async () => {
    const created = await editor
      .post("/api/admin/certification")
      .set("x-csrf-token", editorCsrf)
      .send({
        title: "Full Stack Certification",
        issuer: "Example Academy",
        issueDate: "2025-01",
        credentialId: "CERT-123",
        credentialUrl: "https://example.com/cert/123",
        summary: "Test certification.",
        order: 1,
      });
    expect(created.status).toBe(201);
    const certificationId = created.body.data._id;
    expect(created.body.data.credentialId).toBe("CERT-123");

    const updated = await editor
      .patch(`/api/admin/certification/${certificationId}`)
      .set("x-csrf-token", editorCsrf)
      .send({ published: false });
    expect(updated.status).toBe(200);
    expect(updated.body.data.published).toBe(false);

    const publicList = await request(app).get("/api/certification");
    expect(publicList.body.data.some((item: { _id: string }) => item._id === certificationId)).toBe(false);

    const removed = await admin
      .delete(`/api/admin/certification/${certificationId}`)
      .set("x-csrf-token", adminCsrf);
    expect(removed.status).toBe(200);
  });

  it("handles services CRUD with image and publish state", async () => {
    const created = await editor
      .post("/api/admin/services")
      .set("x-csrf-token", editorCsrf)
      .send({
        title: "API Development",
        description: "Secure REST APIs.",
        features: ["Auth", "Validation"],
        icon: "api",
        imageUrl: "https://example.com/service.png",
        order: 3,
      });
    expect(created.status).toBe(201);
    serviceId = created.body.data._id;
    expect(created.body.data.slug).toBe("api-development");
    expect(created.body.data.imageUrl).toBe("https://example.com/service.png");

    const hidden = await editor
      .patch(`/api/admin/services/${serviceId}`)
      .set("x-csrf-token", editorCsrf)
      .send({ published: false });
    expect(hidden.status).toBe(200);
    const publicList = await request(app).get("/api/services");
    expect(publicList.body.data.some((item: { _id: string }) => item._id === serviceId)).toBe(false);
  });

  it("requires approval before publishing a testimonial", async () => {
    const created = await editor
      .post("/api/admin/testimonials")
      .set("x-csrf-token", editorCsrf)
      .send({
        authorName: "Test Client",
        authorRole: "Founder",
        authorCompany: "Example Co",
        quote: "A real testimonial used only for tests.",
      });
    expect(created.status).toBe(201);
    testimonialId = created.body.data._id;
    expect(created.body.data.status).toBe("pending");
    expect(created.body.data.published).toBe(false);

    const privateList = await request(app).get("/api/testimonials");
    expect(privateList.body.data).toHaveLength(0);

    const publishTooEarly = await editor
      .patch(`/api/admin/testimonials/${testimonialId}`)
      .set("x-csrf-token", editorCsrf)
      .send({ published: true });
    expect(publishTooEarly.status).toBe(400);

    const approved = await editor
      .patch(`/api/admin/testimonials/${testimonialId}`)
      .set("x-csrf-token", editorCsrf)
      .send({ status: "approved" });
    expect(approved.status).toBe(200);

    const published = await editor
      .patch(`/api/admin/testimonials/${testimonialId}`)
      .set("x-csrf-token", editorCsrf)
      .send({ published: true });
    expect(published.status).toBe(200);
    const publicList = await request(app).get("/api/testimonials");
    expect(publicList.body.data).toHaveLength(1);

    const rejected = await editor
      .patch(`/api/admin/testimonials/${testimonialId}`)
      .set("x-csrf-token", editorCsrf)
      .send({ status: "rejected" });
    expect(rejected.status).toBe(200);
    expect(rejected.body.data.published).toBe(false);
    const afterReject = await request(app).get("/api/testimonials");
    expect(afterReject.body.data).toHaveLength(0);
  });
});

describe("blog CRUD with drafts, SEO, reading time, and categories", () => {
  let categoryId = "";
  let postId = "";

  it("creates categories and posts, and keeps drafts private", async () => {
    const category = await editor
      .post("/api/admin/blog/categories")
      .set("x-csrf-token", editorCsrf)
      .send({ name: "Engineering", description: "Engineering posts.", order: 1 });
    expect(category.status).toBe(201);
    categoryId = category.body.data._id;
    expect(category.body.data.slug).toBe("engineering");

    const post = await editor
      .post("/api/admin/blog/posts")
      .set("x-csrf-token", editorCsrf)
      .send({
        title: "Building Secure Admin CRUD",
        excerpt: "How the admin CRUD system was built.",
        category: categoryId,
        tags: ["admin", "crud"],
        content: [
          { type: "paragraph", text: "This is a test paragraph with enough words to be counted for reading time. ".repeat(10) },
          { type: "code", language: "ts", code: "const x = 1;" },
        ],
        seoTitle: "Secure Admin CRUD",
        seoDescription: "SEO description for the post.",
        authorName: "Abhishek Dhiman",
        authorTitle: "Full Stack Developer",
        published: false,
      });
    expect(post.status).toBe(201);
    postId = post.body.data._id;
    expect(post.body.data.readingTime).toBeGreaterThanOrEqual(1);
    expect(post.body.data.seoTitle).toBe("Secure Admin CRUD");

    const publicPosts = await request(app).get("/api/blog/posts");
    expect(publicPosts.body.data).toHaveLength(0);
    const publicOne = await request(app).get("/api/blog/posts/building-secure-admin-crud");
    expect(publicOne.status).toBe(404);

    const published = await editor
      .patch(`/api/admin/blog/posts/${postId}`)
      .set("x-csrf-token", editorCsrf)
      .send({ published: true });
    expect(published.status).toBe(200);
    expect(published.body.data.publishedAt).toBeTruthy();

    const nowPublic = await request(app).get("/api/blog/posts/building-secure-admin-crud");
    expect(nowPublic.status).toBe(200);
    expect(nowPublic.body.data.category.name).toBe("Engineering");

    const invalidContent = await editor
      .post("/api/admin/blog/posts")
      .set("x-csrf-token", editorCsrf)
      .send({ title: "Bad", excerpt: "No content", category: categoryId, content: [] });
    expect(invalidContent.status).toBe(400);
  });

  it("filters posts and removes post then category", async () => {
    const filtered = await admin.get("/api/admin/blog/posts?search=Secure&category=engineering&published=true");
    expect(filtered.status).toBe(200);
    expect(filtered.body.meta.total).toBe(1);

    const removed = await editor
      .delete(`/api/admin/blog/posts/${postId}`)
      .set("x-csrf-token", editorCsrf);
    expect(removed.status).toBe(200);

    const removedCategory = await editor
      .delete(`/api/admin/blog/categories/${categoryId}`)
      .set("x-csrf-token", editorCsrf);
    expect(removedCategory.status).toBe(200);
  });
});

describe("contact inbox", () => {
  it("lists, updates status, and deletes messages with permissions", async () => {
    const created = await request(app).post("/api/contact").send({
      name: "Test Sender",
      email: "sender@example.com",
      subject: "Project inquiry",
      message: "This is a message long enough to pass validation.",
    });
    expect(created.status).toBe(201);
    const messageId = created.body.data.id;

    const editorDenied = await editor.get("/api/admin/contact");
    expect(editorDenied.status).toBe(403);

    const list = await admin.get("/api/admin/contact?status=new&search=Project");
    expect(list.status).toBe(200);
    expect(list.body.meta.total).toBe(1);

    const detail = await admin.get(`/api/admin/contact/${messageId}`);
    expect(detail.status).toBe(200);
    expect(detail.body.data.message).toContain("long enough");

    const read = await admin
      .patch(`/api/admin/contact/${messageId}`)
      .set("x-csrf-token", adminCsrf)
      .send({ status: "read" });
    expect(read.status).toBe(200);
    expect(read.body.data.status).toBe("read");

    const archived = await admin
      .patch(`/api/admin/contact/${messageId}`)
      .set("x-csrf-token", adminCsrf)
      .send({ status: "archived" });
    expect(archived.status).toBe(200);
    expect(archived.body.data.status).toBe("archived");

    const removed = await admin
      .delete(`/api/admin/contact/${messageId}`)
      .set("x-csrf-token", adminCsrf);
    expect(removed.status).toBe(200);
    const gone = await admin.get(`/api/admin/contact/${messageId}`);
    expect(gone.status).toBe(404);
  });
});

describe("uploads and resume versions", () => {
  let deletedAssetId = "";

  it("validates real file bytes for image uploads and serves local files", async () => {
    const noCsrf = await admin
      .post("/api/admin/uploads/image")
      .attach("file", tinyPng, { filename: "pixel.png", contentType: "image/png" });
    expect(noCsrf.status).toBe(403);

    const uploaded = await admin
      .post("/api/admin/uploads/image")
      .set("x-csrf-token", adminCsrf)
      .attach("file", tinyPng, { filename: "pixel.png", contentType: "image/png" });
    expect(uploaded.status).toBe(201);
    expect(uploaded.body.data.provider).toBe("local");
    expect(uploaded.body.data.url).toContain("/api/uploads/");
    deletedAssetId = uploaded.body.data.publicId;

    const urlPath = new URL(uploaded.body.data.url).pathname;
    const served = await request(app).get(urlPath);
    expect(served.status).toBe(200);
    expect(served.headers["content-type"]).toContain("image/png");

    const wrongBytes = await admin
      .post("/api/admin/uploads/image")
      .set("x-csrf-token", adminCsrf)
      .attach("file", Buffer.from("not an image"), {
        filename: "fake.png",
        contentType: "image/png",
      });
    expect(wrongBytes.status).toBe(400);
    expect(wrongBytes.body.error.code).toBe("INVALID_FILE_TYPE");

    const pdfAsImage = await admin
      .post("/api/admin/uploads/image")
      .set("x-csrf-token", adminCsrf)
      .attach("file", pdfBuffer, { filename: "file.pdf", contentType: "application/pdf" });
    expect(pdfAsImage.status).toBe(400);

    const removed = await admin
      .delete("/api/admin/uploads")
      .set("x-csrf-token", adminCsrf)
      .send({ publicId: deletedAssetId, provider: "local" });
    expect(removed.status).toBe(200);
    expect(removed.body.data.deleted).toBe(true);

    const afterDelete = await request(app).get(urlPath);
    expect(afterDelete.status).toBe(404);
  });

  it("manages resume uploads and versions", async () => {
    const invalid = await admin
      .post("/api/admin/resume/upload")
      .set("x-csrf-token", adminCsrf)
      .attach("file", Buffer.from("plain text"), {
        filename: "resume.pdf",
        contentType: "application/pdf",
      });
    expect(invalid.status).toBe(400);

    const first = await admin
      .post("/api/admin/resume/upload")
      .set("x-csrf-token", adminCsrf)
      .attach("file", pdfBuffer, { filename: "resume-v1.pdf", contentType: "application/pdf" });
    expect(first.status).toBe(201);
    const firstVersion = first.body.data.currentVersionId as string;
    expect(first.body.data.available).toBe(true);
    expect(first.body.data.versions).toHaveLength(1);

    const second = await admin
      .post("/api/admin/resume/upload")
      .set("x-csrf-token", adminCsrf)
      .attach("file", pdfBuffer, { filename: "resume-v2.pdf", contentType: "application/pdf" });
    expect(second.status).toBe(201);
    const secondVersion = second.body.data.currentVersionId as string;
    expect(second.body.data.versions).toHaveLength(2);
    expect(secondVersion).not.toBe(firstVersion);

    const publicResume = await request(app).get("/api/resume");
    expect(publicResume.status).toBe(200);
    expect(publicResume.body.data.available).toBe(true);
    expect(publicResume.body.data.fileUrl).toContain("/api/resume/file/");
    const fileRes = await request(app)
      .get(publicResume.body.data.fileUrl)
      .buffer(true);
    expect(fileRes.status).toBe(200);
    expect(fileRes.headers["content-type"]).toContain("application/pdf");
    expect(fileRes.headers["content-disposition"]).toContain("inline");
    expect(Buffer.from(fileRes.body).subarray(0, 5).toString("latin1")).toBe("%PDF-");
    expect(Buffer.from(fileRes.body).length).toBe(pdfBuffer.length);

    const active = await admin
      .post(`/api/admin/resume/versions/${firstVersion}/activate`)
      .set("x-csrf-token", adminCsrf);
    expect(active.status).toBe(200);
    expect(active.body.data.currentVersionId).toBe(firstVersion);

    const deleteCurrent = await admin
      .delete(`/api/admin/resume/versions/${firstVersion}`)
      .set("x-csrf-token", adminCsrf);
    expect(deleteCurrent.status).toBe(400);

    const deleteOld = await admin
      .delete(`/api/admin/resume/versions/${secondVersion}`)
      .set("x-csrf-token", adminCsrf);
    expect(deleteOld.status).toBe(200);
    expect(deleteOld.body.data.versions).toHaveLength(1);

    const meta = await admin
      .put("/api/admin/resume")
      .set("x-csrf-token", adminCsrf)
      .send({ available: false, updatedLabel: "January 2026" });
    expect(meta.status).toBe(200);
    const publicAfter = await request(app).get("/api/resume");
    expect(publicAfter.body.data).toMatchObject({
      available: false,
      updatedAt: "January 2026",
    });
  });
});

describe("activity logging and role enforcement", () => {
  it("records admin actions without secrets", async () => {
    const logs = await admin.get("/api/admin/analytics/activity?limit=100");
    expect(logs.status).toBe(200);
    const entries = logs.body.data as { action: string; entity: string }[];
    const actions = new Set(entries.map((entry) => entry.action));
    expect(actions.has("login")).toBe(true);
    expect(actions.has("create")).toBe(true);
    expect(actions.has("update")).toBe(true);
    expect(actions.has("delete")).toBe(true);
    expect(actions.has("publish")).toBe(true);
    expect(actions.has("upload")).toBe(true);

    const serialized = JSON.stringify(entries);
    expect(serialized).not.toContain(PASSWORD);
    expect(serialized).not.toContain("$2a$");
    expect(serialized).not.toContain("$2b$");
    expect(serialized).not.toContain("access_token");
  });

  it("blocks editors from admin-only modules and anonymous writes", async () => {
    expect((await editor.get("/api/admin/analytics/activity")).status).toBe(403);
    expect((await editor.get("/api/admin/settings")).status).toBe(403);
    const anon = await request(app).post("/api/admin/skills").send({ name: "X", category: "other" });
    expect(anon.status).toBe(401);
    const anonUpload = await request(app).post("/api/admin/uploads/image");
    expect(anonUpload.status).toBe(401);
  });
});
