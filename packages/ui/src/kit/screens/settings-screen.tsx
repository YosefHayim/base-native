import { SettingsScreen } from 'touchmade/settings-screen'

import { loadSettings, saveNewsChoice, signOut } from '../data/settings-screen'
import type { KitScreenProps } from '../kit-types'
import { useLoaded } from '../use-loaded'
import { WaitingScreen } from '../waiting-screen'

export function SettingsPage({
  insets,
  openScreen,
  goBack,
  goHome,
}: KitScreenProps) {
  const {
    loaded: settings,
    setLoaded,
    hasFailed,
    tryAgain,
  } = useLoaded(loadSettings)

  if (settings == null) {
    return (
      <WaitingScreen
        hasFailed={hasFailed}
        insets={insets}
        onBack={goBack}
        onRetry={tryAgain}
      />
    )
  }

  const { personName, email, sendsNews, version } = settings

  async function handleNewsChange(nextSendsNews: boolean) {
    await saveNewsChoice(nextSendsNews)
    setLoaded({ personName, email, version, sendsNews: nextSendsNews })
  }

  async function handleSignOut() {
    await signOut()
    goHome()
  }

  function openWith(screenName: string) {
    return function handlePress() {
      openScreen(screenName)
    }
  }

  return (
    <SettingsScreen
      groups={[
        {
          id: 'app',
          title: 'This app',
          rows: [
            {
              id: 'news',
              kind: 'switch',
              title: 'Send me news',
              checked: sendsNews,
              onChange: handleNewsChange,
            },
            {
              id: 'plan',
              kind: 'link',
              title: 'Your plan',
              onPress: openWith('paywall-screen'),
            },
            {
              id: 'invite',
              kind: 'link',
              title: 'Invite a friend',
              onPress: openWith('invite-screen'),
            },
          ],
        },
        {
          id: 'help',
          title: 'Help',
          rows: [
            {
              id: 'questions',
              kind: 'link',
              title: 'Questions and answers',
              onPress: openWith('help-screen'),
            },
            {
              id: 'feedback',
              kind: 'link',
              title: 'Tell us what you think',
              onPress: openWith('feedback-screen'),
            },
            {
              id: 'legal',
              kind: 'link',
              title: 'Privacy',
              onPress: openWith('legal-screen'),
            },
          ],
        },
        {
          id: 'account',
          rows: [
            {
              id: 'sign-out',
              kind: 'action',
              title: 'Sign out',
              onPress: handleSignOut,
            },
            {
              id: 'delete',
              kind: 'danger',
              title: 'Delete account',
              onPress: openWith('delete-account-screen'),
            },
          ],
        },
      ]}
      insets={insets}
      person={{
        name: personName,
        line: email,
        onPress: openWith('profile-screen'),
      }}
      version={version}
      onBack={goBack}
    />
  )
}
