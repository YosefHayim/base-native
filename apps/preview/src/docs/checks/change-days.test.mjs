import { expect, test } from 'vitest'

import { readChangeDays } from '../../../build-steps/change-days.mjs'

const history = `commit 2026-12-30

R097\tkit/button.tsx\tkit/buttons/button.tsx
R100\tkit/card.tsx\tkit/layout/card.tsx
M\tkit/layout/tabs.tsx
commit 2026-12-20

M\tkit/button.tsx
commit 2026-12-10

M\tkit/button.tsx
R080\tkit/box.tsx\tkit/card.tsx
commit 2026-12-01

A\tkit/box.tsx
A\tkit/button.tsx
`

test('a search engine hears the day a page last changed, not the day its files moved', function keepsTheDay() {
  const changeDays = readChangeDays(history)

  expect(changeDays.get('kit/buttons/button.tsx')).toBe('2026-12-20')
  expect(changeDays.get('kit/layout/card.tsx')).toBe('2026-12-01')
  expect(changeDays.get('kit/layout/tabs.tsx')).toBe('2026-12-30')
})
