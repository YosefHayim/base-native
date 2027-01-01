import { describe, expect, test } from 'vitest'

import { siteUrl } from '@/docs/shell/docs-urls'

import { chooseProjectKey } from './project-key'
import { PROJECT_KEY } from './settings'

describe('where visits are counted', () => {
  test('the real key counts on the real website', () => {
    expect(chooseProjectKey(PROJECT_KEY, siteUrl)).toBe(PROJECT_KEY)
  })

  test('the real key counts nothing on a computer that builds the website', () => {
    expect(chooseProjectKey(PROJECT_KEY, 'http://localhost:8081')).toBe('')
    expect(chooseProjectKey(PROJECT_KEY, 'http://127.0.0.1:4173')).toBe('')
  })

  test('a test can bring a key of its own', () => {
    expect(chooseProjectKey('phc_made_up', 'http://127.0.0.1:4173')).toBe(
      'phc_made_up',
    )
  })
})
