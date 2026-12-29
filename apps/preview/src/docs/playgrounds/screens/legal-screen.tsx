import { HelpScreen } from 'touchmade/help-screen'
import { LegalScreen } from 'touchmade/legal-screen'
import copy from '@/copy/legal-screen.json'
import { exampleApp, listAnswers } from '@/docs/example-apps/example-app'
import { createPlayground } from '@/docs/playground-section/playground'
import en from '@/en.json'
import { settingsKitParts } from '@/walks/settings-kit-parts'

const refuseAnswer = exampleApp.saysNo({ message: copy.problem })

const opensScreen = {
  type: 'handler',
  handler: exampleApp.opensAnotherScreen,
} as const

export const legalScreenPlayground = createPlayground({
  control: LegalScreen,
  apiRows: copy.api,
  otherKitParts: [...settingsKitParts, HelpScreen],
  importsByPath: { 'touchmade/legal-screen': { LegalScreen } },
  isScreen: true,
  start: (
    <LegalScreen
      sections={[
        {
          id: 'example',
          title: 'Before you publish this',
          short: 'This is example text. A lawyer has to replace it.',
          paragraphs: ['These terms belong to a studio that does not exist.'],
        },
        {
          id: 'account',
          title: 'Your account',
          short: 'One account per person, and you need to be 16 or older.',
          paragraphs: [
            'The name and email on it must be yours, because we use them when a class changes.',
          ],
        },
        {
          id: 'payment',
          title: 'Paying',
          short: 'Your membership renews every month until you stop it.',
          paragraphs: [
            'You can stop at any time in Settings. You keep what you paid for until the end of that month.',
          ],
          changed: true,
        },
      ]}
      title="Terms of use"
      updatedOn="3 December 2026"
      onAccept={exampleApp.saysYes}
    />
  ),
  // It is read once, when the screen opens.
  leavesOut: ['firstSectionId'],
  kinds: {
    onAccept: { type: 'examples', examples: listAnswers(refuseAnswer) },
    words: {
      type: 'examples',
      examples: {
        [en.wordsEnglish]: undefined,
        [en.wordsGerman]: copy.german,
      },
    },
    onAsk: opensScreen,
    onBack: opensScreen,
  },
  dataTypes: { sections: 'LegalSection[]' },
})
