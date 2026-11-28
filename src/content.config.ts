import { defineCollection, z, type SchemaContext } from "astro:content";
import { glob } from "astro/loaders";

// Empty properties in a markdown editor like Obsidian are saved as `key:` (null).
// Treat null as "not set" so .optional() and .default() behave as expected.
const unset = <T extends z.ZodTypeAny>(schema: T) =>
  z.preprocess((v) => (v === null ? undefined : v), schema);

const entrySchema = ({ image }: SchemaContext) =>
  z
    .object({
      published: z.boolean().default(false),
      summary: unset(z.string().trim().optional()),
      aliases: z.array(z.string()).default([]),
      tags: z.array(z.string()).default([]),
      image: unset(image().optional()),
      imageAlt: unset(z.string().trim().optional()),
      // timeline settings for files in /history
      timeline: z.boolean().default(false),
      t_year: unset(z.number().int().optional()),
      era: unset(z.string().trim().optional()),
    })
    .superRefine((data, ctx) => {
      if (data.published && !data.summary) {
        ctx.addIssue({
          code: "custom",
          path: ["summary"],
          message: "Published notes need a summary",
        });
      }
      if (data.image && !data.imageAlt) {
        ctx.addIssue({
          code: "custom",
          path: ["imageAlt"],
          message: "imageAlt is required when image is set",
        });
      }
    });

const makeCollection = (folder: string) =>
  defineCollection({
    loader: glob({ pattern: "**/*.md", base: `./content/${folder}` }),
    schema: entrySchema,
  });

export const collections = {
  champions: makeCollection("champions"),
  factions: makeCollection("factions"),
  general: makeCollection("general"),
  locations: makeCollection("locations"),
  races: makeCollection("races"),
  bestiary: makeCollection("bestiary"),
  history: makeCollection("history"),
};