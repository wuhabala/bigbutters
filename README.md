# 大大黄油 · bigbutters.top

首页展示海龟汤。构建时若已提供 `public/soup/index.html`，入口直达 `/soup/`。缺少游戏时首页会提示暂不可用。集成游戏后请重新构建。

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
