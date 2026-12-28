import { expect, test } from 'vitest'

import firstScreen from '@/copy/first-screen.json'
import gettingStarted from '@/copy/getting-started.json'
import yourCode from '@/copy/your-code.json'
import componentFacts from '@/docs/component-facts.json'

const everyFact = Object.values(componentFacts.byInstallCommand)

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

test('getting started counts the components as they are today', () => {
  const aloneFacts = everyFact.filter(function needsNothingElse(facts) {
    return facts.needsSvg == false
  })

  expect(gettingStarted.needsLine).toContain(
    `${aloneFacts.length} of the ${everyFact.length} components`,
  )
})
