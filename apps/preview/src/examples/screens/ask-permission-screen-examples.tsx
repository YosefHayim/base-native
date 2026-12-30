import { StyleSheet, View } from 'react-native'
import { AskPermissionScreen } from 'touchmade/ask-permission-screen'
import { design } from 'touchmade/design'
import { Icon } from 'touchmade/icon'
import { NotificationWeek } from 'touchmade/notification-week'
import { LocationPicture } from 'touchmade/permission-preview-picture'

import copy from '@/copy/ask-permission-screen.json'
import { ScreenState, ScreenStates } from '@/docs/component-page/screen-states'
import { exampleApp } from '@/docs/example-apps/example-app'
import type { ScreenStep } from '@/docs/stages/played-screen'

const { notifications, location } = copy

const goOn: ScreenStep[] = [{ press: 'Continue' }]

export function AskPermissionScreenExamples() {
  return (
    <ScreenStates>
      <ScreenState
        line={copy.states.notificationsLine}
        name={copy.states.notifications}
      >
        <AskPermissionScreen
          example={<KilnWeek />}
          line={notifications.line}
          permission="notifications"
          title={notifications.title}
          onAllow={exampleApp.saysYes}
          onLater={exampleApp.opensAnotherScreen}
        />
      </ScreenState>
      <ScreenState line={copy.states.locationLine} name={copy.states.location}>
        <AskPermissionScreen
          example={
            <LocationPicture
              caption={location.caption}
              precision="approximate"
            />
          }
          line={location.line}
          permission="location"
          title={location.title}
          onAllow={exampleApp.saysYes}
        />
      </ScreenState>
      <ScreenState
        line={copy.states.failedLine}
        name={copy.states.failed}
        steps={goOn}
      >
        <AskPermissionScreen
          example={<KilnWeek />}
          line={notifications.line}
          permission="notifications"
          title={notifications.title}
          onAllow={exampleApp.losesConnection}
          onLater={exampleApp.opensAnotherScreen}
        />
      </ScreenState>
      <ScreenState line={copy.states.blockedLine} name={copy.states.blocked}>
        <AskPermissionScreen
          blocked={true}
          line={location.line}
          permission="location"
          settingsSteps={location.settingsSteps}
          title={location.title}
          onAllow={exampleApp.saysYes}
          onGoWithout={exampleApp.opensAnotherScreen}
          onOpenSettings={exampleApp.opensAnotherScreen}
        />
      </ScreenState>
    </ScreenStates>
  )
}

export function KilnWeek() {
  return (
    <NotificationWeek
      appSign={
        <View style={styles.sign}>
          <Icon color="primaryForeground" height={22} name="flame" width={22} />
        </View>
      }
      caption={notifications.caption}
      notifications={notifications.week}
    />
  )
}

const styles = StyleSheet.create({
  sign: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    borderCurve: 'continuous',
    backgroundColor: design.primary,
  },
})
