import { expect, test } from 'vitest'

import firstScreen from '@/copy/first-screen.json'
import gettingStarted from '@/copy/getting-started.json'
import yourCode from '@/copy/your-code.json'
import componentFacts from '@/docs/catalogue/component-facts.json'

test.each([
  { guide: 'getting started', command: gettingStarted.addCommand },
  { guide: 'the first sign up', command: firstScreen.bring.commands },
  {
    guide: 'updates',
    command: yourCode.update.command.replace('touchmade@latest', 'touchmade'),
  },
])('every command of $guide adds a component that exists', ({ command }) => {
  const addCommands = command.split('\n').filter(function addsComponent(line) {
    return line.startsWith('npx touchmade add')
  })

  expect(addCommands).not.toHaveLength(0)

  for (const addCommand of addCommands) {
    expect(componentFacts.byInstallCommand).toHaveProperty([addCommand])
  }
})
