import { PrivacyChoicesScreen } from 'touchmade/privacy-choices-screen'

import copy from '@/copy/privacy-choices-screen.json'
import { exampleApp } from '@/docs/example-app'
import type { ScreenStep } from '@/docs/played-screen'
import {
  exampleNecessaryPurposes,
  examplePurposes,
  PrivacyChoicesExample,
} from '@/docs/privacy-choices-example'
import { ScreenState, ScreenStates } from '@/docs/screen-states'

const { states } = copy
const { visits, ads } = copy.purposes

const switchTwo: ScreenStep[] = [
  { press: `${visits.title}, ${visits.line}` },
  { press: `${ads.title}, ${ads.line}` },
]
const openDetails: ScreenStep[] = [{ press: `What exactly: ${visits.title}` }]
const saveNo: ScreenStep[] = [{ press: 'Only necessary' }]
const saveTwo: ScreenStep[] = [...switchTwo, { press: 'Save my choice' }]

export function PrivacyChoicesScreenExamples() {
  return (
    <ScreenStates>
      <ScreenState
        line={states.chosenLine}
        name={states.chosen}
        steps={switchTwo}
      >
        <PrivacyChoicesExample />
      </ScreenState>
      <ScreenState
        line={states.detailsLine}
        name={states.details}
        steps={openDetails}
      >
        <PrivacyChoicesExample />
      </ScreenState>
      <ScreenState line={states.savedLine} name={states.saved} steps={saveNo}>
        <PrivacyChoicesExample />
      </ScreenState>
      <ScreenState line={states.laterLine} name={states.later}>
        <PrivacyChoicesExample cameBack={true} />
      </ScreenState>
      <ScreenState
        line={states.notSavedLine}
        name={states.notSaved}
        steps={saveTwo}
      >
        <PrivacyChoicesExample onSave={exampleApp.losesConnection} />
      </ScreenState>
      <ScreenState line={states.offlineLine} name={states.offline}>
        <PrivacyChoicesExample cameBack={true} status="offline" />
      </ScreenState>
      <ScreenState line={states.loadingLine} name={states.loading}>
        <PrivacyChoicesScreen
          purposes={[]}
          status="loading"
          onSave={exampleApp.saysYes}
        />
      </ScreenState>
      <ScreenState line={states.failedLine} name={states.failed}>
        <PrivacyChoicesScreen
          purposes={examplePurposes}
          status="failed"
          onRetry={exampleApp.losesConnection}
          onSave={exampleApp.saysYes}
        />
      </ScreenState>
      <ScreenState line={states.nothingLine} name={states.nothing}>
        <PrivacyChoicesScreen
          purposes={exampleNecessaryPurposes}
          onSave={exampleApp.saysYes}
        />
      </ScreenState>
    </ScreenStates>
  )
}
