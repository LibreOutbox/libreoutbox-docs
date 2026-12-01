/** The search filter tags, one per section of the site (`id` in src/lib/sections.ts). */
export const searchTags = [
  { value: "docs", name: "Documentation" },
  { value: "guides", name: "Guides" },
  { value: "self-hosting", name: "Self-hosting" },
  { value: "api-reference", name: "API Reference" },
] as const;
