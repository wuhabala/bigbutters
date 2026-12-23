import { describe, expect, it } from 'vitest';
import { curate, projects, type Project } from '../src/data/projects';

const item = (order: number, featured = false): Project => ({
  ...projects[0], order, featured, href: `/example-${order}/`,
});

describe('个人作品展', () => {
  it('单件作品不生成其他条目', () => {
    const { lead, others } = curate([item(10)]);
    expect(lead.number).toBe('01');
    expect(others).toEqual([]);
  });

  it('按 order 排序，默认展出第一件，保留输入顺序', () => {
    const input = [item(20), item(10)];
    const { lead, others } = curate(input);
    expect(lead.order).toBe(10);
    expect(others.map(entry => entry.order)).toEqual([20]);
    expect(input[0].order).toBe(20);
  });

  it('主推独立于展出顺序，列表不重复主推', () => {
    const { lead, others } = curate([item(50), item(30, true), item(10), item(20)]);
    expect(lead).toMatchObject({ number: '03', href: '/example-30/' });
    expect(others.map(entry => entry.number)).toEqual(['01', '02', '04']);
  });

  it('缺少静态入口时，主推和普通作品都不能跳转', () => {
    const missing = { ...item(10), requiredFile: 'tests/nonexistent/index.html' };
    const available = { ...item(20), requiredFile: undefined };
    expect(curate([missing]).lead.ready).toBe(false);
    const gallery = curate([missing, { ...available, featured: true }]);
    expect(gallery.lead.ready).toBe(true);
    expect(gallery.others[0].ready).toBe(false);
  });

  it('空展或多个主推在构建前给出明确提示', () => {
    expect(() => curate([])).toThrow('至少');
    expect(() => curate([item(10, true), item(20, true)])).toThrow('主推');
  });
});
