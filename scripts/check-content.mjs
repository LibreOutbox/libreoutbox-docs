// Checks the content rules of AGENTS.md: every page has a title, a description of at most 160
// characters and a sidebar icon, the first paragraph does not repeat the description, no "#"
// headings, headings at most three levels deep, product pages and guides end with "## Next steps",
// every page stays within the word budget of its kind, and no folder lists its own index page (which
// would show it twice in the sidebar). Category pages (the index of a top-level Documentation folder)
// and the Guides overview are short card lists without "Next steps".
//
//   npm run lint:content            # check
//   npm run lint:content -- --words # also print the prose word count of every page
import { readdir, readFile } from "node:fs/promises";
import { join, relative, sep } from "node:path";

const ROOT = join(import.meta.dirname, "..", "content", "docs");
const PRODUCT = "(documentation)";
const GUIDES = "guides";

/**
 * Guides for contributors (the "Contribute" group of the Guides section). They are technical, so
 * they may name Java types and repository paths, and get a larger budget.
 */
const CONTRIBUTOR_GUIDES = new Set(["integrate-a-new-provider.mdx"]);

/** Prose budgets in words (code blocks, tables, JSX tags and frontmatter excluded). */
function budgetOf(name) {
  const parts = name.split(sep);
  const file = parts.at(-1);

  if (parts[0] === GUIDES) {
    if (file === "index.mdx") {
      return { kind: "overview", min: 0, max: 200, nextSteps: false };
    }

    if (CONTRIBUTOR_GUIDES.has(file)) {
      return { kind: "contributor", min: 150, max: 700, nextSteps: true };
    }

    return { kind: "guide", min: 150, max: 500, nextSteps: true };
  }

  if (parts[0] !== PRODUCT) {
    return { kind: "technical", min: 0, max: 1500, nextSteps: false };
  }

  if (file === "introduction.mdx") {
    return { kind: "introduction", min: 150, max: 600, nextSteps: false };
  }

  if (file === "quickstart.mdx") {
    return { kind: "quickstart", min: 250, max: 450, nextSteps: true };
  }

  // The index of a top-level folder, such as concepts/index.mdx: a short overview with cards.
  // Indexes of nested folders, such as concepts/providers/index.mdx, are full concept pages.
  if (file === "index.mdx" && parts.length === 3) {
    return { kind: "category", min: 0, max: 200, nextSteps: false };
  }

  return { kind: "feature", min: 150, max: 400, nextSteps: true };
}

async function files(directory, extension = ".mdx") {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((entry) => {
      const path = join(directory, entry.name);

      return entry.isDirectory() ? files(path, extension) : [path];
    }),
  );

  return nested.flat().filter((path) => path.endsWith(extension));
}

function splitFrontmatter(text) {
  const match = /^---\n([\s\S]*?)\n---\n/.exec(text);

  return match ? { meta: match[1], body: text.slice(match[0].length) } : { meta: "", body: text };
}

