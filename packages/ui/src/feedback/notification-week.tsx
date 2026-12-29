import { type ReactNode, useEffect, useState } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useLooks } from '../design/design-provider'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import { Entrance } from '../motion/entrance'
import { Text } from '../words-and-labels/text'

export interface WeekNotification {
  title: string
  message: string
  // When it comes, such as "Tue 16:40".
  at: string
}

interface NotificationWeekProps {
  // Says how many there are, such as "A normal week".
  caption: string
  appSign: ReactNode
  notifications: readonly WeekNotification[]
  style?: StyleProp<ViewStyle>
}

const FIRST_AFTER = 500
const NEXT_AFTER = 900

// Everything an app sends in a normal week, coming in one after another.
export function NotificationWeek({
  caption,
  appSign,
  notifications,
  style,
}: NotificationWeekProps) {
  const looks = useLooks(describeLooks)
  const isMotionReduced = useReducedMotion()
  const [arrivedCount, setArrivedCount] = useState(0)

  useEffect(
    function letTheNextOneArrive() {
      if (arrivedCount == notifications.length) {
        return
      }

      let wait = NEXT_AFTER

      if (arrivedCount == 0) {
        wait = FIRST_AFTER
      }

      const arrival = setTimeout(function arrive() {
        setArrivedCount(arrivedCount + 1)
      }, wait)

      return function stopWaiting() {
        clearTimeout(arrival)
      }
    },
    [arrivedCount, notifications.length],
  )

  let shownNotifications = notifications.slice(0, arrivedCount)

  if (isMotionReduced) {
    shownNotifications = [...notifications]
  }

  return (
    <View style={[looks.week, style]}>
      <Text style={looks.caption}>{caption}</Text>

      {shownNotifications.map(function showNotification(notification) {
        return (
          <Entrance key={notification.at} preset="drop">
            <View accessible={true} style={looks.notification}>
              {appSign}

              <View style={looks.words}>
                <View style={looks.top}>
                  <Text style={looks.title}>{notification.title}</Text>
                  <Text style={looks.at}>{notification.at}</Text>
                </View>
                <Text style={looks.message}>{notification.message}</Text>
              </View>
            </View>
          </Entrance>
        )
      })}
    </View>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    week: {
      gap: 8,
    },
    caption: {
      paddingBottom: 4,
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 20,
    },
    notification: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 12,
      paddingHorizontal: 14,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.card,
    },
    words: {
      flex: 1,
    },
    top: {
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: 8,
    },
    title: {
      flex: 1,
      color: design.foreground,
      fontSize: 15,
      fontWeight: '600',
      lineHeight: 20,
    },
    at: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 20,
    },
    message: {
      color: design.foreground,
      fontSize: 15,
      lineHeight: 20,
    },
  })

  return looks
}

prepareLooks(describeLooks)
