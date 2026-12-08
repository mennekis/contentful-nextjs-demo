import { BLOCKS } from "@contentful/rich-text-types";
import { documentToReactComponents } from "@contentful/rich-text-react-renderer";
import type { EditorialSection } from "@/lib/contentful";

type Hero = Extract<EditorialSection, { kind: "hero" }>;

export function HeroSection({ section }: { section: Hero }) {
  return (
    <section>
      <h2>{section.heading}</h2>
      {documentToReactComponents(section.body, { renderNode: {
        [BLOCKS.HEADING_1]: (_node, children) => <h3>{children}</h3>,
        [BLOCKS.HEADING_2]: (_node, children) => <h3>{children}</h3>,
      } })}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={section.image.url} alt={section.image.alt} width={section.image.width} height={section.image.height} />
    </section>
  );
}
