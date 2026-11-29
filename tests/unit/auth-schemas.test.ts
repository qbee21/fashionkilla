import { describe, expect, it } from "vitest";
import { signInSchema, signUpSchema } from "@/features/auth/schemas";
import { profileUpdateSchema } from "@/features/profile/schemas";
import { createPostSchema } from "@/features/posts/schemas";

describe("authentication schemas", () => {
  it("accepts a valid sign-up payload", () => {
    expect(signUpSchema.safeParse({ email: "style@example.com", password: "safe-password", username: "style_editor" }).success).toBe(true);
  });
  it("rejects an invalid handle and short password", () => {
    expect(signUpSchema.safeParse({ email: "style@example.com", password: "short", username: "not allowed" }).success).toBe(false);
  });
  it("requires a valid email for sign-in", () => {
    expect(signInSchema.safeParse({ email: "not-an-email", password: "safe-password" }).success).toBe(false);
  });

  it("limits profile links to valid URLs", () => {
    expect(profileUpdateSchema.safeParse({ displayName: "Editor", websiteUrl: "https://fashion.example" }).success).toBe(true);
    expect(profileUpdateSchema.safeParse({ websiteUrl: "not-a-url" }).success).toBe(false);
  });

  it("requires media when publishing a post", () => {
    expect(createPostSchema.safeParse({ caption: "New look", mediaIds: ["b7b1c5f8-8dfb-4f95-a6cf-4bd4761ddb65"] }).success).toBe(true);
    expect(createPostSchema.safeParse({ caption: "New look", mediaIds: [] }).success).toBe(false);
  });
});
