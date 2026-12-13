"""List incoming article links from the generated VitePress site."""

import argparse
import json
import re
from collections import Counter, defaultdict
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit

SITE = 'https://rv-grid.com'
ARTICLE = re.compile(r'^/blog/[^/]+$')
VOID_TAGS = set('area base br col embed hr img input link meta param source track wbr'.split())


def page_key(path):
    return unquote(path).removesuffix('.html').rstrip('/').removesuffix('/index') or '/'


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.elements = []
        self.ids = set()
        self.links = []
        self.anchor = None

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        classes = set((attrs.get('class') or '').split())
        hidden = 'hidden' in attrs or tag in {'template', 'script', 'style'}
        if tag not in VOID_TAGS:
            self.elements.append((tag, classes, hidden))
        if attrs.get('id') and not any(item[2] for item in self.elements):
            self.ids.add(attrs['id'])
        if tag != 'a' or not attrs.get('href') or any(item[2] for item in self.elements):
            return
        ancestors = set().union(*(item[1] for item in self.elements))
        if 'VPNav' in ancestors:
            placement = 'header'
        elif 'VPSidebar' in ancestors or 'VPDocAside' in ancestors:
            placement = 'sidebar'
        elif ancestors & {'VPFooter', 'VPDocFooter'}:
            placement = 'footer'
        elif 'blog-related' in ancestors:
            placement = 'related articles'
        elif ancestors & {'VPContent', 'VPHome', 'VPDoc'}:
            placement = 'page content'
        else:
            placement = 'other'
        self.anchor = (attrs['href'], placement, [])

    def handle_startendtag(self, tag, attributes):
        self.handle_starttag(tag, attributes)
        if tag not in VOID_TAGS:
            self.handle_endtag(tag)

    def handle_data(self, data):
        if self.anchor is not None:
            self.anchor[2].append(data)

    def handle_endtag(self, tag):
        if tag == 'a' and self.anchor is not None:
            href, placement, text = self.anchor
            self.links.append((href, placement, ' '.join(''.join(text).split())))
            self.anchor = None
        for index in range(len(self.elements) - 1, -1, -1):
            if self.elements[index][0] == tag:
                del self.elements[index:]
                break


def audit(dist):
    pages = {}
    for file in sorted(dist.rglob('*.html')):
        relative = file.relative_to(dist)
        if relative.parts[0] in {'assets', 'downloads'}:
            continue
        page = Page()
        page.feed(file.read_text(encoding='utf-8'))
        pages[page_key('/' + relative.as_posix())] = page

    articles = {path for path in pages if ARTICLE.fullmatch(path)}
    incoming = defaultdict(set)
    outgoing = defaultdict(set)
    links = []
    issues = []
    for source, page in pages.items():
        counts = Counter()
        base = source + '/' if (dist / source.lstrip('/') / 'index.html').is_file() else source
        for href, placement, label in page.links:
            url = urlsplit(urljoin(SITE + base, href))
            if url.scheme not in {'http', 'https'} or url.netloc != 'rv-grid.com':
                continue
            target = page_key(url.path)
            if source in articles and target in pages and target != source:
                if placement == 'page content' and not target.startswith('/blog'):
                    outgoing[source].add(target)
            if not ARTICLE.fullmatch(target) or '.' in target.rsplit('/', 1)[-1]:
                continue
            if source != target:
                links.append(dict(source=source, target=target, placement=placement,
                                  label=label, href=href))
            if target not in articles:
                issues.append(dict(source=source, href=href, issue='missing built page'))
                continue
            if url.fragment and unquote(url.fragment) not in pages[target].ids:
                issues.append(dict(source=source, href=href, issue='missing fragment'))
            if placement in {'page content', 'related articles'} and source != target:
                counts[target] += 1
                if source != '/blog' and not source.startswith('/blog/'):
                    incoming[target].add(source)
        for target, occurrences in counts.items():
            if occurrences > 1:
                issues.append(dict(source=source, target=target, occurrences=occurrences,
                                   issue='repeated content link'))

    return dict(pages=len(pages), articles=[
        dict(path=article, referring_pages=sorted(incoming[article]),
             return_destinations=sorted(outgoing[article]))
        for article in sorted(articles)
    ], links=links, issues=issues)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('dist', nargs='?', type=Path, default=Path('.vitepress/dist'))
    args = parser.parse_args()
    if not (args.dist / 'blog' / 'index.html').is_file():
        parser.error(f'No built blog index found in {args.dist}')
    print(json.dumps(audit(args.dist), indent=2, ensure_ascii=False))


if __name__ == '__main__':
    main()
