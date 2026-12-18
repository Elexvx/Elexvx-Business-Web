import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import {
  buildDownloadFilename,
  drawWatermarkPattern,
  resolveLightboxImageSource,
} from '../src/site/components/article-lightbox';
import { QualificationsPage } from '../src/site/pages/qualifications';
import { LanguageProvider } from '../src/site/providers/i18n';
import { ThemeProvider } from '../src/site/providers/theme-provider';
import { qualifications } from '../src/data/qualifications';

describe('Qualifications watermark overlay and download helpers', () => {
  it('renders overlay watermark attributes on all qualification cards by default', () => {
    const html = renderToStaticMarkup(
      <ThemeProvider>
        <LanguageProvider locale="zh-CN" path="/company/qualifications" autoRedirect={false}>
          <QualificationsPage />
        </LanguageProvider>
      </ThemeProvider>
    );
    const overlayButtons = html.match(/article-image-watermark-overlay/g) ?? [];
    const dataWatermarkOverlay = html.match(/data-watermark="overlay"/g) ?? [];

    expect(html).toContain('article-gallery-watermarked');
    expect(overlayButtons).toHaveLength(qualifications.length);
    expect(dataWatermarkOverlay).toHaveLength(qualifications.length);
  });

  it('resolves the highest-resolution variant for downloads and builds safe filenames', () => {
    expect(resolveLightboxImageSource('/company/qualifications/ip-agency-filing.png')).toMatch(
      /^\/optimized\/[a-f0-9]+-836\.webp$/
    );
    expect(resolveLightboxImageSource('/missing/image.png')).toBe('/missing/image.png');

    expect(buildDownloadFilename('一种带双键机械联锁与总线物理断路结构的签批终端', true)).toBe(
      '一种带双键机械联锁与总线物理断路结构的签批终端-watermarked.png'
    );
    expect(buildDownloadFilename('知识产权代理机构', false)).toBe('知识产权代理机构.png');
    expect(buildDownloadFilename('  / : ? ', false)).toBe('qualification.png');
  });

  it('tiles diagonal watermark text across a canvas context', () => {
    const ctx = {
      save: vi.fn(),
      translate: vi.fn(),
      rotate: vi.fn(),
      strokeText: vi.fn(),
      fillText: vi.fn(),
      restore: vi.fn(),
      font: '',
      textAlign: 'left',
      textBaseline: 'alphabetic',
      lineWidth: 1,
      strokeStyle: '',
      fillStyle: '',
    } as unknown as CanvasRenderingContext2D;

    drawWatermarkPattern(ctx, 1024, 500, '宏翔商道 · 仅供官网展示');

    expect(ctx.save).toHaveBeenCalledTimes(1);
    expect(ctx.restore).toHaveBeenCalledTimes(1);
    expect(ctx.fillText).toHaveBeenCalled();
    expect(ctx.strokeText).toHaveBeenCalledWith('宏翔商道 · 仅供官网展示', expect.any(Number), expect.any(Number));
  });
});
