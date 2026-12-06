import type MarkdownIt from 'markdown-it';

const MIN_DESCRIPTION_LENGTH = 125;
const MAX_DESCRIPTION_LENGTH = 160;
const referenceSections = new Set([
  'Constructors',
  'Defined in',
  'Dependencies',
  'Extended by',
  'Extends',
  'Graph',
  'Indexable',
  'Overview',
  'Used by',
]);

type Token = ReturnType<MarkdownIt['parse']>[number];

function inlineText(token?: Token) {
  return (token?.children ?? [])
    .map(({ type, content }) => {
      if (type === 'text' || type === 'code_inline') return content;
      return type === 'softbreak' || type === 'hardbreak' ? ' ' : '';
    })
    .join('')
    .replace(/\s+/g, ' ')
    .trim();
}

function endSentence(text: string) {
  return /[.!?]$/.test(text) ? text : `${text.replace(/[:;,]$/, '')}.`;
}

function excerpt(text: string) {
  if (text.length <= MAX_DESCRIPTION_LENGTH) return text;
  const prefix = text.slice(0, MAX_DESCRIPTION_LENGTH);
  const sentence = prefix.match(/^.{124,}[.!?](?=\s|$)/)?.[0];
  const wordBoundary = prefix.lastIndexOf(' ');
  return (
    sentence || `${prefix.slice(0, wordBoundary > 0 ? wordBoundary : -1)}…`
  );
}

function introductoryProse(tokens: Token[]) {
  return tokens.flatMap((token, index) => {
    if (token.type !== 'paragraph_open' || token.level !== 0) return [];
    const text = inlineText(tokens[index + 1]);
    return text.length >= 35 &&
      !/^(?:RevoGrid Documentation v|https?:|import |<<<)|:$/.test(text)
      ? [endSentence(text)]
      : [];
  });
}

function sectionNames(tokens: Token[], title: string) {
  return tokens.flatMap((token, index) => {
    if (token.type !== 'heading_open' || token.tag === 'h1') return [];
    const text = inlineText(tokens[index + 1]).replace(/[.!?]$/, '');
    return text &&
      text !== title &&
      text.length <= 52 &&
      !referenceSections.has(text)
      ? [text]
      : [];
  });
}

function tableNames(tokens: Token[]) {
  return tokens.flatMap((token, index) => {
    if (token.type !== 'tr_open' || tokens[index + 1]?.type !== 'td_open')
      return [];
    const name = inlineText(tokens[index + 2]);
    return /^[\w$.-]+$/.test(name) ? [name] : [];
  });
}

function referenceDescription(
  tokens: Token[],
  relativePath: string,
  title: string,
) {
  const fileName = relativePath.split('/').at(-1)?.replace(/\.md$/, '') ?? '';
  const namespace = fileName.match(/^(Components|JSX)\./)?.[1];
  const declaration = title.match(
    /^(Interface|Type Alias|Class|Function|Variable|Enumeration):\s*(.+)/,
  );
  const subject = declaration?.[2].split('<')[0] || title;
  const heading = tokens.findIndex((token) => token.tag === 'h1');
  const nextSection = tokens.findIndex(
    (token, index) => index > heading && token.type === 'heading_open',
  );
  const opening = tokens.slice(
    Math.max(heading, 0),
    nextSection < 0 ? undefined : nextSection,
  );
  const [summary] = introductoryProse(opening);
  const topics = [
    ...new Set([...tableNames(tokens), ...sectionNames(tokens, title)]),
  ].slice(0, 3);

  if (declaration) {
    const kind = declaration[1].toLowerCase();
    const name = namespace ? `${namespace}.${subject}` : subject;
    const details = topics.length ? ` Review ${topics.join(', ')}.` : '';
    const opening = `TypeScript reference for the ${name} ${kind} in RevoGrid.`;
    if (summary) {
      const description = `${opening} ${summary}${details}`;
      if (description.length >= MIN_DESCRIPTION_LENGTH)
        return excerpt(description);
      return excerpt(`${description} See the declaration and its source.`);
    }
    return excerpt(
      `${opening}${details} Check the declaration when typing configuration or integrating RevoGrid in an application.`,
    );
  }

  const details = topics.length ? ` Includes ${topics.join(', ')}.` : '';
  const openingText = `Explore the ${subject} API in RevoGrid. Find the available declarations and their types in the component reference.${details}`;
  return excerpt(
    summary
      ? `${endSentence(`RevoGrid ${subject} API`)} ${summary}${details}`
      : openingText,
  );
}

function demoContext(tokens: Token[]) {
  const sandbox = tokens.some((token) =>
    token.children?.some((child) =>
      child.attrGet('href')?.startsWith('https://codesandbox.io/'),
    ),
  );
  if (sandbox)
    return ' Open the CodeSandbox to try the example and inspect its source.';
  if (tokens.some(({ type }) => type === 'fence')) {
    return ' Follow the source example to see how to configure the grid.';
  }
  return '';
}

function guideDescription(
  tokens: Token[],
  relativePath: string,
  authored: string,
) {
  if (relativePath === 'guide/types/README.md') {
    return 'Browse the RevoGrid TypeScript reference for public plugins, interfaces and type aliases. Find type parameters, method signatures and source links.';
  }

  const heading = tokens.findIndex(
    (token) => token.type === 'heading_open' && token.tag === 'h1',
  );
  const title =
    (heading < 0 ? '' : inlineText(tokens[heading + 1])) ||
    relativePath.split('/').at(-1)?.replace(/\.md$/, '') ||
    'RevoGrid';
  if (!authored && /^guide\/(?:api|types)\//.test(relativePath)) {
    return referenceDescription(tokens, relativePath, title);
  }

  const paragraphs = introductoryProse(tokens);
  const introduction = authored
    ? endSentence(authored)
    : paragraphs.slice(0, 2).join(' ');
  if (introduction.length >= MIN_DESCRIPTION_LENGTH)
    return excerpt(introduction);

  const topics = [...new Set(sectionNames(tokens, title))].slice(0, 3);
  const topicSummary = topics.length
    ? ` Topics include ${topics.join(', ')}.`
    : '';
  const context = `Read the RevoGrid guide for ${title.replace(/[.!?]$/, '')}.`;
  const firstParagraph = authored && paragraphs[0] ? ` ${paragraphs[0]}` : '';
  const summary = `${introduction || context}${firstParagraph}${topicSummary}`;
  const example =
    summary.length < MIN_DESCRIPTION_LENGTH ? demoContext(tokens) : '';
  return excerpt(`${summary}${example}`);
}

export function guideDescriptions(md: MarkdownIt) {
  md.core.ruler.push('guide_descriptions', (state) => {
    const { relativePath, frontmatter } = state.env;
    if (
      !relativePath?.startsWith('guide/') ||
      relativePath.startsWith('guide/parts/') ||
      !frontmatter
    )
      return;
    const headDescription = frontmatter.head?.find(
      ([tag, attributes]: [string, { name?: string }]) =>
        tag === 'meta' && attributes?.name === 'description',
    )?.[1];
    const authored = frontmatter.description ?? headDescription?.content;
    const description = typeof authored === 'string' ? authored.trim() : '';
    if (description.length >= MIN_DESCRIPTION_LENGTH) return;
    const next = guideDescription(state.tokens, relativePath, description);
    frontmatter.description = next;
    if (headDescription) headDescription.content = next;
  });
}
