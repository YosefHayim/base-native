import { SettingsScreen } from 'touchmade/settings-screen'

import copy from '@/copy/settings-screen.json'
import en from '@/en.json'

import { exampleApp } from '../example-app'
import { giveFace } from '../example-people'
import { kilnFacts } from '../kiln-facts'
import { createPlayground } from '../playground-section/playground'

const noaAccount = giveFace(copy.person)

export const settingsScreenPlayground = createPlayground({
  control: SettingsScreen,
  apiRows: copy.api,
  importsByPath: { 'touchmade/settings-screen': { SettingsScreen } },
  isScreen: true,
  start: (
    <SettingsScreen
      groups={kilnFacts}
      person={noaAccount}
      version={copy.version}
      onBack={exampleApp.opensAnotherScreen}
    />
  ),
  kinds: {
    person: {
      type: 'examples',
      examples: {
        [copy.person.name]: noaAccount,
        [copy.withoutPerson]: undefined,
      },
    },
    words: {
      type: 'examples',
      examples: {
        [en.wordsEnglish]: undefined,
        [en.wordsGerman]: copy.german,
      },
    },
    onBack: { type: 'handler', handler: exampleApp.opensAnotherScreen },
  },
  dataTypes: { groups: 'SettingsGroup[]', person: 'SettingsPerson' },
})
