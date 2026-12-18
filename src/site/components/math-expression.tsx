'use client';

import 'katex/dist/katex.min.css';
import katex from 'katex';

export const MathExpression = ({ value, displayMode = false }: { value: string; displayMode?: boolean }) => {
  const html = katex.renderToString(value, {
    displayMode,
    throwOnError: false,
    trust: false,
    strict: false,
  });

  if (displayMode) {
    return <div className="paper-equation" dangerouslySetInnerHTML={{ __html: html }} />;
  }

  return <span dangerouslySetInnerHTML={{ __html: html }} />;
};
