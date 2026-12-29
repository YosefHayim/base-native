import { LegalScreen } from 'touchmade/legal-screen'

import copy from '@/copy/legal-screen.json'
import { ScreenState, ScreenStates } from '@/docs/component-page/screen-states'
import { exampleApp } from '@/docs/example-apps/example-app'
import type { ScreenStep } from '@/docs/stages/played-screen'

const openContents: ScreenStep[] = [{ press: 'Contents' }]
const agree: ScreenStep[] = [{ press: 'I agree' }]

export function LegalScreenExamples() {
  return (
    <ScreenStates>
      <ScreenState line={copy.states.shortLine} name={copy.states.short}>
        <LegalScreen
          {...copy.privacy}
          defaultVersion="short"
          onBack={exampleApp.opensAnotherScreen}
        />
      </ScreenState>
      <ScreenState line={copy.states.fullLine} name={copy.states.full}>
        <LegalScreen {...copy.privacy} onBack={exampleApp.opensAnotherScreen} />
      </ScreenState>
      <ScreenState
        line={copy.states.contentsLine}
        name={copy.states.contents}
        steps={openContents}
      >
        <LegalScreen
          {...copy.terms}
          firstSectionId="payment"
          onAccept={exampleApp.saysYes}
        />
      </ScreenState>
      <ScreenState line={copy.states.changedLine} name={copy.states.changed}>
        <LegalScreen
          {...copy.terms}
          firstSectionId="booking"
          onAccept={exampleApp.saysYes}
        />
      </ScreenState>
      <ScreenState
        line={copy.states.waitingLine}
        name={copy.states.waiting}
        steps={agree}
      >
        <LegalScreen {...copy.terms} onAccept={exampleApp.neverAnswers} />
      </ScreenState>
      <ScreenState
        line={copy.states.failedLine}
        name={copy.states.failed}
        steps={agree}
      >
        <LegalScreen {...copy.terms} onAccept={exampleApp.losesConnection} />
      </ScreenState>
    </ScreenStates>
  )
}
