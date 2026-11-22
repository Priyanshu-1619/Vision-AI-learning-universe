import { useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

export default function KatexFormula({ formula = '', block = false, className = '' }) {
  const html = useMemo(() => {
    if (!formula) return '';
    try {
      return katex.renderToString(String(formula), {
        throwOnError: false,
        displayMode: block,
      });
    } catch {
      return String(formula);
    }
  }, [formula, block]);

  if (!formula) return null;

  return (
    <span
      className={`katex-formula ${block ? 'katex-formula--block' : 'katex-formula--inline'} ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
