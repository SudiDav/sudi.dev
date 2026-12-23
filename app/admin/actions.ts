'use server'

import { revalidatePath } from 'next/cache'
import { addToAudience, listAudienceContacts, notifyNewSubscriber, subscriptionOutcome } from '@/lib/email'
import { createPostBroadcast, listNewsletterBroadcasts, sendNewsletterBroadcast } from '@/lib/newsletter'
import { isAdmin } from '@/auth'
import { savePost,
  createPost,
  createProject,
  saveProject,
  saveSettings,
  slugify,
  PostSaveError,
  type PostSaveErrorCode,
  type PostDraft, type PublishResult, uploadImage } from '@/lib/publish'
import type { SiteSettings } from '@/lib/site'
import { reserveSubscription } from '@/lib/subscription-limits'

/**
 * Every action re-checks authorisation itself.
 *
 * Server actions are reachable as POST endpoints by anyone who knows the action
 * id — they are NOT protected by the proxy or by the layout that rendered the
 * form. The check has to live here.
 */
async function requireAdmin() {
  if (!(await isAdmin())) throw new Error('Not authorised')
}

export type ActionResult =
  | { ok: true; publish?: PublishResult; newsletter?: Awaited<ReturnType<typeof createPostBroadcast>>; warning?: string }
  | { ok: false; error: string; code?: PostSaveErrorCode }

function postActionFailure(error: unknown): ActionResult {
  return {
    ok: false,
    error: error instanceof Error ? error.message : 'Publish failed',
    ...(error instanceof PostSaveError ? { code: error.code } : {}),
  }
}

async function newsletterForPublish(publish: PublishResult) {
  if (!publish.sha || !publish.post || publish.status !== 'Published') return undefined
  if (publish.previousStatus === 'Published') return undefined
  return createPostBroadcast(publish.post, publish.sha)
}

export async function updatePost(slug: string, changes: PostDraft, expectedVersion?: string): Promise<ActionResult> {
  await requireAdmin()

  // Never let a slug escape the posts directory.
  if (!/^[a-z0-9-]+$/.test(slug)) return { ok: false, error: 'Invalid slug' }

  try {
    const publish = await savePost(slug, changes, `content: update ${slug}`, expectedVersion)
    const newsletter = await newsletterForPublish(publish)
    revalidatePath('/admin/posts')
    revalidatePath('/blog')
    revalidatePath(`/blog/${slug}`)
    return { ok: true, publish, newsletter }
  } catch (error) {
    return postActionFailure(error)
  }

}

/** Publish only the saved source version that was reviewed in the editor. */
export async function publishReviewedPost(slug: string, expectedVersion: string): Promise<ActionResult> {
  return updatePost(slug, { status: 'Published' }, expectedVersion)
}

export type NewPost = {
  title: string
  excerpt: string
  body: string
  category: string
  status: 'Published' | 'Draft' | 'Archived'
  cover: string
  featured?: boolean
}

/** Create a post from the editor's "new" route. Returns the slug it minted. */
export async function addPost(input: NewPost): Promise<ActionResult & { slug?: string }> {
  await requireAdmin()

  if (input.status !== 'Draft' && input.status !== 'Archived') {
    return {
      ok: false,
      code: 'post_review_required',
      error: 'Save the new post as a draft, then open it in the editor to review and publish it.',
    }
  }

  const title = input.title.trim()
  if (!title) return { ok: false, error: 'A title is required' }

  const slug = slugify(title)
  if (!slug) return { ok: false, error: 'The title must contain letters or numbers' }
  // `new` is the editor's own create route; a post with that slug would shadow it.
  if (slug === 'new') return { ok: false, error: 'That title is reserved — pick another' }

  const words = input.body.trim().split(/\s+/).filter(Boolean).length

  try {
    const publish = await createPost(
      slug,
      {
        title,
        excerpt: input.excerpt.trim(),
        date: new Date().toISOString().slice(0, 10),
        readingTime: `${Math.max(1, Math.round(words / 200))} min read`,
        category: input.category,
        cover: input.cover.trim() || '/images/sudi.jpeg',
        featured: input.featured === true,
        status: input.status,
        body: input.body,
      },
      `content: add post ${slug}`,
    )
    const newsletter = await newsletterForPublish(publish)
    revalidatePath('/admin/posts')
    revalidatePath('/blog')
    return { ok: true, slug, publish, newsletter }
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Could not create post' }
  }

}

export async function setPostStatus(
  slug: string,
  status: 'Published' | 'Draft' | 'Archived',
  expectedVersion?: string,
): Promise<ActionResult> {
  return updatePost(slug, { status }, expectedVersion)
}

export type NewProject = {
  name: string
  description: string
  year: string
  category: string
  tech: string[]
  cover: string
  logo?: string
  liveUrl?: string
  githubUrl?: string
  body?: string
}

