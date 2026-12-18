import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { MarkdownRenderer } from '../src/site/components/MarkdownRenderer';
import { LanguageProvider } from '../src/site/providers/i18n';

describe('MarkdownRenderer tables', () => {
  it('wraps rendered tables in a horizontal scroll container so tables stay full width', () => {
    const html = renderToStaticMarkup(
      <LanguageProvider locale="zh-CN" path="/research/moe-chiplet-expert-reuse">
        <MarkdownRenderer source={'| 配置 | P95归一化 |\n| --- | --- |\n| 完整CoMoE-Chip | 1.00 |'} />
      </LanguageProvider>
    );

    expect(html).toContain('<div class="markdown-table-wrap"><table>');
    expect(html).toContain('</table></div>');
  });

  it('does not force display: block directly on article tables', () => {
    const editorialCss = readFileSync(join(process.cwd(), 'src/styles/sections/02-home-editorial.css'), 'utf8');
    const tableRuleMatch = editorialCss.match(/\.article-body table\s*\{[^}]*\}/);

    expect(tableRuleMatch).not.toBeNull();
    expect(tableRuleMatch?.[0]).toContain('width: 100%');
    expect(tableRuleMatch?.[0]).not.toContain('display: block');
    expect(editorialCss).toContain('.article-body .markdown-table-wrap');
  });

  it('renders chart fenced code blocks as bilingual SVG figures without leaking Chinese into English pages', () => {
    const zhHtml = renderToStaticMarkup(
      <LanguageProvider locale="zh-CN" path="/research/distortion-free-dual-transport-watermarking">
        <MarkdownRenderer source={'```chart\ndistortion-free-dual-transport-watermarking/figure1\n```'} />
      </LanguageProvider>
    );
    const enHtml = renderToStaticMarkup(
      <LanguageProvider locale="en" path="/en/research/distortion-free-dual-transport-watermarking">
        <MarkdownRenderer source={'```chart\ndistortion-free-dual-transport-watermarking/figure1\n```'} />
      </LanguageProvider>
    );

    expect(zhHtml).toContain('class="research-chart-figure"');
    expect(zhHtml).toContain('<svg');
    expect(zhHtml).toContain('SLDT-WM（本文）');

    expect(enHtml).toContain('class="research-chart-figure"');
    expect(enHtml).toContain('<svg');
    expect(enHtml).toContain('SLDT-WM (Ours)');
    expect(enHtml).not.toMatch(/[\u4e00-\u9fff]/);

    const archEnHtml = renderToStaticMarkup(
      <LanguageProvider locale="en" path="/en/research/jacobian-spectral-entropy-reasoning">
        <MarkdownRenderer
          source={
            '```chart\njacobian-spectral-entropy-reasoning/figure1\n```\n\n```chart\njacobian-spectral-entropy-reasoning/figure3\n```'
          }
        />
      </LanguageProvider>
    );
    expect(archEnHtml).toContain('Shared Linear Readout Head');
    expect(archEnHtml).toContain('Pareto Frontier');
    expect(archEnHtml).not.toMatch(/[\u4e00-\u9fff]/);
  });
});
