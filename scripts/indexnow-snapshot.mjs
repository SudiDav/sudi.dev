// The site's own content reader resolves content/ relative to the working directory.
// Export only public slugs and the presence of a complete translation.
import { getPublishedPosts } from '../lib/content.ts'

const [english, french] = await Promise.all([getPublishedPosts('en'), getPublishedPosts('fr')])
const translated = new Set(french.map(post => post.slug))
console.log(JSON.stringify(english.map(({ slug }) => ({ slug, translated: translated.has(slug) }))))
