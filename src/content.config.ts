import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

/**
 * One Markdown file per project in src/content/projects/.
 * Frontmatter is validated at build time, so a missing field fails the build
 * instead of shipping a broken page.
 */
const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: ({ image }) => z.object({
    title: z.string(),
    /** Subtitle on the project's own page. */
    tagline: z.string(),
    /** The line under the title on the homepage. */
    summary: z.string(),
    year: z.number().int(),
    /** Shown on the homepage card and project page, joined with a slash: iOS/Android. */
    platforms: z.array(z.string()).default([]),
    role: z.string(),
    /** Joined with middle dots on the project page. */
    stack: z.array(z.string()).default([]),
    status: z.string(),
    /** e.g. "Personal project", "University project · IFB220". */
    kind: z.string().default('Personal project'),
    /** Small pill next to the title on the homepage, e.g. "In beta". */
    badge: z.string().optional(),
    /** App icon shown on the homepage card. */
    icon: image().optional(),
    /** Repository link; becomes the button at the top of the project page. */
    source: z.string().url().optional(),
    /** Live site; also a button at the top of the project page. */
    website: z.string().url().optional(),
    /** Lower numbers come first on the homepage. */
    order: z.number().default(100),
    /** true = not listed and no page built. Work in progress stays here. */
    draft: z.boolean().default(false),
    /**
     * Phone screenshots for the swipeable Screens row, in order. Paths are
     * relative to the project's Markdown file. Omit for no Screens row.
     */
    screens: z
      .array(z.object({ src: image(), caption: z.string(), alt: z.string() }))
      .default([]),
    /** Device frame for the screenshots: phone (apps) or browser (web apps). */
    frame: z.enum(['phone', 'browser']).default('phone'),
    /** Rendered as the Links row; omitted when empty. */
    links: z.array(z.object({ label: z.string(), href: z.string() })).default([]),
  }),
});

/**
 * The Reading row: every entry lives in one YAML file, shown by `order`.
 */
const reading = defineCollection({
  loader: file('./src/content/reading.yaml'),
  schema: z.object({
    title: z.string(),
    author: z.string(),
    year: z.number().int(),
    /** Optional month (1–12); shown as "Oct 2026" when set. */
    month: z.number().int().min(1).max(12).optional(),
    url: z.string(),
    /** One line on why it's worth reading. Ideally in your own words. */
    summary: z.string(),
    order: z.number().default(100),
    /** true = kept in the file but not shown. */
    draft: z.boolean().default(false),
  }),
});

export const collections = { projects, reading };
