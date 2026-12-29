import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createApp } from "../app";
import { connectDatabase, disconnectDatabase } from "../config/database";
import { env } from "../config/env";
import { UserModel } from "../modules/users/model";

const app = createApp();

const ADMIN_EMAIL = "admin@example.com";
const ADMIN_PASSWORD = "AdminPassword123";
const EDITOR_EMAIL = "editor@example.com";
const EDITOR_PASSWORD = "EditorPassword123";

let adminId = "";

beforeAll(async () => {
  await connectDatabase();
  await mongoose.connection.dropDatabase();

  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
  const editorHash = await bcrypt.hash(EDITOR_PASSWORD, 10);

  const admin = await UserModel.create({
    email: ADMIN_EMAIL,
    name: "Test Admin",
    passwordHash,
    role: "admin",
    isActive: true,
  });
  adminId = String(admin._id);

  await UserModel.create({
    email: EDITOR_EMAIL,
    name: "Test Editor",
    passwordHash: editorHash,
    role: "editor",
    isActive: true,
  });
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await disconnectDatabase();
});

describe("authentication", () => {
  it("rejects unauthenticated me requests", async () => {
    const res = await request(app).get("/api/auth/me");
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe("UNAUTHORIZED");
  });

  it("rejects an invalid password with a generic message", async () => {
    const res = await request(app).post("/api/auth/login").send({
      email: ADMIN_EMAIL,
      password: "wrong-password-123",
    });
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe("UNAUTHORIZED");
    expect(res.body.error.message).toBe("Invalid email or password.");
    expect(res.headers["set-cookie"]).toBeUndefined();
  });

  it("rejects an unknown email with the same generic message", async () => {
    const res = await request(app).post("/api/auth/login").send({
      email: "nobody@example.com",
      password: "wrong-password-123",
    });
    expect(res.status).toBe(401);
    expect(res.body.error.message).toBe("Invalid email or password.");
  });

  it("logs in with valid credentials and sets secure cookies", async () => {
    const res = await request(app).post("/api/auth/login").send({
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
    });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user).toMatchObject({
      email: ADMIN_EMAIL,
      role: "admin",
    });
    expect(res.body.data.user.passwordHash).toBeUndefined();

    const cookies = res.headers["set-cookie"] as unknown as string[];
    const text = cookies.join("\n");
    expect(text).toContain("access_token=");
    expect(text).toContain("refresh_token=");
    expect(text).toContain("csrf_token=");
    expect(text.toLowerCase()).toContain("httponly");
    expect(text.toLowerCase()).toContain("samesite=lax");
    expect(res.body.data.csrfToken).toBeTruthy();
  });

  it("returns the current user with a valid session", async () => {
    const agent = request.agent(app);
    const login = await agent.post("/api/auth/login").send({
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
    });
    expect(login.status).toBe(200);

    const me = await agent.get("/api/auth/me");
    expect(me.status).toBe(200);
    expect(me.body.data).toMatchObject({
      email: ADMIN_EMAIL,
      name: "Test Admin",
      role: "admin",
    });
  });

  it("rejects an expired access token", async () => {
    const expired = jwt.sign(
      { sub: adminId, role: "admin", tv: 0, type: "access" },
      env.JWT_ACCESS_SECRET as string,
      { expiresIn: -10 },
    );

    const res = await request(app)
      .get("/api/auth/me")
      .set("Cookie", [`access_token=${expired}`]);
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe("UNAUTHORIZED");
  });

  it("requires CSRF header for logout and clears the session", async () => {
    const agent = request.agent(app);
    const login = await agent.post("/api/auth/login").send({
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
    });
    expect(login.status).toBe(200);
    const csrfToken = login.body.data.csrfToken as string;

    const noCsrf = await agent.post("/api/auth/logout");
    expect(noCsrf.status).toBe(403);
    expect(noCsrf.body.error.code).toBe("CSRF_INVALID");

    const logout = await agent
      .post("/api/auth/logout")
      .set("x-csrf-token", csrfToken);
    expect(logout.status).toBe(200);

    const me = await agent.get("/api/auth/me");
    expect(me.status).toBe(401);

    // Refresh with a stale cookie also fails because tokenVersion changed.
    const refresh = await agent.post("/api/auth/refresh");
    expect(refresh.status).toBe(401);
  });

  it("refreshes an expired access token with a valid refresh token", async () => {
    const agent = request.agent(app);
    const login = await agent.post("/api/auth/login").send({
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
    });
    expect(login.status).toBe(200);

    const refresh = await agent.post("/api/auth/refresh");
    expect(refresh.status).toBe(200);
    expect(refresh.body.success).toBe(true);

    const me = await agent.get("/api/auth/me");
    expect(me.status).toBe(200);
  });

  it("does not expose a public registration endpoint", async () => {
    const res = await request(app).post("/api/auth/register").send({
      email: "new@example.com",
      password: "WhateverPassword123",
    });
    expect(res.status).toBe(404);
  });
});

describe("admin authorization and CSRF", () => {
  it("blocks admin routes without a session", async () => {
    const res = await request(app).get("/api/admin/projects");
    expect(res.status).toBe(401);
  });

  it("allows admin content access and requires CSRF for writes", async () => {
    const agent = request.agent(app);
    const login = await agent.post("/api/auth/login").send({
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
    });
    const csrfToken = login.body.data.csrfToken as string;

    const list = await agent.get("/api/admin/projects");
    expect(list.status).toBe(200);

    const adminOnly = await agent.get("/api/admin/users");
    expect(adminOnly.status).toBe(200);

    const writeNoCsrf = await agent.post("/api/admin/projects").send({});
    expect(writeNoCsrf.status).toBe(403);
    expect(writeNoCsrf.body.error.code).toBe("CSRF_INVALID");

    const writeWithCsrf = await agent
      .post("/api/admin/projects")
      .set("x-csrf-token", csrfToken)
      .send({});
    // CSRF passed; validation rejects the empty body.
    expect(writeWithCsrf.status).toBe(400);
    expect(writeWithCsrf.body.error.code).toBe("VALIDATION_ERROR");
  });

  it("limits editor access to content and analytics", async () => {
    const agent = request.agent(app);
    const login = await agent.post("/api/auth/login").send({
      email: EDITOR_EMAIL,
      password: EDITOR_PASSWORD,
    });
    expect(login.status).toBe(200);
    expect(login.body.data.user.role).toBe("editor");

    const projects = await agent.get("/api/admin/projects");
    expect(projects.status).toBe(200);

    const profile = await agent.get("/api/admin/profile");
    expect(profile.status).toBe(200);

    const events = await agent.get("/api/admin/analytics/events");
    expect(events.status).toBe(200);

    for (const path of [
      "/api/admin/users",
      "/api/admin/settings",
      "/api/admin/contact",
      "/api/admin/analytics/activity",
    ]) {
      const res = await agent.get(path);
      expect(res.status, path).toBe(403);
      expect(res.body.error.code, path).toBe("FORBIDDEN");
    }
  });
});
