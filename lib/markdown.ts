import { unified } from 'unified'
import remarkParse from 'remark-parse'
import remarkRehype from 'remark-rehype'
import { toJsxRuntime, type Components } from 'hast-util-to-jsx-runtime'
import { Fragment, jsx, jsxs } from 'react/jsx-runtime'

type MarkdownTree = ReturnType<typeof parseMarkdown>
type MarkdownNode = MarkdownTree['children'][number]

export type ArticleHeading = {
  /** Anchor on the page, unique within the article. */
  id: string
  text: string
}

const processor = unified().use(remarkParse).use(remarkRehype)

export function parseMarkdown(source: string) {
  return processor.runSync(processor.parse(source))
}

function textOf(node: MarkdownNode): string {
  if (node.type === 'text') return node.value
  return 'children' in node ? node.children.map((child) => textOf(child as MarkdownNode)).join('') : ''
}

function anchorFrom(text: string): string {
  const plain = text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
  return plain.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section'
}

function addHeadingAnchors(tree: MarkdownTree): (ArticleHeading & { tagName: string })[] {
  const uses = new Map<string, number>()
  return tree.children.flatMap((node) => {
    if (node.type !== 'element' || !['h2', 'h3'].includes(node.tagName)) return []
    const text = textOf(node)
    const anchor = anchorFrom(text)
    const use = (uses.get(anchor) ?? 0) + 1
    uses.set(anchor, use)
    const id = use === 1 ? anchor : `${anchor}-${use}`
    node.properties.id = id
    return [{ id, text, tagName: node.tagName }]
  })
}

export function articleHeadings(source: string): ArticleHeading[] {
  const headings = addHeadingAnchors(parseMarkdown(source))
  const main = headings.filter(({ tagName }) => tagName === 'h2')
  return (main.length ? main : headings).map(({ id, text }) => ({ id, text }))
}

/** Plain Markdown becomes React elements, without eval or generated functions. */
export function Markdown({ source, components }: { source: string; components: Partial<Components> }) {
  const tree = parseMarkdown(source)
  addHeadingAnchors(tree)
  return toJsxRuntime(tree, { Fragment, jsx, jsxs, components })
}
