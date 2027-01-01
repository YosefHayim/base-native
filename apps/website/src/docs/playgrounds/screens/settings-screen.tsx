import { DeleteAccountScreen } from 'touchmade/delete-account-screen'
import { EditProfileScreen } from 'touchmade/edit-profile-screen'
import { NewPasswordScreen } from 'touchmade/new-password-screen'
import { ProfileScreen } from 'touchmade/profile-screen'
import { ScreenRow, ScreenRowGroup } from 'touchmade/screen-row'
import { SettingsScreen } from 'touchmade/settings-screen'
import { SignInScreen } from 'touchmade/sign-in-screen'
import { StreakMap } from 'touchmade/streak-map'
import copy from '@/copy/settings-screen.json'
import { exampleApp } from '@/docs/example-apps/example-app'
import { giveFace } from '@/docs/example-apps/example-people'
import { kilnFacts } from '@/docs/example-apps/kiln-facts'
import { createPlayground } from '@/docs/playground-section/playground'
import en from '@/en.json'
import { settingsKitParts } from '@/walks/settings-kit-parts'

const noaAccount = giveFace(copy.person)

export const settingsScreenPlayground = createPlayground({
  control: SettingsScreen,
  apiRows: copy.api,
  otherKitParts: [
    ...settingsKitParts,
    DeleteAccountScreen,
    EditProfileScreen,
    NewPasswordScreen,
    SignInScreen,
    ProfileScreen,
    ScreenRow,
    ScreenRowGroup,
    StreakMap,
  ],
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
