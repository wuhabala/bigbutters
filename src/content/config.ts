// src/content/config.ts
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { themeIds } from '../themes/_types';

// Zod enum derived from same `as const` source as TypeScript ThemeId.
// Adding a new theme = update src/themes/_types.ts; this stays in sync.
const themeEnum = z.enum(themeIds);

// 只加载正式系列。目录、正文路由与归档共用这份名单，原稿仍保留在仓库中。
const published = {
  topics: ['aix-education', 'road-to-reality', 'inv-culture'],
  research: ['ai-safety-boundary', 'aix-education-family-guide'],
};

function seriesLoader(section: keyof typeof published, filename: string) {
  return glob({
    base: `./src/content/${section}`,
    pattern: published[section].map(slug => `${slug}/${filename}.{md,mdx}`),
  });
}

// =================================================================
// 专题 · topics/<slug>/index.{md,mdx}
//
// type=series: planned_issues 必填（多期专题需要排期可见）
// type=single: planned_issues 不应出现（语义冲突）
// =================================================================
const topics = defineCollection({
  // base 指到 topics/，让生成的 ID 是 <slug>/index 而非 topics/<slug>/index。
  // 这样下游 entry.id.split('/')[0] 直接拿到 slug。
  loader: seriesLoader('topics', 'index'),
  schema: ({ image }) => z.object({
    title: z.string(),
    subtitle: z.string().optional(),
    theme: themeEnum.default('schiele'),
    status: z.enum(['ongoing', 'planning', 'completed']),
    type: z.enum(['series', 'single']),
    planned_issues: z.number().int().positive().optional(),
    summary: z.string(),
    cover: z.object({
      /** 横版主图——子首页 hero（左文右图 2 栏布局）+ 文章页通栏封面 */
      hero_image: image().optional(),
      /** 竖版主图——站点首页专题/研究卡片（aspect-ratio 4:5），缺省回退 hero_image */
      hero_image_portrait: image().optional(),
    }).optional(),
    related_research: z.array(z.string()).optional()
      .transform(ids => ids?.filter(id => published.research.includes(id))),
    started: z.string().regex(/^\d{4}-\d{2}$/, 'YYYY-MM'),
  }).superRefine((data, ctx) => {
    if (data.type === 'series' && data.planned_issues === undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['planned_issues'],
        message: 'series 类型的专题必须填写 planned_issues',
      });
    }
    if (data.type === 'single' && data.planned_issues !== undefined) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['planned_issues'],
        message: 'single 类型的专题不应填写 planned_issues',
      });
    }
  }),
});

// =================================================================
// 期 · topics/<topic-slug>/<issue-slug>.{md,mdx}
// =================================================================
const issues = defineCollection({
  // 同上：base 到 topics/，ID = <topic-slug>/<issue-slug>
  loader: seriesLoader('topics', '!(index)'),
  schema: ({ image }) => z.object({
    issue: z.number().int().positive(),
    /** Display marker for prologue/finale and source-defined issue numbering. */
    chapter: z.string().optional(),
    title: z.string(),
    date: z.coerce.date(),
    status: z.enum(['draft', 'published']).default('published'),
    summary: z.string().optional(),
    free_layer: z.boolean().default(false),
    cover: z.object({
      hero_image: image().optional(),
    }).optional(),
  }),
});

// =================================================================
// 研究 · research/<slug>/index.{md,mdx}
// =================================================================
const research = defineCollection({
  loader: seriesLoader('research', 'index'),
  schema: ({ image }) => z.object({
    title: z.string(),
    subtitle: z.string().optional(),
    theme: themeEnum.default('schiele'),
    status: z.enum(['ongoing', 'dormant']),
    summary: z.string(),
    cover: z.object({
      /** 横版主图——子首页 hero + 文章页通栏 */
      hero_image: image().optional(),
      /** 竖版主图——站点首页研究卡片，缺省回退 hero_image */
      hero_image_portrait: image().optional(),
    }).optional(),
    related_topic: z.string().optional()
      .transform(id => id && published.topics.includes(id) ? id : undefined),
    started: z.string().regex(/^\d{4}-\d{2}$/, 'YYYY-MM'),
  }),
});

// =================================================================
// 研究文章 · research/<research-slug>/<article-slug>.{md,mdx}
// =================================================================
const researchArticles = defineCollection({
  loader: seriesLoader('research', '!(index)'),
  schema: ({ image }) => z.object({
    title: z.string(),
    date: z.coerce.date(),
    length: z.number().int().positive().optional(),
    type: z.string(),
    tags: z.array(z.string()).default([]),
    /** 期次序号 · 与文件名前缀对齐（如 01-foo.md → order: 1）；
     *  研究专题首页按此升序排序，并在列表显示"第 N 期" */
    order: z.number().int().positive().optional(),
    /** 文章封面图 · 用 Astro <Image /> 优化（自动 WebP + 多倍图 + lazy） */
    cover: z.object({
      hero_image: image().optional(),
    }).optional(),
    sources: z.array(z.object({
      title: z.string(),
      author: z.string().optional(),
      year: z.number().int().optional(),
    })).optional(),
  }),
});

export const collections = { topics, issues, research, researchArticles };
