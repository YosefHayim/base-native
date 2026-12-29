import { TwoFactorScreen } from 'touchmade/two-factor-screen'

import copy from '@/copy/two-factor-screen.json'
import { exampleApp, listAnswers } from '@/docs/example-apps/example-app'
import { twoFactorServer } from '@/docs/example-apps/two-factor-example'
import {
  createPlayground,
  runsLine,
} from '@/docs/playground-section/playground'
import en from '@/en.json'
import { accountKitParts } from '@/walks/account-kit-parts'

const refusePasskey = exampleApp.saysNo({ message: copy.passkeyStopped })
const refuseKey = exampleApp.saysNo({ message: copy.serverBusy })
const refuseText = exampleApp.saysNo({ message: copy.tooManyTries })
const refuseCode = exampleApp.saysNo({ message: copy.wrongCode })

const opensScreen = {
  type: 'handler',
  handler: exampleApp.opensAnotherScreen,
} as const

// The code under the phone has no server, so it says what yours gives back.
runsLine(twoFactorServer.makesKey, {
  handlerName: 'makeKey',
  line: `return Promise.resolve({ address: '${copy.address}', key: '${copy.key}' })`,
  uses: TwoFactorScreen,
})

runsLine(twoFactorServer.checksCode, {
  handlerName: 'checkCode',
  line: "return Promise.resolve({ recoveryCodes: ['demo-0001', 'demo-0002'] })",
  uses: TwoFactorScreen,
})

runsLine(twoFactorServer.makesPasskey, {
  handlerName: 'makePasskey',
  line: "return Promise.resolve({ recoveryCodes: ['demo-0001', 'demo-0002'] })",
  uses: TwoFactorScreen,
})

runsLine(refuseKey, {
  handlerName: 'makeKey',
  line: `return Promise.resolve({ message: "${copy.serverBusy}" })`,
  uses: TwoFactorScreen,
})

runsLine(refuseCode, {
  handlerName: 'checkCode',
  line: `return Promise.resolve({ message: "${copy.wrongCode}" })`,
  uses: TwoFactorScreen,
})

runsLine(refusePasskey, {
  handlerName: 'makePasskey',
  line: `return Promise.resolve({ message: '${copy.passkeyStopped}' })`,
  uses: TwoFactorScreen,
})

export const twoFactorScreenPlayground = createPlayground({
  control: TwoFactorScreen,
  apiRows: copy.api,
  otherKitParts: accountKitParts,
  importsByPath: { 'touchmade/two-factor-screen': { TwoFactorScreen } },
  isScreen: true,
  start: (
    <TwoFactorScreen
      account={copy.account}
      autoFocus={false}
      onCheckCode={twoFactorServer.checksCode}
      onDone={exampleApp.opensAnotherScreen}
      onMakeKey={twoFactorServer.makesKey}
      onSendText={exampleApp.saysYes}
    />
  ),
  leavesOut: ['codeLength'],
  kinds: {
    words: {
      type: 'examples',
      examples: {
        [en.wordsEnglish]: undefined,
        [en.wordsGerman]: copy.german,
      },
    },
    onCheckCode: {
      type: 'examples',
      examples: {
        [en.answerWorks]: twoFactorServer.checksCode,
        [en.answerWrong]: refuseCode,
      },
    },
    onMakeKey: {
      type: 'examples',
      examples: {
        [en.answerWorks]: twoFactorServer.makesKey,
        [en.answerWrong]: refuseKey,
      },
    },
    onPasskey: {
      type: 'examples',
      examples: {
        [en.answerWorks]: twoFactorServer.makesPasskey,
        [en.answerWrong]: refusePasskey,
      },
    },
    onSendText: { type: 'examples', examples: listAnswers(refuseText) },
    onSaveCodes: { type: 'examples', examples: listAnswers(refuseText) },
    onBack: opensScreen,
    onCopy: opensScreen,
    onOpenApp: opensScreen,
  },
})
