import Link from 'next/link'
import { GithubIcon, TwitterIcon, LinkedinIcon, InstagramIcon } from './brand-icons'
import { getSettings, socialUrl } from '@/lib/site'
import { OutboundLink, isExternal } from './outbound-link'

import { localePath, type SiteLocale } from '@/lib/locale'

/**
 * Design: "Footer" — ROW, padding [32,48], space-between, 1px top border.
 * Copyright is Geist Mono 12 in $text-tertiary; the right group is a ROW gap 24
 * with Inter 13 links and 16px icons in $text-tertiary.
 */
export async function SiteFooter({ locale = 'en' }: { locale?: SiteLocale } = {}) {
  const french = locale === 'fr'
  const links = [
    { href: localePath(locale, '/rss.xml'), label: 'RSS' },
    { href: localePath(locale, '/privacy'), label: french ? 'Confidentialité' : 'Privacy' },
  ]
  const settings = await getSettings()
  // Instagram is not in the design's footer row; it renders only when set.
  const socials = (
    [
      { kind: 'github' as const, label: 'GitHub', Icon: GithubIcon },
      { kind: 'twitter' as const, label: 'X', Icon: TwitterIcon },
      { kind: 'linkedin' as const, label: 'LinkedIn', Icon: LinkedinIcon },
      { kind: 'instagram' as const, label: 'Instagram', Icon: InstagramIcon },
    ] as const
  ).filter(({ kind }) => Boolean(settings.social[kind]))

  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:gap-0 md:px-6 lg:px-12">
        <p className="font-mono text-xs text-text-tertiary">
          © 2026 sudi.dev — {french ? 'Du café et de la curiosité' : 'Built with caffeine & curiosity'}
        </p>
        <div className="flex max-w-full flex-wrap items-center justify-center gap-x-6 gap-y-4">
          {[...links, { href: socialUrl('github', settings.social.github), label: french ? 'Code source' : 'Source' }].map(
            (link) => {
              const Component = isExternal(link.href) ? OutboundLink : Link
              return (
                <Component
                  key={link.label}
                  href={link.href}
                  className="text-[13px] text-text-secondary transition-colors hover:text-text-primary"
                >
                  {link.label}
                </Component>
              )
            },
          )}
          <div className="flex items-center gap-4">
            {socials.map(({ kind, label, Icon }) => (
              <OutboundLink
                key={label}
                href={socialUrl(kind, settings.social[kind] ?? '')}
                aria-label={label}
                className="text-text-tertiary transition-colors hover:text-text-primary"
              >
                <Icon size={16} />
              </OutboundLink>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
