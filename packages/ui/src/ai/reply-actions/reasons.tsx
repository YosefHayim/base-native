import { useState } from 'react'
import {
  type LayoutChangeEvent,
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  View,
} from 'react-native'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { mixNumbers, useGlide } from '../../hooks/use-glide'
import { CheckMark } from '../../icons/check-mark'
import { CloseIcon } from '../../icons/single/close-glyph'
import { Text } from '../../words-and-labels/text/text'

interface ReasonsProps {
  isOpen: boolean
  isAnswered: boolean
  reasons: readonly string[]
  title: string
  thanksLabel: string
  closeLabel: string
  onReasonPress: (reason: string) => void
  onClose: () => void
}

// Grows out of the row and folds back, so the words below are never jumped over.
export function Reasons({
  isOpen,
  isAnswered,
  reasons,
  title,
  thanksLabel,
  closeLabel,
  onReasonPress,
  onClose,
}: ReasonsProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const [contentHeight, setContentHeight] = useState(0)
  const shownHeight = useGlide({
    start: 0,
    target: contentHeight * Number(isOpen),
    mix: mixNumbers,
  })
  const windowLook = { height: shownHeight }

  function measureContent({ nativeEvent }: LayoutChangeEvent) {
    setContentHeight(nativeEvent.layout.height)
  }

  function pickReasonLook({ pressed }: PressableStateCallbackType) {
    return [styles.reason, pressed && styles.reasonPressed]
  }

  return (
    <View
      aria-hidden={isOpen == false}
      inert={isOpen == false}
      style={[styles.window, windowLook]}
    >
      <View onLayout={measureContent} style={styles.content}>
        {isAnswered && (
          <View style={[styles.panel, styles.thanks]}>
            <CheckMark color={design.primaryInk} />
            <Text accessibilityLiveRegion="polite" style={styles.title}>
              {thanksLabel}
            </Text>
          </View>
        )}

        {isAnswered == false && (
          <View style={styles.panel}>
            <View style={styles.heading}>
              <Text style={styles.title}>{title}</Text>
              <Pressable
                accessibilityLabel={closeLabel}
                accessibilityRole="button"
                hitSlop={CLOSE_TOUCH_ROOM}
                onPress={onClose}
                style={styles.close}
              >
                <CloseIcon color={design.mutedForeground} width={14} />
              </Pressable>
            </View>

            <View style={styles.reasons}>
              {reasons.map(function showReason(reason) {
                function chooseReason() {
                  onReasonPress(reason)
                }

                return (
                  <Pressable
                    accessibilityRole="button"
                    key={reason}
                    onPress={chooseReason}
                    style={pickReasonLook}
                  >
                    <Text style={styles.reasonWords}>{reason}</Text>
                  </Pressable>
                )
              })}
            </View>
          </View>
        )}
      </View>
    </View>
  )
}

const CLOSE_TOUCH_ROOM = 10

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    window: {
      overflow: 'hidden',
    },
    content: {
      position: 'absolute',
      top: 0,
      start: 0,
      end: 0,
      paddingTop: 8,
    },
    panel: {
      gap: 12,
      padding: 14,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      backgroundColor: design.card,
    },
    thanks: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    heading: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    title: {
      flexShrink: 1,
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
    close: {
      width: 24,
      height: 24,
      alignItems: 'center',
      justifyContent: 'center',
      marginVertical: -4,
      marginEnd: -4,
      borderRadius: 12,
    },
    reasons: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    reason: {
      minHeight: design.controlHeightSmall,
      justifyContent: 'center',
      paddingHorizontal: 12,
      paddingVertical: 5,
      borderRadius: design.controlHeight,
      backgroundColor: design.secondary,
    },
    reasonPressed: {
      backgroundColor: design.secondaryPressed,
      transform: [{ scale: 0.97 }],
    },
    reasonWords: {
      color: design.secondaryForeground,
      fontSize: design.labelSize - 1,
    },
  })

  return styles
}

prepareStyles(createStyles)
