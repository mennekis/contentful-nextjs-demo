import { BLOCKS, INLINES, type Document } from "@contentful/rich-text-types";

function record(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>) : undefined;
}

// Embedded entries and assets need their own presentation and validation rules.
const topLevel = new Set<string>([BLOCKS.PARAGRAPH, BLOCKS.HEADING_1, BLOCKS.HEADING_2,
  BLOCKS.HEADING_3, BLOCKS.HEADING_4, BLOCKS.HEADING_5, BLOCKS.HEADING_6,
  BLOCKS.OL_LIST, BLOCKS.UL_LIST, BLOCKS.HR, BLOCKS.QUOTE, BLOCKS.TABLE]);
const textBlocks = new Set<string>([BLOCKS.PARAGRAPH, BLOCKS.HEADING_1, BLOCKS.HEADING_2,
  BLOCKS.HEADING_3, BLOCKS.HEADING_4, BLOCKS.HEADING_5, BLOCKS.HEADING_6]);

function allowedChild(parent: string, child: string): boolean {
  if (parent === BLOCKS.DOCUMENT) return topLevel.has(child);
  if (textBlocks.has(parent)) return child === "text" || child === INLINES.HYPERLINK;
  if (parent === INLINES.HYPERLINK) return child === "text";
  if (parent === BLOCKS.OL_LIST || parent === BLOCKS.UL_LIST) return child === BLOCKS.LIST_ITEM;
  if (parent === BLOCKS.LIST_ITEM) return child === BLOCKS.PARAGRAPH || child === BLOCKS.OL_LIST || child === BLOCKS.UL_LIST;
  if (parent === BLOCKS.QUOTE) return child === BLOCKS.PARAGRAPH;
  if (parent === BLOCKS.TABLE) return child === BLOCKS.TABLE_ROW;
  if (parent === BLOCKS.TABLE_ROW) return child === BLOCKS.TABLE_CELL || child === BLOCKS.TABLE_HEADER_CELL;
  if (parent === BLOCKS.TABLE_CELL || parent === BLOCKS.TABLE_HEADER_CELL) return child === BLOCKS.PARAGRAPH;
  return false;
}

function validNode(value: unknown, depth: number): boolean {
  const node = record(value);
  if (!node || depth > 50 || !record(node.data) || typeof node.nodeType !== "string") return false;
  if (node.nodeType === "text") {
    return typeof node.value === "string" && Array.isArray(node.marks) &&
      node.marks.every((mark: unknown) => typeof record(mark)?.type === "string");
  }
  if (!Array.isArray(node.content)) return false;
  if (node.nodeType === INLINES.HYPERLINK) {
    const uri = record(node.data)?.uri;
    if (typeof uri !== "string" || !/^(https?:\/\/|mailto:|\/(?!\/)|#)/i.test(uri)) return false;
  }
  const parent = node.nodeType;
  return node.content.every((child: unknown) => {
    const type = record(child)?.nodeType;
    return typeof type === "string" && allowedChild(parent, type) && validNode(child, depth + 1);
  });
}

export function isRichTextDocument(value: unknown): value is Document {
  return record(value)?.nodeType === BLOCKS.DOCUMENT && validNode(value, 0);
}
