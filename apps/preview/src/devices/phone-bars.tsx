import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { useDesign } from 'touchmade/design-provider'

import copy from '@/copy/home.json'

import { AndroidSigns, IphoneSigns } from './phone-signs'

// The clock, the signs and the home line of a phone. They wear the colors
// around the phone, also when those are a design of their own, such as a dark
// one.
interface PhoneBarProps {
  kind: 'iphone' | 'android'
  // The app draws under it.
  isOverApp: boolean
  // White, for a dark picture.
  hasLightSigns: boolean
}

export function PhoneStatus({ kind, isOverApp, hasLightSigns }: PhoneBarProps) {
  const inkColor = useInkColor(hasLightSigns)

  return (
    <View
      style={[
        styles.status,
        kind == 'iphone' && styles.iphoneStatus,
        kind == 'android' && styles.androidStatus,
        isOverApp && styles.statusOverApp,
      ]}
    >
      <Text
        style={[
          kind == 'iphone' && styles.iphoneTime,
          kind == 'android' && styles.androidTime,
          { color: inkColor },
        ]}
      >
        {copy.deviceTime}
      </Text>
      {kind == 'iphone' && <IphoneSigns color={inkColor} />}
      {kind == 'android' && <AndroidSigns color={inkColor} />}
    </View>
  )
}

export function PhoneHomeLine({
  kind,
  isOverApp,
  hasLightSigns,
}: PhoneBarProps) {
  const inkColor = useInkColor(hasLightSigns)

  return (
    <View
      style={[
        styles.homeLine,
        { backgroundColor: inkColor },
        kind == 'android' && styles.androidHomeLine,
        isOverApp && styles.homeLineOverApp,
      ]}
    />
  )
}

function useInkColor(hasLightSigns: boolean) {
  const { foreground } = useDesign()

  if (hasLightSigns) {
    return design.destructiveForeground
  }

  return foreground
}

const styles = StyleSheet.create({
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingEnd: 20,
    paddingTop: 2,
  },
  iphoneStatus: {
    height: 48,
    paddingStart: 34,
  },
  androidStatus: {
    height: 40,
    paddingStart: 24,
  },
  statusOverApp: {
    position: 'absolute',
    top: 0,
    start: 0,
    end: 0,
    zIndex: 1,
    pointerEvents: 'none',
  },
  iphoneTime: {
    fontSize: 14.5,
    fontWeight: '600',
    letterSpacing: -0.15,
  },
  androidTime: {
    fontSize: 13,
    fontWeight: '500',
  },
  homeLine: {
    width: 104,
    height: 4,
    alignSelf: 'center',
    marginTop: 6,
    marginBottom: 7,
    borderRadius: 2,
  },
  androidHomeLine: {
    width: 84,
    height: 3,
    opacity: 0.75,
  },
  homeLineOverApp: {
    position: 'absolute',
    bottom: 7,
    zIndex: 1,
    margin: 0,
    pointerEvents: 'none',
  },
})
