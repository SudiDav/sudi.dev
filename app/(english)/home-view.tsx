import { SiteHeader } from '@/components/site-header'
import { SiteFooter } from '@/components/site-footer'
import { getPublishedPosts, getProjects } from '@/lib/content'
import { getLocalizedSiteSettings } from '@/lib/site'
import type { SiteLocale } from '@/lib/locale'
import { LatestArticles, ProfileCard, SelectedWork } from './home-ground'
import { Journey } from './home-journey/journey'
import { OpeningScene } from './home-journey/opening-scene'
import { OrbitScene } from './home-journey/orbit-scene'
import { ReturningMenu } from './home-journey/returning-menu'
import './ink-page.css'
import './sky-page.css'

export async function HomeView({ locale }: { locale: SiteLocale }) {
  const [posts, projects, settings] = await Promise.all([
    getPublishedPosts(locale),
    getProjects(locale),
    getLocalizedSiteSettings(locale),
  ])
  const latestPosts = posts.slice(0, 4).map((post) => ({ ...post, ...post.home }))

  return (
    <div className="home-page ink-page sky-page flex min-h-screen flex-col bg-bg-primary">
      <ReturningMenu>
        <SiteHeader locale={locale} />
      </ReturningMenu>
      <main className="flex-1">
        <Journey locale={locale}>
          <OpeningScene locale={locale} settings={settings} projects={projects} />
          <div className="journey-ground journey-ground--between">
            <SelectedWork projects={projects.slice(0, 3)} locale={locale} />
          </div>
          <OrbitScene locale={locale} name={settings.displayName} />
          <div className="journey-ground">
            <div id="portfolio" className="sky-shell home-duo">
              <ProfileCard settings={settings} locale={locale} />
              <LatestArticles posts={latestPosts} locale={locale} />
            </div>
          </div>
        </Journey>
      </main>
      <SiteFooter locale={locale} />
    </div>
  )
}
