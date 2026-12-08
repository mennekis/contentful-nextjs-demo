import type { EditorialSection } from "@/lib/contentful";
import { HeroSection } from "./hero-section";

function assertNever(value: never): never {
  throw new Error(`Unsupported section: ${String(value)}`);
}

export function SectionRenderer({ sections }: { sections: EditorialSection[] }) {
  const occurrences = new Map<string, number>();
  return sections.map((section) => {
    const occurrence = occurrences.get(section.id) ?? 0;
    occurrences.set(section.id, occurrence + 1);
    const key = `${section.id}:${occurrence}`;
    switch (section.kind) {
      case "hero": return <HeroSection key={key} section={section} />;
      case "unavailable": return <p key={key}>This section is temporarily unavailable.</p>;
      default: return assertNever(section);
    }
  });
}
