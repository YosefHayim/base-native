import { HelpScreen } from 'touchmade/help-screen'
import { ScreenRow, ScreenRowGroup } from 'touchmade/screen-row'
import copy from '@/copy/help-screen.json'
import { exampleApp } from '@/docs/example-apps/example-app'
import { createPlayground } from '@/docs/playground-section/playground'
import en from '@/en.json'
import { settingsKitParts } from '@/walks/settings-kit-parts'

const opensScreen = {
  type: 'handler',
  handler: exampleApp.opensAnotherScreen,
} as const

export const helpScreenPlayground = createPlayground({
  control: HelpScreen,
  apiRows: copy.api,
  otherKitParts: [...settingsKitParts, ScreenRow, ScreenRowGroup],
  importsByPath: { 'touchmade/help-screen': { HelpScreen } },
  isScreen: true,
  start: (
    <HelpScreen
      questions={[
        {
          id: 'cancel-class',
          topic: 'Classes',
          question: 'How do I cancel a class?',
          answer:
            'Open the class under Bookings and press Cancel. Up to 24 hours before the start you get all your money back.',
          otherWords: ['refund'],
        },
        {
          id: 'late',
          topic: 'Classes',
          question: "What if I'm running late?",
          answer:
            'Come anyway. After 15 minutes we cancel your place and give it to someone who is waiting.',
        },
        {
          id: 'ready',
          topic: 'Your pots',
          question: 'When is my pot ready?',
          answer: 'Three weeks after your class. We send you a message.',
        },
      ]}
      onContact={exampleApp.opensAnotherScreen}
    />
  ),
  kinds: {
    words: {
      type: 'examples',
      examples: {
        [en.wordsEnglish]: undefined,
        [en.wordsGerman]: copy.german,
      },
    },
    onContact: opensScreen,
    onBack: opensScreen,
  },
  dataTypes: { questions: 'HelpQuestion[]' },
})
