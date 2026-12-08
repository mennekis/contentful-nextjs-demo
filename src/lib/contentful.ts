import "server-only";
import { createClient } from "contentful";
import type { Document } from "@contentful/rich-text-types";
import { isRichTextDocument } from "./rich-text";

type Hero = {
  kind: "hero";
  id: string;
  heading: string;
  body: Document;
  image: { url: string; alt: string; width: number; height: number };
};

type SectionProblem = { kind: "unavailable"; id: string };
export type EditorialSection = Hero | SectionProblem;
export type EditorialPage = { title: string; sections: EditorialSection[] };

function record(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>) : undefined;
}

function parseSection(value: unknown, index: number): EditorialSection {
  const entry = record(value);
  const sys = record(entry?.sys);
  const id = typeof sys?.id === "string" && sys.id ? sys.id : `section-${index}`;
  const unavailable = (): SectionProblem => ({ kind: "unavailable", id });
  if (sys?.type !== "Entry" || record(record(sys.contentType)?.sys)?.id !== "heroSection") return unavailable();
  const fields = record(entry?.fields);
  const asset = record(fields?.imageId);
  const assetFields = record(asset?.fields);
  const file = record(assetFields?.file);
  const image = record(record(file?.details)?.image);
  const rawUrl = file?.url;
  const alt = assetFields?.description;
  if (typeof fields?.heading !== "string" || !fields.heading.trim() ||
      !isRichTextDocument(fields.bodyText) || record(asset?.sys)?.type !== "Asset" ||
      typeof rawUrl !== "string" || typeof file?.contentType !== "string" ||
      !file.contentType.startsWith("image/") || typeof alt !== "string" || !alt.trim() ||
      typeof image?.width !== "number" || !Number.isInteger(image.width) || image.width <= 0 ||
      typeof image?.height !== "number" || !Number.isInteger(image.height) || image.height <= 0) return unavailable();
  let url: URL;
  try {
    url = new URL(rawUrl.startsWith("//") ? `https:${rawUrl}` : rawUrl);
    if (url.protocol !== "https:" || url.hostname !== "images.ctfassets.net" || url.username || url.password || url.port) return unavailable();
  } catch { return unavailable(); }
  return { kind: "hero", id, heading: fields.heading, body: fields.bodyText,
    image: { url: url.toString(), alt, width: image.width, height: image.height } };
}

export async function getPageBySlug(slug: string): Promise<EditorialPage | null> {
  const { CONTENTFUL_SPACE_ID: space, CONTENTFUL_ENVIRONMENT: environment,
    CONTENTFUL_DELIVERY_ACCESS_TOKEN: accessToken } = process.env;
  if (!space || !environment || !accessToken) throw new Error("Editorial configuration is missing.");
  const client = createClient({ space, environment, accessToken, logHandler: () => {} });
  let result;
  try {
    result = await client.getEntries({ content_type: "page", "fields.slug": slug, include: 3, limit: 2 });
  } catch {
    // SDK errors can include credentials or request details; never log or forward them.
    throw new Error("Editorial API request failed.");
  }
  if (result.items.length === 0) return null;
  if (result.items.length !== 1) throw new Error("Editorial page slug is duplicated.");
  const fields = record(result.items[0].fields);
  if (typeof fields?.title !== "string" || !fields.title.trim() || !Array.isArray(fields.sectionsI)) {
    throw new Error("Editorial page data is invalid.");
  }
  return { title: fields.title, sections: fields.sectionsI.map(parseSection) };
}
