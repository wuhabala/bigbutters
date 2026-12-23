import { existsSync } from 'node:fs';
import type { ImageMetadata } from 'astro';
import turtle from '../assets/home/turtle-soup.webp';
import rebirth from '../assets/home/rebirth-cover.webp';

export interface Project {
  order: number;
  featured?: boolean;
  title: string;
  english?: string;
  category: string;
  description: string;
  cover: ImageMetadata;
  alt: string;
  /** 白底画作可叠印在纸张上。照片等保留原色。 */
  overprint?: boolean;
  paper: string;
  accent: string;
  action: string;
  href: string;
  /** 仅独立静态应用需要检查入口。Astro 路由在构建时尚未生成。 */
  requiredFile?: string;
}

export const projects: Project[] = [
  {
    order: 10,
    title: '海龟汤',
    english: 'Turtle Soup',
    category: '情境推理游戏',
    description: '读完谜面，向主持人提问。\n用「是」「否」「无关」拼出真相。',
    cover: turtle,
    alt: '戴着王冠的海龟从蓝色汤碗里探出头，头顶飘着一个问号。',
    overprint: true,
    paper: '#fff7e5',
    accent: '#ffcf00',
    action: '进入游戏',
    href: '/soup/',
    requiredFile: 'public/soup/index.html',
  },
  {
    order: 20,
    title: '五幕重开',
    english: 'Five-Act Rebirth',
    category: '人生重开文字肉鸽',
    description: '巴斯奎特五幕变色画布 × 当代普通人重开。\n抽天赋、踩伏笔、赌时代，导出专属结算海报。',
    cover: rebirth,
    alt: '巴斯奎特风格五幕变色拼贴画，中央为手绘三尖皇冠、划掉的 ORDINARY 与 REBIRTH 红色章印。',
    overprint: false,
    paper: '#e8dec8',
    accent: '#d9381e',
    action: '开始重开',
    href: '/rebirth/',
    requiredFile: 'public/rebirth/index.html',
  },
];

// 编号依照展出顺序，切换主推不影响其余作品的编号或顺序。
export function curate(items: Project[]) {
  const sorted = [...items].sort((a, b) => a.order - b.order)
    .map((item, index) => ({
      ...item,
      number: String(index + 1).padStart(2, '0'),
      ready: !item.requiredFile || existsSync(item.requiredFile),
    }));
  if (!sorted.length) throw new Error('个人作品展至少需要一件作品');
  if (sorted.filter(item => item.featured).length > 1) throw new Error('请只设置一件主推作品');
  const lead = sorted.find(item => item.featured) ?? sorted[0];
  return { lead, others: sorted.filter(item => item !== lead) };
}
