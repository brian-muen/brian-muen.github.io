import katex from 'katex';

/** Render \( \) inline and $$ $$ display math in an HTML string to static KaTeX markup. */
export function renderMath(src: string) {
  return src
    .replace(/\$\$([\s\S]+?)\$\$/g, (_, tex) =>
      katex.renderToString(tex, { displayMode: true, throwOnError: false }),
    )
    .replace(/\\\(([\s\S]+?)\\\)/g, (_, tex) =>
      katex.renderToString(tex, { displayMode: false, throwOnError: false }),
    );
}
