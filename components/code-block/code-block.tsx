import { CopyCode } from './copy-code'
import { highlight, type CodeToken } from '@/lib/highlight'
import type { SiteLocale } from '@/lib/locale'
import './code-block.css'

function CodeLine({ tokens }: { tokens: CodeToken[] }) {
  return tokens.map((token, index) => (
    <span key={index} style={token.color ? { color: token.color } : undefined}>{token.content}</span>
  ))
}

export function CodeBlock({ source, language, locale }: { source: string; language: string; locale: SiteLocale }) {
  return (
    <figure className="code-block">
      <figcaption>
        <span>{language || 'code'}</span>
        <CopyCode source={source} locale={locale} />
      </figcaption>
      <pre tabIndex={0}>
        <code>
          {highlight(source, language).map((tokens, index) => (
            <span key={index} className="code-block-line"><CodeLine tokens={tokens} />{'\n'}</span>
          ))}
        </code>
      </pre>
    </figure>
  )
}
