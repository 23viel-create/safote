import { execFileSync } from 'node:child_process'

/**
 * The short commit hash of the build, with `+` when files were changed since. Hosts that build
 * without the repository's history give the commit in a variable.
 */
export function buildVersion(): string {
  try {
    return execFileSync(
      'git',
      ['describe', '--always', '--abbrev=7', '--dirty=+', '--exclude', '*'],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] },
    ).trim()
  } catch {
    const { GITHUB_SHA, VERCEL_GIT_COMMIT_SHA, CF_PAGES_COMMIT_SHA, COMMIT_REF } = process.env
    const commit = GITHUB_SHA ?? VERCEL_GIT_COMMIT_SHA ?? CF_PAGES_COMMIT_SHA ?? COMMIT_REF
    return commit?.slice(0, 7) || 'dev'
  }
}