function field(meta, name) {
  const match = new RegExp(`^${name}:\\s*(.+)$`, "m").exec(meta);

  return match ? match[1].trim().replace(/^["']|["']$/g, "") : "";
}

function withoutCode(body) {
  return body.replace(/^(\s*)(```|~~~)[\s\S]*?^\1\2\s*$/gm, "");
}

/** The words a reader reads: no code, tables, JSX tags, link targets or Markdown syntax. */
function proseWords(body) {
  const prose = withoutCode(body)
    .split("\n")
    .filter((line) => !/^\s*\|/.test(line) && !/^\s*(import|export)\s/.test(line))
    .join("\n")
    .replace(/<[^>]*>/g, " ")
    .replace(/\]\([^)]*\)/g, "]")
    .replace(/`[^`]*`/g, "x")
    .replace(/[#*_>[\]|-]/g, " ");

  return prose.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length;
}

/** Words too common to tell whether two sentences say the same thing. */
const STOP_WORDS = new Set(
  (
    "a an and any are as at be by can each for from in into is it its of on one or such that the " +
    "their them they this to with you your"
  ).split(" "),
);

function plainWords(text) {
  return text
    .toLowerCase()
    .replace(/\]\([^)]*\)/g, "]")
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

/** A crude stem, so "emails" and "email" or "selects" and "select" match. */
function stem(word) {
  return word.replace(/(ies|es|s|ing|ed)$/, "");
}

/** The first prose paragraph before the first heading, or "" when the page opens otherwise. */
function openingParagraph(body) {
  const blocks = withoutCode(body)
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean);
  const first = blocks[0] ?? "";

  return /^(#|<|\||-|\d+\.|import\s|export\s)/.test(first) ? "" : first;
}

/**
 * Why the opening paragraph repeats the description (rendered right above it as the subtitle), or
 * null. It repeats when it starts with the description's first four words, or when it contains
 * three quarters of the description's meaningful words.
 */
function repetition(description, paragraph) {
  const described = plainWords(description);
  const opening = plainWords(paragraph);

  if (described.length >= 4 && described.slice(0, 4).every((word, i) => opening[i] === word)) {
    return "starts like the description";
  }

  const meaningful = new Set(
    described.filter((word) => word.length > 2 && !STOP_WORDS.has(word)).map(stem),
  );
  const present = new Set(opening.map(stem));
  const shared = [...meaningful].filter((word) => present.has(word)).length;

  return meaningful.size >= 4 && shared / meaningful.size >= 0.75
    ? "largely repeats the description"
    : null;
}

const printWords = process.argv.includes("--words");
const problems = [];
const counts = [];

for (const path of await files(ROOT)) {
  const name = relative(ROOT, path);
  const text = await readFile(path, "utf8");
  const { meta, body } = splitFrontmatter(text);
  const budget = budgetOf(name);
  const description = field(meta, "description");

  if (!field(meta, "title")) {
    problems.push(`${name}: frontmatter needs a title`);
  }

  if (!field(meta, "icon")) {
    problems.push(`${name}: frontmatter needs a sidebar icon`);
  }

  if (!description) {
    problems.push(`${name}: frontmatter needs a description`);
  } else if (description.length > 160) {
    problems.push(`${name}: the description is longer than 160 characters`);
  }

  const repeated = description ? repetition(description, openingParagraph(body)) : null;

  if (repeated) {
    problems.push(`${name}: the first paragraph ${repeated}; say something new or drop it`);
  }

  const headings = [...withoutCode(body).matchAll(/^(#{1,6})\s+(.+)$/gm)].map((match) => ({
    level: match[1].length,
    text: match[2].trim(),
  }));

  for (const heading of headings) {
    if (heading.level === 1) {
      problems.push(`${name}: "# ${heading.text}" duplicates the frontmatter title`);
    }

    if (heading.level > 3) {
      problems.push(`${name}: "${heading.text}" is deeper than three levels`);
    }
  }

  if (budget.nextSteps) {
    const last = headings.filter((heading) => heading.level === 2).at(-1);

    if (last?.text !== "Next steps") {
      problems.push(`${name}: the last section must be "## Next steps"`);
    }
  }

  // An inline element whose tag sits on a line of its own becomes a block in MDX, which splits its
  // sentence into separate paragraphs. Keep inline links on one line with the text around them.
  for (const line of withoutCode(body).split("\n")) {
    const tag = /^\s*<\/?(CommunityLink|a|kbd|code)\b[^>]*>\s*$/.exec(line);

    if (tag) {
      problems.push(`${name}: <${tag[1]}> on a line of its own breaks its sentence apart`);
    }
  }

  const words = proseWords(body);
  counts.push({ name, kind: budget.kind, words });

  if (words > budget.max) {
    problems.push(`${name}: ${words} words, over the ${budget.kind} budget of ${budget.max}`);
  }

  if (words < budget.min) {
    problems.push(`${name}: ${words} words, under the ${budget.kind} minimum of ${budget.min}`);
  }
}

// A folder's index.mdx is the page its sidebar entry opens. Listing "index" in the folder's pages
// turns it into a child page instead, so the folder shows a duplicate entry with its own name.
for (const path of await files(ROOT, "meta.json")) {
  const meta = JSON.parse(await readFile(path, "utf8"));

  if (meta.root !== true && meta.pages?.includes("index")) {
    problems.push(
      `${relative(ROOT, path)}: do not list "index"; the folder's index.mdx is the folder's own page`,
    );
  }
}

if (printWords) {
  for (const { name, kind, words } of counts.sort((a, b) => a.name.localeCompare(b.name))) {
    console.log(`${String(words).padStart(5)}  ${kind.padEnd(12)} ${name}`);
  }

  const product = counts.filter(
    (count) => count.name.startsWith(PRODUCT) || count.name.startsWith(GUIDES),
  );
  console.log(
    `${String(product.reduce((sum, count) => sum + count.words, 0)).padStart(5)}  total product docs`,
  );
}

if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}

console.log(`Content rules: ${counts.length} pages OK`);
