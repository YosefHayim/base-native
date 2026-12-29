import { useState } from 'react'
import {
  type LayoutChangeEvent,
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  View,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { mixNumbers, useGlide } from '../hooks/use-glide'
import { CheckMark } from '../icons/check-mark'
import { CloseMark } from '../icons/marks'
import { Text } from '../words-and-labels/text'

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
  const looks = useLooks(describeLooks)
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
    return [looks.reason, pressed && looks.reasonPressed]
  }

  return (
    <View
      aria-hidden={isOpen == false}
      inert={isOpen == false}
      style={[looks.window, windowLook]}
    >
      <View onLayout={measureContent} style={looks.content}>
        {isAnswered && (
          <View style={[looks.panel, looks.thanks]}>
            <CheckMark color={design.primaryInk} />
            <Text accessibilityLiveRegion="polite" style={looks.title}>
              {thanksLabel}
            </Text>
          </View>
        )}

        {isAnswered == false && (
          <View style={looks.panel}>
            <View style={looks.heading}>
              <Text style={looks.title}>{title}</Text>
              <Pressable
                accessibilityLabel={closeLabel}
                accessibilityRole="button"
                hitSlop={CLOSE_TOUCH_ROOM}
                onPress={onClose}
                style={looks.close}
              >
                <CloseMark color={design.mutedForeground} size={14} />
              </Pressable>
            </View>

            <View style={looks.reasons}>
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
                    <Text style={looks.reasonWords}>{reason}</Text>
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

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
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

  return looks
}

prepareLooks(describeLooks)
