import { Card, Cards } from "fumadocs-ui/components/card";

import { getSectionInfo, sections } from "@/lib/sections";

/**
 * A card for each of the four sections, with the title, description and icon of its root folder's
 * meta.json. Used by the documentation home and the 404 page.
 */
export function SectionCards({ className }: { className?: string }) {
  return (
    <Cards className={className}>
      {sections.map((section) => {
        const { title, description, icon, url } = getSectionInfo(section);

        return (
          <Card key={section.id} icon={icon} title={title} href={url}>
            {description}
          </Card>
        );
      })}
    </Cards>
  );
}
