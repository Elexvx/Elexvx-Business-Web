'use client';

import { CheckOutlined, CopyOutlined, DownOutlined } from '@ant-design/icons';
import { Popover } from 'radix-ui';
import { ArticleShare } from './article-share';
import { ArticleCard } from './article-card';
import { ArticleGallery } from './article-gallery';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { MarkdownRenderer } from './lazy-markdown-renderer';
import { useI18n } from '../providers/i18n-context';

const ACTIVE_HEADING_SCROLL_OFFSET_PX = 150;
const PROGRESS_RING_RADIUS = 7.5;
const PROGRESS_RING_CIRCUMFERENCE = 2 * Math.PI * PROGRESS_RING_RADIUS;

type TocEntry = {
  id: string;
  text: string;
  level: 1 | 2 | 3;
};

const TocProgressRing = ({ progress }: { progress: number }) => {
  const clamped = Math.min(1, Math.max(0, progress));
  const offset = PROGRESS_RING_CIRCUMFERENCE * (1 - clamped);
  return (
    <svg
      className="article-toc-ring"
      viewBox="0 0 18 18"
      width="18"
      height="18"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped * 100)}
      aria-hidden="true"
    >
      <circle className="article-toc-ring-track" cx="9" cy="9" r={PROGRESS_RING_RADIUS} />
      <circle
        className="article-toc-ring-fill"
        cx="9"
        cy="9"
        r={PROGRESS_RING_RADIUS}
        strokeDasharray={PROGRESS_RING_CIRCUMFERENCE}
        strokeDashoffset={offset}
      />
    </svg>
  );
};

type ReadingItem = {
  slug: string;
  title: string;
  titleEn?: string;
  publishedAt: string;
  cover?: string;
  category?: string;
  categoryEn?: string;
  externalUrl?: string;
  status: string;
};

