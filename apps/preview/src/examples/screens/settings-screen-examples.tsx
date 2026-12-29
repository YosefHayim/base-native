import { SettingsScreen } from 'touchmade/settings-screen'

import copy from '@/copy/settings-screen.json'
import { ScreenState, ScreenStates } from '@/docs/component-page/screen-states'
import { exampleApp } from '@/docs/example-apps/example-app'
import { giveFace } from '@/docs/example-apps/example-people'
import { kilnFacts } from '@/docs/example-apps/kiln-facts'
import {
  SettingsExample,
  useExampleSettings,
} from '@/docs/example-apps/settings-example'
import type { ScreenStep } from '@/docs/stages/played-screen'

const openAppearance: ScreenStep[] = [
  { press: `${copy.appearance.title}, ${copy.appearance.choices[0]?.label}` },
]

const searchForDark: ScreenStep[] = [
  { typeInto: 'Search settings', words: copy.searched },
]

const searchForNothing: ScreenStep[] = [
  { typeInto: 'Search settings', words: copy.searchedNothing },
]

const turnOnSound: ScreenStep[] = [{ press: copy.sound.title }]

export function SettingsScreenExamples() {
  const settings = useExampleSettings()

  return (
    <ScreenStates>
      <ScreenState
        line={copy.states.choiceLine}
        name={copy.states.choice}
        steps={openAppearance}
      >
        <SettingsExample settings={settings} />
      </ScreenState>
      <ScreenState
        line={copy.states.searchLine}
        name={copy.states.search}
        steps={searchForDark}
      >
        <SettingsExample settings={settings} />
      </ScreenState>
      <ScreenState
        line={copy.states.refusedLine}
        name={copy.states.refused}
        steps={turnOnSound}
      >
        <SettingsExample settings={settings} />
      </ScreenState>
      <ScreenState
        line={copy.states.waitingLine}
        name={copy.states.waiting}
        steps={turnOnSound}
      >
        <SettingsScreen
          groups={[
            {
              id: 'news',
              title: copy.groups.news,
              rows: [
                {
                  ...copy.sound,
                  kind: 'switch',
                  id: 'sound',
                  icon: 'volume',
                  checked: false,
                  onChange: exampleApp.neverAnswers,
                },
              ],
            },
          ]}
          person={giveFace(copy.person)}
          onBack={exampleApp.opensAnotherScreen}
        />
      </ScreenState>
      <ScreenState
        line={copy.states.nothingLine}
        name={copy.states.nothing}
        steps={searchForNothing}
      >
        <SettingsExample settings={settings} />
      </ScreenState>
      <ScreenState line={copy.states.fewLine} name={copy.states.few}>
        <SettingsScreen
          groups={kilnFacts.slice(0, 2)}
          version={copy.version}
          onBack={exampleApp.opensAnotherScreen}
        />
      </ScreenState>
    </ScreenStates>
  )
}
