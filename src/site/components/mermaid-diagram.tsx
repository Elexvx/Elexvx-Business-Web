'use client';

import { useEffect, useId, useState } from 'react';
import { useNearViewport } from './use-near-viewport';

type MermaidTheme = 'dark' | 'base';

const readDocumentMermaidTheme = (): MermaidTheme =>
  typeof document !== 'undefined' && document.documentElement.dataset.theme === 'dark' ? 'dark' : 'base';

export const MermaidDiagram = ({ chart }: { chart: string }) => {
  const rawId = useId();
  const diagramId = `mermaid-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const { ref, isNear } = useNearViewport<HTMLDivElement>();
  const [mermaidTheme, setMermaidTheme] = useState<MermaidTheme>(readDocumentMermaidTheme);
  const [rendered, setRendered] = useState<{ chart: string; theme: MermaidTheme; svg: string }>();

  useEffect(() => {
    setMermaidTheme(readDocumentMermaidTheme());
    const observer = new MutationObserver(() => {
      setMermaidTheme(readDocumentMermaidTheme());
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isNear) return;
    let active = true;

    void import('mermaid')
      .then(({ default: mermaid }) => {
        if (!active) return;
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          theme: mermaidTheme,
          fontFamily: 'inherit',
        });
        return mermaid.render(`${diagramId}-${mermaidTheme}`, chart);
      })
      .then((result) => {
        if (active && result) setRendered({ chart, theme: mermaidTheme, svg: result.svg });
      })
      .catch(() => {
        // The source remains readable if the diagram cannot be loaded or rendered.
      });

    return () => {
      active = false;
    };
  }, [chart, diagramId, isNear, mermaidTheme]);

  return (
    <div ref={ref}>
      {rendered?.chart === chart && rendered.theme === mermaidTheme ? (
        <div className="mermaid-diagram" dangerouslySetInnerHTML={{ __html: rendered.svg }} />
      ) : (
        <pre className="mermaid-diagram-fallback" data-language="mermaid">
          <code>{chart}</code>
        </pre>
      )}
    </div>
  );
};
