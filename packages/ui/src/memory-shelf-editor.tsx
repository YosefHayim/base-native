import { type ComponentRef, useEffect, useRef, useState } from 'react'
import {
  Animated,
  Easing,
  type KeyDownEvent,
  Pressable,
  StyleSheet,
  View,
} from 'react-native'
import type { Memory } from './memory-shelf-list'
import { PaperLight } from './memory-shelf-note'
import { canUseNativeDriver } from './native-driver'
import { Text, TextInput } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'
import { pickMotionMilliseconds, useReducedMotion } from './use-reduced-motion'

export interface EditorWords {
  wordsLabel: string
  saveLabel: string
  closeLabel: string
  pauseLabel: string
  resumeLabel: string
  removeLabel: string
  pausedLabel: string
  changedLabel: string
}

interface MemoryEditorProps {
  memory: Memory
  words: EditorWords
  draft: string
  changedText: string | null
  onDraftChange: (draft: string) => void
  onSave: (reworded: Memory) => void
  onClose: () => void
  onPauseToggle: (id: string) => void
  onRemove: (id: string) => void
}

interface ShelfButtonProps {
  label: string
  onPress: () => void
  variant?: 'solid' | 'quiet'
  disabled?: boolean
  shouldFocus?: boolean
}

const LIFT_MILLISECONDS = 260

export function MemoryEditor({
  memory,
  words,
  draft,
  changedText,
  onDraftChange,
  onSave,
  onClose,
  onPauseToggle,
  onRemove,
}: MemoryEditorProps) {
  const looks = useLooks(describeEditorLooks)
  const isMotionReduced = useReducedMotion()
  const sheetRef = useRef<ComponentRef<typeof View>>(null)
  const [lift] = useState(function createLift() {
    return new Animated.Value(0)
  })

  useEffect(
    function liftOffShelf() {
      const lifting = Animated.timing(lift, {
        toValue: 1,
        duration: pickMotionMilliseconds(isMotionReduced, LIFT_MILLISECONDS),
        easing: Easing.out(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      })

      lifting.start()
    },
    [isMotionReduced, lift],
  )

  // The sheet takes the focus, not the field, so a phone's keyboard stays down.
  useEffect(function focusSheet() {
    sheetRef.current?.focus()
  }, [])

  function saveDraft() {
    if (draft.trim() == '') {
      return
    }

    onSave({ ...memory, text: draft })
  }

  function closeOnEscape(event: KeyDownEvent) {
    if (event.nativeEvent.key == 'Escape') {
      onClose()
    }
  }

  function togglePause() {
    onPauseToggle(memory.id)
  }

  function throwAway() {
    onRemove(memory.id)
  }

  let pauseWord = words.pauseLabel

  if (memory.state == 'paused') {
    pauseWord = words.resumeLabel
  }

  let sourceLine = memory.source

  if (memory.state == 'paused') {
    sourceLine = `${words.pausedLabel} · ${memory.source}`
  }

  const rise = lift.interpolate({ inputRange: [0, 1], outputRange: [-14, 0] })
  const liftStyle = { opacity: lift, transform: [{ translateY: rise }] }

  return (
    <Animated.View style={liftStyle}>
      <View
        onKeyDown={closeOnEscape}
        ref={sheetRef}
        style={looks.sheet}
        tabIndex={-1}
      >
        <PaperLight />

        <TextInput
          accessibilityLabel={words.wordsLabel}
          multiline
          onChangeText={onDraftChange}
          onSubmitEditing={saveDraft}
          submitBehavior="blurAndSubmit"
          style={looks.field}
          value={draft}
        />

        {changedText != null && (
          <Text style={looks.changed}>
            {`${words.changedLabel}: ${changedText}`}
          </Text>
        )}

        <View style={looks.sourceRow}>
          <Text style={looks.source}>{sourceLine}</Text>
          <Pressable
            accessibilityLabel={words.closeLabel}
            accessibilityRole="button"
            onPress={onClose}
            style={looks.close}
          >
            <Text style={looks.cross}>×</Text>
          </Pressable>
        </View>

        <View style={looks.actions}>
          <ShelfButton
            disabled={draft.trim() == ''}
            label={words.saveLabel}
            onPress={saveDraft}
            variant="solid"
          />
          <ShelfButton label={pauseWord} onPress={togglePause} />
          <ShelfButton label={words.removeLabel} onPress={throwAway} />
        </View>
      </View>
    </Animated.View>
  )
}

export function ShelfButton({
  label,
  onPress,
  variant = 'quiet',
  disabled = false,
  shouldFocus = false,
}: ShelfButtonProps) {
  const looks = useLooks(describeEditorLooks)
  const isSolid = variant == 'solid'
  const buttonRef = useRef<ComponentRef<typeof View>>(null)

  useEffect(
    function takeFocus() {
      if (shouldFocus) {
        buttonRef.current?.focus()
      }
    },
    [shouldFocus],
  )

  return (
    <Pressable
      accessibilityRole="button"
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      ref={buttonRef}
      style={[
        looks.button,

        isSolid && looks.solid,
        disabled && looks.disabled,
      ]}
    >
      <Text style={[looks.buttonWord, isSolid && looks.solidWord]}>
        {label}
      </Text>
    </Pressable>
  )
}

function describeEditorLooks(theme: Theme) {
  const looks = StyleSheet.create({
    // The shelf's own gap is 2 wider than the sheet's distance to its row.
    sheet: {
      marginTop: -2,
      marginBottom: 4,
      padding: 10,
      gap: 8,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: theme.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: theme.card,
      boxShadow: theme.panelShadow,
    },
    field: {
      minHeight: 44,
      paddingVertical: 10,
      paddingHorizontal: theme.fieldPaddingHorizontal,
      borderWidth: 1,
      borderColor: theme.input,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.background,
      color: theme.foreground,
      fontSize: 16,
    },
    changed: {
      color: theme.foreground,
      fontSize: 13,
    },
    sourceRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    close: {
      width: theme.controlHeightSmall,
      height: theme.controlHeightSmall,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cross: {
      color: theme.mutedForeground,
      fontSize: 22,
      lineHeight: 24,
    },
    source: {
      flex: 1,
      color: theme.mutedForeground,
      fontSize: 12,
    },
    actions: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: 4,
    },
    button: {
      alignItems: 'center',
      minHeight: theme.controlHeightSmall,
      justifyContent: 'center',
      paddingHorizontal: theme.captionGap,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.secondary,
      borderWidth: 1,
      borderColor: theme.input,
    },
    solid: {
      backgroundColor: theme.primary,
      borderColor: theme.primary,
    },
    disabled: {
      opacity: theme.disabledOpacity,
    },
    buttonWord: {
      color: theme.foreground,
      fontSize: 13,
      fontWeight: '500',
    },
    solidWord: {
      color: theme.primaryForeground,
    },
  })

  return looks
}

prepareLooks(describeEditorLooks)
