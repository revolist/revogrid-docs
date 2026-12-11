import type MarkdownIt from 'markdown-it';

type Token = ReturnType<MarkdownIt['parse']>[number];

const faqTitle = /(?:^|\s)(?:faqs?|frequently asked questions)\s*$/i;

function isHeading(token: Token | undefined, tag: string) {
  return (
    token?.level === 0 && token.type === 'heading_open' && token.tag === tag
  );
}

function endsFaq(token: Token) {
  return (
    isHeading(token, 'h1') ||
    isHeading(token, 'h2') ||
    (token.level === 0 &&
      (token.type === 'hr' ||
        ((token.type === 'html_block' || token.type === 'html_inline') &&
          /^<[A-Z]/.test(token.content.trim()))))
  );
}

function questionText(token: Token) {
  return (token.children ?? [])
    .filter((child) => child.type === 'text' || child.type === 'code_inline')
    .map((child) => child.content)
    .join('')
    .trim();
}

function collectQuestions(
  tokens: Token[],
  start: number,
  html: (content: string) => Token,
) {
  const items: { q: string; anchor: string | null }[] = [];
  const answers: Token[] = [];
  let end = start;

  while (end < tokens.length && !endsFaq(tokens[end])) {
    if (isHeading(tokens[end], 'h3')) {
      if (items.length) answers.push(html('</template>'));
      answers.push(html(`<template #answer-${items.length}>`));
      items.push({
        q: questionText(tokens[end + 1]),
        anchor: tokens[end].attrGet('id'),
      });
      end += 3;
    } else {
      answers.push(tokens[end]);
      end += 1;
    }
  }

  return { items, answers, end };
}

export function articleFaq(md: MarkdownIt) {
  md.core.ruler.push('article_faq', (state) => {
    const tokens = state.tokens;
    const output: Token[] = [];
    const html = (content: string) => {
      const token = new state.Token('html_block', '', 0);
      token.content = `${content}\n`;
      return token;
    };

    for (let index = 0; index < tokens.length; index += 1) {
      const heading = tokens[index];
      const headingId = heading.attrGet('id');
      if (
        !headingId ||
        !isHeading(heading, 'h2') ||
        !faqTitle.test(tokens[index + 1]?.content ?? '') ||
        !isHeading(tokens[index + 3], 'h3')
      ) {
        output.push(heading);
        continue;
      }

      const { items, answers, end } = collectQuestions(tokens, index + 3, html);
      const data = md.utils.escapeHtml(JSON.stringify({ items }));
      const anchor = md.utils.escapeHtml(headingId);
      output.push(
        html(
          `<CommercialFaq id="${anchor}-panels" heading-anchor="${anchor}" :data="${data}">`,
        ),
        html('<template #heading>'),
        ...tokens.slice(index, index + 3),
        html('</template>'),
        ...answers,
        html('</template>'),
        html('</CommercialFaq>'),
      );
      index = end - 1;
    }

    state.tokens = output;
  });
}
