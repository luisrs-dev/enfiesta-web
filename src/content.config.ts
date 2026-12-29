import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";
const base = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  published: z.boolean().default(false),
});
const loader = (name: string) =>
  glob({ base: "./src/content/" + name, pattern: "**/*.md" });
export const collections = {
  instagram: defineCollection({
    loader: loader("instagram"),
    schema: ({ image }) =>
      z.object({
        title: z.string().min(1),
        image: image(),
        alt: z.string().min(1),
        order: z.number().int(),
        published: z.boolean().default(false),
        post: z
          .string()
          .regex(
            /^https:\/\/(www\.)?instagram\.com\/(?:[\w.]+\/)?(?:p|reel)\/[\w-]+\/?(?:\?.*)?$/,
          )
          .optional(),
      }),
  }),
  services: defineCollection({
    loader: loader("services"),
    schema: ({ image }) =>
      base.extend({
        order: z.number(),
        landing: z.boolean().default(false),
        clips: z
          .array(
            z.object({
              title: z.string().min(1),
              src: z.string().startsWith("/videos/").endsWith(".mp4"),
              poster: image(),
              alt: z.string().min(1),
              duration: z.string().regex(/^\d+:([0-5]\d)$/),
            }),
          )
          .default([]),
        gallery: z
          .array(
            z.object({
              src: image(),
              alt: z.string().min(1),
              caption: z.string().optional(),
            }),
          )
          .default([]),
        features: z.array(z.string()).default([]),
        related: z.array(z.string()).default([]),
        faq: z
          .array(z.object({ question: z.string(), answer: z.string() }))
          .default([]),
      }),
  }),
  products: defineCollection({
    loader: loader("products"),
    schema: ({ image }) =>
      base.extend({
        views: z.array(z.string()).default([]),
        video: z.string().startsWith("/videos/").endsWith(".mp4").optional(),
        category: z.enum(["seco", "agua"]),
        photos: z.array(image()).min(1),
        order: z.number().default(99),
        pool: z.string().optional(),
        detail: z.boolean().default(false),
        dimensions: z.string(),
        ages: z.string().optional(),
        capacity: z.string().optional(),
        installation: z.string().optional(),
      }),
  }),
  events: defineCollection({
    loader: loader("events"),
    schema: base.extend({ services: z.array(z.string()).min(1) }),
  }),
  locations: defineCollection({
    loader: loader("locations"),
    schema: base.extend({ confirmed: z.boolean().default(false) }),
  }),
  blog: defineCollection({
    loader: loader("blog"),
    schema: base.extend({ date: z.coerce.date(), author: z.string() }),
  }),
};
