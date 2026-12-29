import { LegalScreen } from 'touchmade/legal-screen'
import { type PaywallPlan, PaywallScreen } from 'touchmade/paywall-screen'
import { SuccessScreen } from 'touchmade/success-screen'
import copy from '@/copy/paywall-screen.json'
import { exampleApp, listAnswers } from '@/docs/example-apps/example-app'
import { createPlayground } from '@/docs/playground-section/playground'
import en from '@/en.json'
import { settingsKitParts } from '@/walks/settings-kit-parts'

const refusePayment = exampleApp.saysNo({ message: copy.cardRefused })
const findNothing = exampleApp.saysNo({ message: copy.nothingToRestore })

const plans: PaywallPlan[] = [
  {
    ...copy.plans.year,
    id: 'year',
    period: 'year',
    trialDays: 7,
    reminderDaysBefore: 2,
  },
  { ...copy.plans.month, id: 'month', period: 'month' },
]

export const paywallScreenPlayground = createPlayground({
  control: PaywallScreen,
  apiRows: copy.api,
  otherKitParts: [...settingsKitParts, LegalScreen, SuccessScreen],
  importsByPath: { 'touchmade/paywall-screen': { PaywallScreen } },
  isScreen: true,
  start: (
    <PaywallScreen
      benefits={copy.benefits}
      line={copy.offerLine}
      locale="en-GB"
      plans={plans}
      title={copy.offer}
      onClose={exampleApp.opensAnotherScreen}
      onPrivacy={exampleApp.opensAnotherScreen}
      onRestore={findNothing}
      onSubscribe={refusePayment}
      onTerms={exampleApp.opensAnotherScreen}
    />
  ),
  dataTypes: { plans: 'PaywallPlan[]' },
  kinds: {
    onSubscribe: { type: 'examples', examples: listAnswers(refusePayment) },
    onRestore: { type: 'examples', examples: listAnswers(findNothing) },
    words: {
      type: 'examples',
      examples: {
        [en.wordsEnglish]: undefined,
        [en.wordsGerman]: copy.german.words,
      },
    },
    // Half a language code, such as "e", is an error in Intl.
    locale: {
      type: 'examples',
      examples: { [en.wordsEnglish]: 'en-GB', [en.wordsGerman]: 'de' },
    },
    onClose: { type: 'handler', handler: exampleApp.opensAnotherScreen },
  },
})
