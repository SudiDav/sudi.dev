import { describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS, getBookingUrl, mergeSiteSettings } from './site'

describe('mergeSiteSettings', () => {
  it('provides a default writing profile when it is missing', () => {
    const settings = mergeSiteSettings({ displayName: 'Sudi' })

    expect(settings.writingProfile).toEqual(DEFAULT_SETTINGS.writingProfile)
  })

  it('preserves untouched writing profile defaults when partially configured', () => {
    const settings = mergeSiteSettings({ writingProfile: { interests: 'Public services' } })

    expect(settings.writingProfile).toEqual({
      interests: 'Public services',
      styleGuidance: DEFAULT_SETTINGS.writingProfile.styleGuidance,
    })
  })

  it('continues to merge nested social and SEO defaults', () => {
    const settings = mergeSiteSettings({
      social: { github: 'github.com/custom' },
      seo: { title: 'Custom title' },
    })

    expect(settings.social).toEqual({ ...DEFAULT_SETTINGS.social, github: 'github.com/custom' })
    expect(settings.seo).toEqual({ ...DEFAULT_SETTINGS.seo, title: 'Custom title' })
  })
})

describe('public Cal.com event links', () => {
  it('selects the event for the current language and otherwise uses email', () => {
    const settings = mergeSiteSettings({ bookingUrls: { en: 'https://cal.com/example/project-call' } })
    expect(getBookingUrl(settings, 'en')).toBe('https://cal.com/example/project-call')
    expect(getBookingUrl(settings, 'fr')).toBeUndefined()
  })

  it.each([
    'https://cal.com/example',
    'http://cal.com/example/30min',
    'https://cal.com.example.com/example/30min',
    'https://user@cal.com/example/30min',
    'javascript:void(0)',
    'invalid',
  ])('uses email for a missing or invalid event URL %s', (url) => {
    expect(getBookingUrl(mergeSiteSettings({ bookingUrls: { fr: url } }), 'fr')).toBeUndefined()
  })
})

describe('public Tymeslot meeting links', () => {
  it('selects the meeting for the current language and otherwise uses email', () => {
    const settings = mergeSiteSettings({ bookingUrls: { en: 'https://tymeslot.app/example/project-call' } })

    expect(getBookingUrl(settings, 'en')).toBe('https://tymeslot.app/example/project-call?locale=en')
    expect(getBookingUrl(settings, 'fr')).toBeUndefined()
  })

  it('normalizes the locale and removes other query parameters and hashes', () => {
    const settings = mergeSiteSettings({
      bookingUrls: { fr: 'https://tymeslot.app/example/project-call?locale=en&utm_source=homepage#booking' },
    })

    expect(getBookingUrl(settings, 'fr')).toBe('https://tymeslot.app/example/project-call?locale=fr')
  })

  it.each([
    'http://tymeslot.app/example/project-call',
    'https://tymeslot.app.example.com/example/project-call',
    'https://user@tymeslot.app/example/project-call',
    'https://tymeslot.app:443/example/project-call',
    'https://tymeslot.app/example',
    'https://tymeslot.app/example/project-call/extra',
    'invalid',
  ])('uses email for an invalid meeting URL %s', (url) => {
    expect(getBookingUrl(mergeSiteSettings({ bookingUrls: { fr: url } }), 'fr')).toBeUndefined()
  })
})
