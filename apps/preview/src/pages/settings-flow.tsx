import { useState, useSyncExternalStore } from 'react'
import { StyleSheet, View } from 'react-native'
import { DeleteAccountScreen } from 'touchmade/delete-account-screen'
import {
  type EditedProfile,
  EditProfileScreen,
} from 'touchmade/edit-profile-screen'
import { NewPasswordScreen } from 'touchmade/new-password-screen'
import { SignInScreen } from 'touchmade/sign-in-screen'
import type { ThemeMode } from 'touchmade/theme-toggle'

import deleteCopy from '@/copy/delete-account-screen.json'
import profileCopy from '@/copy/edit-profile-screen.json'
import copy from '@/copy/settings-screen.json'
import { docsColors } from '@/docs/docs-colors'
import { exampleApp } from '@/docs/example-app'
import { noa } from '@/docs/example-people'
import { ScreenPhone } from '@/docs/screen-phone'
import { SettingsExample, useExampleSettings } from '@/docs/settings-example'
import {
  readBuiltPageTheme,
  readThemeMode,
  subscribeToTheme,
} from '@/docs/theme-document'
import { ThemeScope } from '@/docs/theme-scope'

import { checkExampleUserName } from './profile-flow'

type SettingsStep =
  'settings' | 'profile' | 'password' | 'delete-account' | 'signed-out'

// The settings with everything they lead to. Appearance changes the phone and
// the place it stands on.
export function SettingsFlow() {
  const [step, setStep] = useState<SettingsStep>('settings')
  const [profile, setProfile] = useState<EditedProfile>(profileCopy.profile)
  const settings = useExampleSettings()

  const pageTheme = useSyncExternalStore(
    subscribeToTheme,
    readThemeMode,
    readBuiltPageTheme,
  )

  let themeMode: ThemeMode = pageTheme

  if (settings.appearance == 'light' || settings.appearance == 'dark') {
    themeMode = settings.appearance
  }

  function openSettings() {
    setStep('settings')
  }

  function openProfile() {
    setStep('profile')
  }

  function openPassword() {
    setStep('password')
  }

  function openDeleteAccount() {
    setStep('delete-account')
  }

  function signOut() {
    setStep('signed-out')
  }

  async function saveProfile(nextProfile: EditedProfile) {
    await exampleApp.saysYes()
    setProfile(nextProfile)
    openSettings()
  }

  async function signIn() {
    await exampleApp.saysYes()
    openSettings()
  }

  function drawStep() {
    switch (step) {
      case 'settings':
        return (
          <SettingsExample
            person={{
              name: profile.name,
              line: copy.person.line,
              person: noa,
              onPress: openProfile,
            }}
            settings={settings}
            onDelete={openDeleteAccount}
            onPassword={openPassword}
            onSignOut={signOut}
          />
        )

      case 'profile':
        return (
          <EditProfileScreen
            defaultProfile={profile}
            person={noa}
            onBack={openSettings}
            onCheckUserName={checkExampleUserName}
            onSave={saveProfile}
          />
        )

      case 'password':
        return (
          <NewPasswordScreen
            autoFocus={false}
            onBack={openSettings}
            onDone={openSettings}
            onSave={exampleApp.saysYes}
          />
        )

      case 'delete-account':
        return (
          <DeleteAccountScreen
            losses={deleteCopy.losses}
            onBack={openSettings}
            onDelete={exampleApp.saysYes}
            onDone={signOut}
          />
        )

      case 'signed-out':
        return (
          <SignInScreen defaultEmail={copy.person.line} onSignIn={signIn} />
        )
    }
  }

  return (
    <View style={looks.whole}>
      <ThemeScope themeMode={themeMode}>
        <View style={looks.place}>
          <ScreenPhone hint={copy.hint}>{drawStep()}</ScreenPhone>
        </View>
      </ThemeScope>
    </View>
  )
}

const looks = StyleSheet.create({
  // Fills the stage of the page up to its edges.
  whole: {
    alignSelf: 'stretch',
    marginHorizontal: -20,
    marginVertical: -40,
  },
  place: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 40,
    backgroundColor: docsColors.stage,
  },
})
