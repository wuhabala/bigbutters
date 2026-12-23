# 大大黄油 · bigbutters.top

首页是大大黄油的个人作品展。单件作品占据整张海报，有多件时主推作品下方自动出现其余作品。

## 新增作品

1. 将封面放进 `src/assets/home/`，在 [src/data/projects.ts](src/data/projects.ts) 导入图片，照现有记录在 `projects` 中增加一项。
2. 填入作品名称、类别、简短说明（可用 `\n` 分行）、封面和替代文本、按钮文案与地址。用浅色 `paper` 和亮色 `accent` 搭配黑字。白底画作可设 `overprint: true`，照片省略该项。英文名可省略。
3. `order` 越小越靠前，按此顺序自动编号。默认主推首件，也可只给一件设 `featured: true`。保存后重新构建。

独立静态应用可填 `requiredFile`，例如海龟汤的 `public/soup/index.html`。文件缺失时不生成跳转链接，集成后重新构建即可进入 `/soup/`。Astro 页面和外部链接无需此字段。

## 归档

`/archive/` 按文章发布日期和系列归档，独立互动长文沿用专题开始年份。正式系列由 `src/content/config.ts` 中的 `published` 决定。测试和占位稿保留在源目录，公开构建不加载。

## 开发

```bash
pnpm install
pnpm dev      # http://localhost:4321
pnpm build    # 生成 dist/
pnpm check    # 类型 + frontmatter schema 校验
pnpm test     # 运行 vitest 单元测试
node tests/verify-archive.mjs  # 构建后检查归档、隐藏目录、站内链接和游戏入口
```

## 文档

- 设计文档：[`docs/superpowers/specs/2026-05-27-bigbutters-design.md`](docs/superpowers/specs/2026-05-27-bigbutters-design.md)
- 实施计划：[`docs/superpowers/plans/2026-05-27-bigbutters-phase1.md`](docs/superpowers/plans/2026-05-27-bigbutters-phase1.md)

## 部署

GitHub push → EdgeOne Pages 自动构建 → bigbutters.top。