export async function addProject(
  input: NewProject,
): Promise<ActionResult & { slug?: string }> {
  await requireAdmin()

  const name = input.name.trim()
  const description = input.description.trim()
  if (!name) return { ok: false, error: 'Project name is required' }
  if (!description) return { ok: false, error: 'Description is required' }

  const slug = slugify(name)
  if (!slug) return { ok: false, error: 'Project name must contain letters or numbers' }

  try {
    const publish = await createProject(
      slug,
      {
        title: name,
        year: input.year.trim() || String(new Date().getFullYear()),
        description,
        tech: input.tech.filter(Boolean),
        category: input.category,
        cover: input.cover.trim(),
        logo: input.logo?.trim() || undefined,
        links: { github: input.githubUrl?.trim(), live: input.liveUrl?.trim() },
        body: input.body?.trim() || description,
      },
      `content: add project ${slug}`,
    )
    revalidatePath('/admin/projects')
    revalidatePath('/work')
    revalidatePath('/')
    return { ok: true, slug, publish }
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Could not save project' }
  }

}

export async function editProject(
  slug: string,
  input: NewProject,
  expectedVersion: string,
): Promise<ActionResult> {
  await requireAdmin()
  if (!/^[a-z0-9-]+$/.test(slug)) return { ok: false, error: 'Invalid slug' }

  const name = input.name.trim()
  const description = input.description.trim()
  if (!name) return { ok: false, error: 'Project name is required' }
  if (!description) return { ok: false, error: 'Description is required' }

  try {
    const publish = await saveProject(
      slug,
      {
        title: name,
        year: input.year.trim(),
        description,
        tech: input.tech.filter(Boolean),
        category: input.category,
        cover: input.cover.trim(),
        ...(input.logo !== undefined && { logo: input.logo.trim() || undefined }),
        links: { github: input.githubUrl?.trim(), live: input.liveUrl?.trim() },
        body: input.body?.trim() || description,
      },
      `content: update project ${slug}`,
      expectedVersion,
    )
    revalidatePath('/admin/projects')
    revalidatePath('/work')
    revalidatePath(`/work/${slug}`)
    revalidatePath('/')
    return { ok: true, publish }
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Could not save project' }
  }

}

export async function updateSettings(settings: SiteSettings, expectedVersion: string): Promise<ActionResult> {
  await requireAdmin()

  if (!settings.displayName.trim()) return { ok: false, error: 'Display name is required' }
  if (!settings.seo.title.trim()) return { ok: false, error: 'Site title is required' }

  try {
    const publish = await saveSettings(settings, 'content: update site settings', expectedVersion)
    // Settings feed the layout metadata and the footer, so revalidate broadly.
    revalidatePath('/', 'layout')
    return { ok: true, publish }
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Could not save settings' }
  }

}

/** Admin: list the Resend newsletter broadcasts created by this site. */
export async function listNewsletters() {
  await requireAdmin()
  return listNewsletterBroadcasts()
}

/** Admin: list contacts in the configured Resend audience. */
export async function listSubscribers() {
  await requireAdmin()
  return listAudienceContacts()
}

/** Admin: send one reviewed Resend broadcast. */
export async function sendNewsletter(id: string) {
  await requireAdmin()
  const result = await sendNewsletterBroadcast(id)
  if (result.ok) revalidatePath('/admin/newsletters')
  return result
}

/**
 * Public: newsletter sign-up.
 *
 * The address goes to the Resend audience and a notification goes to
 * CONTACT_EMAIL. It is deliberately NOT written into the repository: the repo
 * is public so GitHub Discussions can back the comments, and subscriber
 * addresses have no business being published with the source.
 *
 * The audience write is the source of truth. A notification failure is a
 * warning, but a storage failure must be shown so the subscriber can retry.
 */
export async function subscribe(email: string): Promise<ActionResult> {
  if (typeof email !== 'string') return { ok: false, error: 'Please enter a valid email address' }
  const address = email.trim().toLowerCase()
  if (address.length > 254 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(address)) {
    return { ok: false, error: 'Please enter a valid email address' }
  }
  if (!reserveSubscription(address)) {
    return { ok: false, error: 'Too many signup attempts. Please try again later.' }
  }

  const stored = await addToAudience(address)
  if (!stored.sent) {
    console.warn(`[newsletter] subscription not saved: ${stored.reason}`)
    return subscriptionOutcome(stored, { sent: false })
  }

  const notified = await notifyNewSubscriber(address)
  if (!notified.sent) console.warn(`[newsletter] no notification sent: ${notified.reason}`)

  return subscriptionOutcome(stored, notified)
}

/**
 * Admin: upload a cover image.
 *
 * Takes FormData rather than a File argument because that is what a file input
 * gives a server action without any client-side encoding.
 */
export async function uploadCoverImage(
  form: FormData,
): Promise<{ ok: true; path: string } | { ok: false; error: string }> {
  await requireAdmin()

  const file = form.get('file')
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, error: 'No file was received' }
  }

  try {
    return { ok: true, path: await uploadImage(file) }
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'Upload failed' }
  }
}
