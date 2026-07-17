/**
 * Converts plain text (from an uploaded .txt/.md file) into minimal Tiptap
 * document JSON: one paragraph node per non-empty line.
 *
 * Extracted as a pure function (no Supabase/React dependency) specifically
 * so it's easy to unit test in isolation — see tests/importText.test.ts.
 */
export function plainTextToTiptapJSON(plainText: string): Record<string, unknown> {
  const lines = plainText.split(/\r?\n/).filter((line) => line.length > 0);

  if (lines.length === 0) {
    return { type: "doc", content: [{ type: "paragraph" }] };
  }

  return {
    type: "doc",
    content: lines.map((line) => ({
      type: "paragraph",
      content: [{ type: "text", text: line }],
    })),
  };
}
