import { Pressable } from 'react-native'
import { Avatar } from 'touchmade/avatar'
import { DashboardScreen } from 'touchmade/dashboard-screen'

import { loadDashboard, saveTask } from '../data/dashboard-screen'
import type { KitScreenProps } from '../kit-types'
import { useLoaded } from '../use-loaded'
import { WaitingScreen } from '../waiting-screen'

export function DashboardPage({ insets, openScreen, goBack }: KitScreenProps) {
  const {
    loaded: dashboard,
    setLoaded,
    hasFailed,
    tryAgain,
  } = useLoaded(loadDashboard)

  async function handleRefresh() {
    setLoaded(await loadDashboard())
  }

  function handleProfile() {
    openScreen('profile-screen')
  }

  if (dashboard == null) {
    return (
      <WaitingScreen
        hasFailed={hasFailed}
        insets={insets}
        onBack={goBack}
        onRetry={tryAgain}
      />
    )
  }

  return (
    <DashboardScreen
      action={
        <Pressable
          aria-label="Your profile"
          role="button"
          onPress={handleProfile}
        >
          <Avatar name={dashboard.personName} />
        </Pressable>
      }
      greeting={dashboard.greeting}
      insets={insets}
      parts={dashboard.parts}
      updatedAt={dashboard.updatedAt}
      onRefresh={handleRefresh}
      onTaskDone={saveTask}
    />
  )
}
