import { StyleSheet, View } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { CloseIcon } from '../icons/single/close-glyph'
import { Text } from '../words-and-labels/text'
import {
  type NotificationStackProps,
  StackBox,
  type StackedNotification,
  StackHeaderButton,
} from './notification-stack-parts'
import { HEADER_HEIGHT } from './notification-stack-places'

export type { StackedNotification } from './notification-stack-parts'

export function NotificationStack({
  style,
  ...settings
}: NotificationStackProps) {
  const styles = useStyles(createStyles)

  return (
    <StackBox
      {...settings}
      cardHeight={CARD_HEIGHT}
      style={[styles.frame, style]}
      headerStyle={styles.header}
      cardStyle={styles.card}
      faceStyle={styles.face}
      crossStyle={styles.remove}
      cross={<CloseIcon width={12} />}
      header={
        <>
          <Text numberOfLines={1} style={styles.label}>
            {settings.label}
          </Text>

          <StackHeaderButton
            does="showLess"
            style={styles.headerButton}
            labelStyle={styles.headerButtonLabel}
          />
          <StackHeaderButton
            does="clearAll"
            style={styles.headerButton}
            labelStyle={styles.headerButtonLabel}
          />
        </>
      }
      drawFace={function drawFace(notification: StackedNotification) {
        return (
          <>
            {notification.media}

            <View style={styles.words}>
              <View style={styles.titleRow}>
                <Text numberOfLines={1} style={styles.title}>
                  {notification.title}
                </Text>
                {notification.time != null && (
                  <Text style={styles.time}>{notification.time}</Text>
                )}
              </View>

              <Text numberOfLines={2} style={styles.description}>
                {notification.description}
              </Text>
            </View>
          </>
        )
      }}
    />
  )
}

// Grows with the letter size of the phone.
const CARD_HEIGHT = 84

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    frame: {
      width: '100%',
      // The cards lie behind each other inside the pile, never behind the page.
      zIndex: 0,
    },
    header: {
      height: HEADER_HEIGHT - 8,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingStart: 4,
    },
    label: {
      flex: 1,
      color: design.foreground,
      fontSize: design.bodySize,
      fontWeight: '600',
    },
    headerButton: {
      height: 28,
      justifyContent: 'center',
      paddingHorizontal: 10,
      borderRadius: 14,
      backgroundColor: design.secondary,
    },
    headerButtonLabel: {
      color: design.secondaryForeground,
      fontSize: 13,
      fontWeight: '500',
    },
    card: {
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.card,
      boxShadow: '0 4px 14px rgba(0, 0, 0, 0.07)',
    },
    face: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingHorizontal: 14,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
    },
    words: {
      flex: 1,
      minWidth: 0,
      gap: 1,
    },
    titleRow: {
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
    time: {
      color: design.mutedForeground,
      fontSize: 12,
      fontVariant: ['tabular-nums'],
    },
    description: {
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 18,
    },
    // The cross at the corner of a card, on the web.
    remove: {
      position: 'absolute',
      top: -7,
      end: -7,
      width: 24,
      height: 24,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: 12,
      backgroundColor: design.background,
    },
  })

  return styles
}

prepareStyles(createStyles)
