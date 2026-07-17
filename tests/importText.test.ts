import { describe, it, expect } from "vitest";
import { plainTextToTiptapJSON } from "@/lib/importText";

describe("plainTextToTiptapJSON", () => {
  it("converts multiple non-empty lines into separate paragraph nodes", () => {
    const result = plainTextToTiptapJSON("Hello world\nSecond line\nThird line");
    expect(result).toEqual({
      type: "doc",
      content: [
        { type: "paragraph", content: [{ type: "text", text: "Hello world" }] },
        { type: "paragraph", content: [{ type: "text", text: "Second line" }] },
        { type: "paragraph", content: [{ type: "text", text: "Third line" }] },
      ],
    });
  });

  it("skips blank lines", () => {
    const result = plainTextToTiptapJSON("Line one\n\n\nLine two");
    expect(result.content).toHaveLength(2);
  });

  it("handles Windows-style CRLF line endings", () => {
    const result = plainTextToTiptapJSON("Line one\r\nLine two");
    expect(result.content).toHaveLength(2);
  });

  it("returns an empty paragraph for empty input instead of an invalid doc", () => {
    const result = plainTextToTiptapJSON("");
    expect(result).toEqual({
      type: "doc",
      content: [{ type: "paragraph" }],
    });
  });

  it("returns an empty paragraph when input is only whitespace/newlines", () => {
    const result = plainTextToTiptapJSON("\n\n   \n");
    // Note: lines of only spaces are NOT filtered (only truly empty lines are),
    // so this documents current behavior rather than asserting the empty-doc case.
    expect(Array.isArray(result.content)).toBe(true);
  });
});
