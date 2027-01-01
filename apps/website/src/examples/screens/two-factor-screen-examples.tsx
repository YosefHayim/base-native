import copy from '@/copy/two-factor-screen.json'
import { ScreenState, ScreenStates } from '@/docs/component-page/screen-states'
import {
  TwoFactorExample,
  twoFactorServer,
} from '@/docs/example-apps/two-factor-example'
import type { ScreenStep } from '@/docs/stages/played-screen'

const { states } = copy

const chooseApp: ScreenStep = {
  press:
    'Authenticator app, A new code every 30 seconds, even without a connection.',
}
const chooseText: ScreenStep = {
  press: 'Text message, Easy, but a phone number can be taken over.',
}
const chooseOther: ScreenStep = { press: 'On another device' }
// The copy button comes with the key, and only then the way on is open.
const waitForKey: ScreenStep = { leave: 'Copy' }
const goToCode: ScreenStep[] = [
  chooseApp,
  waitForKey,
  { press: "I've added it" },
]
const openWrongTwice: ScreenStep[] = [
  ...goToCode,
  { typeInto: 'Code', words: '111111' },
  { typeInto: 'Code', words: '222222' },
]
const typeRight: ScreenStep = { typeInto: 'Code', words: copy.rightCode }

const openOther: ScreenStep[] = [chooseApp, chooseOther]
const openText: ScreenStep[] = [chooseText, { press: 'Send me a code' }]
const openCodes: ScreenStep[] = [...goToCode, typeRight, { press: 'Continue' }]
const openDone: ScreenStep[] = [...openCodes, { press: 'I wrote them down' }]

export function TwoFactorScreenExamples() {
  return (
    <ScreenStates>
      <ScreenState line={states.waysLine} name={states.ways}>
        <TwoFactorExample />
      </ScreenState>
      <ScreenState
        line={states.thisPhoneLine}
        name={states.thisPhone}
        steps={[chooseApp]}
      >
        <TwoFactorExample />
      </ScreenState>
      <ScreenState
        line={states.otherDeviceLine}
        name={states.otherDevice}
        steps={openOther}
      >
        <TwoFactorExample />
      </ScreenState>
      <ScreenState
        line={states.wrongLine}
        name={states.wrong}
        steps={openWrongTwice}
      >
        <TwoFactorExample onCheckCode={twoFactorServer.refusesAtOnce} />
      </ScreenState>
      <ScreenState line={states.textLine} name={states.text} steps={openText}>
        <TwoFactorExample />
      </ScreenState>
      <ScreenState
        line={states.codesLine}
        name={states.codes}
        steps={openCodes}
      >
        <TwoFactorExample />
      </ScreenState>
      <ScreenState line={states.doneLine} name={states.done} steps={openDone}>
        <TwoFactorExample />
      </ScreenState>
      <ScreenState
        line={states.loadingLine}
        name={states.loading}
        steps={openOther}
      >
        <TwoFactorExample onMakeKey={twoFactorServer.neverMakesKey} />
      </ScreenState>
      <ScreenState
        line={states.failedLine}
        name={states.failed}
        steps={[chooseApp]}
      >
        <TwoFactorExample onMakeKey={twoFactorServer.losesConnection} />
      </ScreenState>
      <ScreenState line={states.offlineLine} name={states.offline}>
        <TwoFactorExample status="offline" />
      </ScreenState>
    </ScreenStates>
  )
}
