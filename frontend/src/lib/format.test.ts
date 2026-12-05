import { describe, expect, it } from "vitest";
import { fileUrl } from "./api";
import { initials, timeAgo } from "./format";

describe("helpers", () => {
  it("builds file URLs from upload paths", () => {
    expect(fileUrl("/uploads/resumes/a.pdf")).toMatch(/\/uploads\/resumes\/a\.pdf$/);
    expect(fileUrl("")).toBe("");
  });
  it("makes initials", () => expect(initials("Aman Kumar Verma")).toBe("AK"));
  it("formats recent times", () => expect(timeAgo(new Date().toISOString())).toBe("just now"));
});
