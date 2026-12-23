import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import matter from 'gray-matter'
import { afterEach, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))
vi.mock('@/auth', () => ({ isAdmin: async () => true }))

import { getLatestProjectSnapshot } from '@/lib/publish'
import { editProject } from './actions'

let directory = ''

afterEach(async () => {
  vi.restoreAllMocks()
  vi.unstubAllEnvs()
  await rm(directory, { recursive: true, force: true })
})

it('Editing a project in the admin keeps its tension and balance', async () => {
  directory = await mkdtemp(join(tmpdir(), 'edit-project-test-'))
  const path = join(directory, 'content', 'projects', 'sample.mdx')
  await mkdir(join(directory, 'content', 'projects'), { recursive: true })
  await writeFile(path, '---\ntitle: Sample\nyear: "2026"\ndescription: Before\ntension: What was hard\nbalance: What settled it\n---\n\nStory.\n')
  vi.spyOn(process, 'cwd').mockReturnValue(directory)
  vi.stubEnv('GITHUB_TOKEN', '')
  const snapshot = await getLatestProjectSnapshot('sample')

  const result = await editProject('sample', {
    name: 'Sample', description: 'After', year: '2026', tech: [], category: 'Platforms', cover: '', body: 'Story.',
  }, snapshot!.version)

  expect(result).toMatchObject({ ok: true })
  expect(matter(await readFile(path, 'utf8')).data).toMatchObject({
    description: 'After', tension: 'What was hard', balance: 'What settled it',
  })
})
