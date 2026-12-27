import { SettingsScreen } from 'base-native/settings-screen'

import copy from '@/copy/settings-screen.json'
import en from '@/en.json'

import { exampleApp } from '../example-app'
import { kilnFacts } from '../kiln-facts'
import { createPlayground } from '../playground-section/playground'

export const settingsScreenPlayground = createPlayground({
  control: SettingsScreen,
  apiRows: copy.api,
  importsByPath: { 'base-native/settings-screen': { SettingsScreen } },
  isScreen: true,
  start: (
    <SettingsScreen
      groups={kilnFacts}
      person={copy.person}
      version={copy.version}
      onBack={exampleApp.opensAnotherScreen}
    />
  ),
  kinds: {
    person: {
      type: 'examples',
      examples: {
        [copy.person.name]: copy.person,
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
  dataTypes: { groups: 'SettingsGroup[]' },
})
