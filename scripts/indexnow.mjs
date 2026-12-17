import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { changedPublicUrls, notifyIndexNow } from '../lib/indexnow.ts'

const [before, after, mode] = process.argv.slice(2)
if (![before, after].every(sha => /^[a-f0-9]{40}$/.test(sha))) {
  throw new Error('Expected previous and current production commit SHAs.')
}

function postsAt(sha) {
  const cwd = mkdtempSync(join(tmpdir(), 'indexnow-'))
  try {
    // Only extract the content. Always execute the reviewed reader from this checkout.
    const input = execFileSync('git', ['archive', sha, 'content'], { maxBuffer: 16 * 1024 * 1024 })
    execFileSync('tar', ['-xf', '-'], { cwd, input })
    const snapshot = resolve('scripts/indexnow-snapshot.mjs')
    return JSON.parse(execFileSync(process.execPath, [snapshot], { cwd, encoding: 'utf8' }))
  } finally {
    rmSync(cwd, { recursive: true, force: true })
  }
}

const changed = execFileSync('git', ['diff', '--no-renames', '--name-only', before, after], { encoding: 'utf8' })
  .trim().split('\n').filter(Boolean)
const urls = changedPublicUrls(changed, postsAt(before), postsAt(after))
if (mode !== '--submit') {
  console.log(JSON.stringify(urls, null, 2))
} else if (urls.length) {
  const key = readFileSync('public/indexnow.txt', 'utf8').trim()
  await notifyIndexNow(urls, key)
  console.log(`IndexNow received ${urls.length} changed public URLs.`)
} else {
  console.log('No changed public URLs to submit.')
}
