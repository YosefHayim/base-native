import { execFileSync } from 'node:child_process'
import {
  chmodSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { delimiter, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { afterEach, describe, expect, test } from 'vitest'

const workflowFile = fileURLToPath(
  new URL('../../../../.github/workflows/node-lts.yml', import.meta.url),
)
// Inside the project, so nothing is written to a folder of the whole computer.
const playFolder = fileURLToPath(
  new URL('../../node_modules/.node-lts-play', import.meta.url),
)

const STEP_INDENT = '          '
const BRANCH = 'bot/node-lts'

// The shell script of one step, as GitHub would run it.
function readStepScript(stepName) {
  const workflow = readFileSync(workflowFile, 'utf8')
  const [, fromStep] = workflow.split(`- name: ${stepName}\n`)
  const [, fromScript] = fromStep.split('run: |\n')
  const [script] = fromScript.split('\n      - name:')

  return script
    .split('\n')
    .map(function removeIndent(line) {
      return line.slice(STEP_INDENT.length)
    })
    .join('\n')
}

function runGit(folder, ...words) {
  const identity = ['-c', 'user.name=t', '-c', 'user.email=t@example.com']
  const options = { cwd: folder, encoding: 'utf8', stdio: 'pipe' }

  return execFileSync('git', [...identity, ...words], options).trim()
}

function commitNodeVersion(folder, version) {
  const manifest = JSON.stringify({ engines: { node: version } })

  writeFileSync(join(folder, 'package.json'), `${manifest}\n`)
  runGit(folder, 'add', 'package.json')
  runGit(folder, 'commit', '-m', version)
}

// A repository on GitHub, and the fresh checkout that a weekly run gets.
function setUpRepository({ isBranchLeft }) {
  const remote = join(playFolder, 'remote.git')
  const earlier = join(playFolder, 'earlier')
  const checkout = join(playFolder, 'checkout')

  mkdirSync(playFolder, { recursive: true })
  runGit(playFolder, 'init', '--bare', '--initial-branch=main', remote)
  runGit(playFolder, 'clone', remote, earlier)
  commitNodeVersion(earlier, '24.x')
  runGit(earlier, 'push', 'origin', 'HEAD:main')

  if (isBranchLeft) {
    runGit(earlier, 'checkout', '-b', BRANCH)
    commitNodeVersion(earlier, '25.x')
    runGit(earlier, 'push', 'origin', BRANCH)
  }

  // A path alone would copy every branch, so ask for it the way GitHub does.
  const remoteAddress = `file://${remote}`
  runGit(playFolder, 'clone', '--single-branch', remoteAddress, checkout)

  return { remote, checkout }
}

function runUpdate(checkout) {
  const programs = join(playFolder, 'programs')
  const stubbedGitHub = join(programs, 'gh')

  mkdirSync(programs)
  writeFileSync(stubbedGitHub, '#!/bin/sh\nexit 0\n')
  chmodSync(stubbedGitHub, 0o755)

  const script = readStepScript('Open or update Node LTS PR')

  execFileSync('bash', ['-eo', 'pipefail', '-c', script], {
    cwd: checkout,
    stdio: 'pipe',
    env: {
      ...process.env,
      PATH: `${programs}${delimiter}${process.env.PATH}`,
      BRANCH,
      BASE_BRANCH: 'main',
      CURRENT_MAJOR: '24',
      TARGET_MAJOR: '26',
    },
  })
}

function readProposedVersion(remote) {
  const manifest = runGit(remote, 'show', `${BRANCH}:package.json`)

  return JSON.parse(manifest).engines.node
}

function removePlayFolder() {
  rmSync(playFolder, { recursive: true, force: true })
}

describe('weekly Node version check', function describeNodeCheck() {
  afterEach(removePlayFolder)

  test('proposes the new version when an earlier run left its branch behind', function replacesTheOldBranch() {
    const { remote, checkout } = setUpRepository({ isBranchLeft: true })

    runUpdate(checkout)

    expect(readProposedVersion(remote)).toBe('26.x')
  })

  test('proposes the new version the first time', function makesTheBranch() {
    const { remote, checkout } = setUpRepository({ isBranchLeft: false })

    runUpdate(checkout)

    expect(readProposedVersion(remote)).toBe('26.x')
  })
})
