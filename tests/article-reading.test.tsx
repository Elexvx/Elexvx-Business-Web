import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ContinueReading } from '../src/site/components/article-reading';
import { LanguageProvider } from '../src/site/providers/i18n';

const sampleItem = {
  slug: 'current-item',
  title: 'Current Article',
  publishedAt: '2026-12-16',
  category: '生态实践',
  status: 'published',
};

describe('ContinueReading', () => {
  it('hides both recommendations and its leading summary bar when there are no related items', () => {
    const html = renderToStaticMarkup(
      <LanguageProvider locale="zh-CN" path="/cases/current-item" autoRedirect={false}>
        <ContinueReading
          items={[sampleItem, { ...sampleItem, slug: 'draft-item', status: 'draft' }]}
          current={sampleItem}
          base="/cases"
          before={<div className="article-evidence">合作案例</div>}
        />
      </LanguageProvider>
    );
    expect(html).toBe('<div class="locale-root" lang="zh-CN"></div>');
  });

  it('renders both the leading summary bar and recommendations when related published items exist', () => {
    const html = renderToStaticMarkup(
      <LanguageProvider locale="zh-CN" path="/cases/current-item" autoRedirect={false}>
        <ContinueReading
          items={[sampleItem, { ...sampleItem, slug: 'other-item', title: 'Other Article', publishedAt: '2026-12-15' }]}
          current={sampleItem}
          base="/cases"
          before={<div className="article-evidence">合作案例</div>}
        />
      </LanguageProvider>
    );
    expect(html).toContain('class="article-evidence"');
    expect(html).toContain('class="article-continue"');
    expect(html).toContain('/cases/other-item/');
  });
});
