import { AskPermissionScreen } from 'base-native/ask-permission-screen'
import { Icon } from 'base-native/icon'
import { NotificationWeek } from 'base-native/notification-week'
import { LocationPicture } from 'base-native/permission-preview-picture'
import { useTheme } from 'base-native/theme-provider'
import { useLocalSearchParams } from 'expo-router'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/ask-permission-screen.json'
import { PhoneStage } from '@/docs/phone-stage'
import { installThemeColors } from '@/docs/theme-document'

installThemeColors()

const PHONE_INSETS = { top: 47, bottom: 18 }

async function waitForever() {
  await new Promise(function neverFinish() {})
}

async function loseConnection() {
  throw new Error('No answer')
}

function ignorePress() {}

interface LookParams extends Record<string, string> {
  state:
    | 'waiting'
    | 'failed'
    | 'blocked'
    | 'location'
    | 'location-blocked'
    | 'german'
  phone: string
}

export default function AskPermissionScreenRoute() {
  const { state, phone } = useLocalSearchParams<LookParams>()
  const { notifications, location, german } = copy

  let onAllow = waitForever

  if (state == 'failed') {
    onAllow = loseConnection
  }

  const week = (
    <NotificationWeek
      appSign={<KilnSign />}
      caption={notifications.caption}
      notifications={notifications.week}
    />
  )

  if (phone != null) {
    return (
      <PhoneStage device="iphone">
        <AskPermissionScreen
          example={week}
          line={notifications.line}
          permission="notifications"
          title={notifications.title}
          onAllow={onAllow}
          onLater={ignorePress}
        />
      </PhoneStage>
    )
  }

  if (state == 'location' || state == 'location-blocked') {
    return (
      <AskPermissionScreen
        example={
          <LocationPicture caption={location.caption} precision="approximate" />
        }
        insets={PHONE_INSETS}
        blocked={state == 'location-blocked'}
        line={location.line}
        permission="location"
        settingsSteps={location.settingsSteps}
        title={location.title}
        onAllow={onAllow}
        onGoWithout={ignorePress}
        onOpenSettings={ignorePress}
      />
    )
  }

  if (state == 'german') {
    return (
      <AskPermissionScreen
        example={week}
        insets={PHONE_INSETS}
        line={german.line}
        permission="notifications"
        title={german.title}
        words={german.words}
        onAllow={onAllow}
        onLater={ignorePress}
      />
    )
  }

  return (
    <AskPermissionScreen
      example={week}
      insets={PHONE_INSETS}
      blocked={state == 'blocked'}
      line={notifications.line}
      permission="notifications"
      settingsSteps={notifications.settingsSteps}
      title={notifications.title}
      onAllow={onAllow}
      onGoWithout={ignorePress}
      onLater={ignorePress}
      onOpenSettings={ignorePress}
    />
  )
}

function KilnSign() {
  const theme = useTheme()

  return (
    <View style={[looks.sign, { backgroundColor: theme.primary }]}>
      <Icon
        color={theme.primaryForeground}
        height={22}
        name="flame"
        width={22}
      />
    </View>
  )
}

const looks = StyleSheet.create({
  sign: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    borderCurve: 'continuous',
  },
})
