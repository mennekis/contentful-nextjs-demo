import { test } from "node:test";
import assert from "node:assert/strict";
import { isRichTextDocument } from "../src/lib/rich-text.ts";
const text = (value) => ({ nodeType: "text", data: {}, value, marks: [] });
const paragraph = (...content) => ({ nodeType: "paragraph", data: {}, content });
const document = (...content) => ({ nodeType: "document", data: {}, content });

test("accepts a document with text and a safe hyperlink", () => {
  const link = { nodeType: "hyperlink", data: { uri: "https://example.com" }, content: [text("link")] };
  assert.equal(isRichTextDocument(document(paragraph(text("Hello"), link))), true);
});
test("rejects malformed nested text and unsupported embedded entries", () => {
  assert.equal(isRichTextDocument(document(paragraph({ ...text("x"), marks: null }))), false);
  assert.equal(isRichTextDocument(document({ nodeType: "embedded-entry-block", data: {}, content: [] })), false);
  assert.equal(isRichTextDocument(document(document())), false);
});
test("rejects unsafe hyperlinks and malformed roots", () => {
  const link = { nodeType: "hyperlink", data: { uri: "javascript:alert(1)" }, content: [text("link")] };
  assert.equal(isRichTextDocument(document(paragraph(link))), false);
  assert.equal(isRichTextDocument({ nodeType: "document", content: [] }), false);
});