export const ArticleBody = ({
  source,
  children,
  showToc = true,
}: {
  source: string;
  children?: ReactNode;
  showToc?: boolean;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [headings, setHeadings] = useState<TocEntry[]>([]);
  const [active, setActive] = useState('article-content');
  const [visibleIds, setVisibleIds] = useState<string[]>([]);
  const [progress, setProgress] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const { locale } = useI18n();
  const isEnglish = locale === 'en';

  useEffect(() => {
    const bodyEl = ref.current;
    const nodes = Array.from(bodyEl?.querySelectorAll('h1,h2,h3') || []).filter((node) => !node.closest('dialog'));
    const entries: TocEntry[] = nodes.map((node, i) => {
      node.id = `article-section-${i + 1}`;
      const tag = node.tagName.toLowerCase();
      const level: 1 | 2 | 3 = tag === 'h3' ? 3 : tag === 'h2' ? 2 : 1;
      return { id: node.id, text: node.textContent || '', level };
    });
    setHeadings(entries);
    let scrollFrame = 0;
    const computeScrollState = () => {
      scrollFrame = 0;
      let id = entries[0]?.id || 'article-content';
      const inView: string[] = [];
      const vh = window.innerHeight;
      nodes.forEach((node, idx) => {
        const rect = node.getBoundingClientRect();
        if (rect.top <= ACTIVE_HEADING_SCROLL_OFFSET_PX) id = node.id;
        const nextTop = idx + 1 < nodes.length ? nodes[idx + 1].getBoundingClientRect().top : Infinity;
        if (nextTop > 96 && rect.top < vh * 0.85) inView.push(node.id);
      });
      const resolvedVisible = inView.length > 0 ? inView : [id];
      setActive((previous) => (previous === id ? previous : id));
      setVisibleIds((prev) =>
        prev.length === resolvedVisible.length && prev.every((v, i) => v === resolvedVisible[i])
          ? prev
          : resolvedVisible
      );

      if (bodyEl) {
        const rect = bodyEl.getBoundingClientRect();
        const scrollable = Math.max(1, rect.height - window.innerHeight * 0.55);
        const passed = Math.max(0, window.innerHeight * 0.25 - rect.top);
        setProgress(Math.min(1, Math.max(0, passed / scrollable)));
      }
    };
    const scheduleUpdate = () => {
      if (scrollFrame !== 0) return;
      scrollFrame = window.requestAnimationFrame(computeScrollState);
    };
    computeScrollState();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });
    const hash = window.location.hash.slice(1);
    if (entries.some((entry) => entry.id === hash)) document.getElementById(hash)?.scrollIntoView();
    return () => {
      if (scrollFrame !== 0) window.cancelAnimationFrame(scrollFrame);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, [source, locale]);

  const handleCopyFullText = async () => {
    const text = source || ref.current?.innerText || '';
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  const hasHeadings = showToc && headings.length > 0;
  const activeEntry = headings.find((entry) => entry.id === active) ?? headings[0];
  const progressPercent = Math.round(progress * 100);
  const copyButton = (
    <button type="button" className="article-toc-copy" onClick={handleCopyFullText}>
      {copied ? <CheckOutlined aria-hidden="true" /> : <CopyOutlined aria-hidden="true" />}
      <span>{copied ? (isEnglish ? 'Copied' : '已复制') : isEnglish ? 'Copy Markdown' : '复制全文'}</span>
    </button>
  );

  return (
    <div className={`article-reading-layout${hasHeadings ? '' : ' article-reading-layout-no-toc'}`}>
      {hasHeadings && (
        <aside className="article-toc">
          {/* Mobile / tablet compact floating pill + rounded popover card */}
          <div className="article-toc-mobile">
            <Popover.Root open={mobileOpen} onOpenChange={setMobileOpen}>
              <Popover.Trigger className="article-toc-pill">
                <TocProgressRing progress={progress} />
                <span className="article-toc-pill-label">{activeEntry?.text || (isEnglish ? 'Contents' : '目录')}</span>
                <DownOutlined aria-hidden="true" className="article-toc-chevron" />
              </Popover.Trigger>
              <Popover.Portal>
                <Popover.Content className="article-toc-popover" align="start" sideOffset={8} collisionPadding={16}>
                  <nav className="article-toc-popover-nav" aria-label={isEnglish ? 'Table of contents' : '文章目录'}>
                    {headings.map((entry) => {
                      const isInView = visibleIds.includes(entry.id);
                      const isActive = active === entry.id;
                      return (
                        <a
                          key={`m-${entry.id}`}
                          href={`#${entry.id}`}
                          data-level={entry.level}
                          data-active={isInView || isActive ? 'true' : undefined}
                          aria-current={isActive ? 'location' : undefined}
                          onClick={() => setMobileOpen(false)}
                        >
                          {entry.text}
                        </a>
                      );
                    })}
                  </nav>
                  <div className="article-toc-popover-footer">{copyButton}</div>
                </Popover.Content>
              </Popover.Portal>
            </Popover.Root>
          </div>

          {/* Desktop sticky vertical rail TOC */}
          <div className="article-toc-desktop">
            <div className="article-toc-head">
              <span className="article-toc-label">{isEnglish ? 'Contents' : '目录'}</span>
              <span className="article-toc-percent">{progressPercent}%</span>
            </div>
            <div className="article-toc-scroll">
              <nav className="article-toc-nav" aria-label={isEnglish ? 'Table of contents' : '文章目录'}>
                <div className="article-toc-rail" aria-hidden="true">
                  <span className="article-toc-rail-fill" style={{ transform: `scaleY(${progress})` }} />
                </div>
                <div className="article-toc-links">
                  {headings.map((entry) => (
                    <a
                      key={entry.id}
                      href={`#${entry.id}`}
                      data-level={entry.level}
                      aria-current={active === entry.id ? 'location' : undefined}
                    >
                      {entry.text}
                    </a>
                  ))}
                </div>
              </nav>
            </div>
            <div className="article-toc-footer">{copyButton}</div>
          </div>
        </aside>
      )}
      <div className="article-body" id="article-content" lang={locale} ref={ref}>
        <ArticleGallery>
          <MarkdownRenderer source={source} />
          {children}
        </ArticleGallery>
      </div>
    </div>
  );
};

export const ArticleMetadata = ({
  author,
  keywords,
  keywordsEn,
}: {
  author: string;
  keywords?: string[];
  keywordsEn?: string[];
}) => {
  const { locale, t } = useI18n();
  const localizedKeywords =
    locale === 'en'
      ? keywordsEn?.length
        ? keywordsEn
        : (keywords ?? []).map(t)
      : keywords?.length
        ? keywords
        : (keywordsEn ?? []);

  return (
    <>
      <section className="paper-metadata" aria-label={locale === 'en' ? 'Author and keywords' : '作者与关键词'}>
        <dl>
          <div>
            <dt>{locale === 'en' ? 'Author' : '作者'}</dt>
            <dd>{t(author) || (locale === 'en' ? 'To be confirmed' : '待确认')}</dd>
          </div>
          <div>
            <dt>{locale === 'en' ? 'Keywords' : '关键词'}</dt>
            <dd>
              {localizedKeywords.length
                ? localizedKeywords.join(locale === 'en' ? '; ' : '；')
                : locale === 'en'
                  ? 'To be confirmed'
                  : '待确认'}
            </dd>
          </div>
        </dl>
      </section>
      <ArticleShare />
    </>
  );
};

export const ContinueReading = ({
  items,
  current,
  base,
  indexHref = base,
  before,
}: {
  items: ReadingItem[];
  current: ReadingItem;
  base: string;
  indexHref?: string;
  before?: ReactNode;
}) => {
  const { href, locale } = useI18n();
  const related = items
    .filter((item) => item.status === 'published' && item.slug !== current.slug)
    .sort(
      (a, b) =>
        Number(b.category === current.category) - Number(a.category === current.category) ||
        b.publishedAt.localeCompare(a.publishedAt)
    )
    .slice(0, 3);
  if (!related.length) return null;
  return (
    <>
      {before}
      <section className="article-continue" aria-label={locale === 'en' ? 'Continue reading' : '继续阅读'}>
        <div className="home-section-topline">
          <h2>{locale === 'en' ? 'Continue reading' : '继续阅读'}</h2>
          <a className="text-link" href={href(indexHref)}>
            {locale === 'en' ? 'View more' : '查看更多'}
          </a>
        </div>
        <div className="article-continue-grid">
          {related.map((item) => (
            <ArticleCard
              key={item.slug}
              variant="related"
              href={item.externalUrl || `${base}/${item.slug}`}
              title={locale === 'en' && item.titleEn ? item.titleEn : item.title}
              cover={item.cover}
              category={locale === 'en' && item.categoryEn ? item.categoryEn : item.category}
              publishedAt={item.publishedAt}
            />
          ))}
        </div>
      </section>
    </>
  );
};
