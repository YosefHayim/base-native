import { type ComponentRef, useEffect, useRef } from 'react'
import {
  Animated,
  Easing,
  type KeyDownEvent,
  Pressable,
  StyleSheet,
  View,
} from 'react-native'
import { type Design, drawFocusRing } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { Text, TextInput } from '../words-and-labels/text'
import type { Memory } from './memory-shelf-list'
import { PaperLight } from './memory-shelf-note'
import type { MemoryShelfWords } from './memory-shelf-words'

interface MemoryEditorProps {
  memory: Memory
  words: MemoryShelfWords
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
  const styles = useStyles(describeEditorLooks)
  const timeScale = useTimeScale()
  const sheetRef = useRef<ComponentRef<typeof View>>(null)
  const lift = useAnimatedValue(0)

  useEffect(
    function liftOffShelf() {
      const lifting = Animated.timing(lift, {
        toValue: 1,
        duration: LIFT_MILLISECONDS * timeScale,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      })

      lifting.start()
    },
    [lift, timeScale],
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

  let pauseWord = words.pause

  if (memory.state == 'paused') {
    pauseWord = words.resume
  }

  let sourceLine = memory.source

  if (memory.state == 'paused') {
    sourceLine = `${words.paused} · ${memory.source}`
  }

  const rise = lift.interpolate({ inputRange: [0, 1], outputRange: [-14, 0] })
  const liftStyle = { opacity: lift, transform: [{ translateY: rise }] }

  return (
    <Animated.View style={liftStyle}>
      <View
        onKeyDown={closeOnEscape}
        ref={sheetRef}
        style={styles.sheet}
        tabIndex={-1}
      >
        <PaperLight />

        <TextInput
          accessibilityLabel={words.rememberedField}
          focusedLook={styles.fieldFocused}
          multiline
          onChangeText={onDraftChange}
          onSubmitEditing={saveDraft}
          submitBehavior="blurAndSubmit"
          style={styles.field}
          value={draft}
        />

        {changedText != null && (
          <Text style={styles.changed}>
            {`${words.changedTo}: ${changedText}`}
          </Text>
        )}

        <View style={styles.sourceRow}>
          <Text style={styles.source}>{sourceLine}</Text>
          <Pressable
            accessibilityLabel={words.close}
            accessibilityRole="button"
            onPress={onClose}
            style={styles.close}
          >
            <Text style={styles.cross}>×</Text>
          </Pressable>
        </View>

        <View style={styles.actions}>
          <ShelfButton
            disabled={draft.trim() == ''}
            label={words.save}
            onPress={saveDraft}
            variant="solid"
          />
          <ShelfButton label={pauseWord} onPress={togglePause} />
          <ShelfButton label={words.remove} onPress={throwAway} />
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
  const styles = useStyles(describeEditorLooks)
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
        styles.button,

        isSolid && styles.solid,
        disabled && styles.disabled,
      ]}
    >
      <Text style={[styles.buttonWord, isSolid && styles.solidWord]}>
        {label}
      </Text>
    </Pressable>
  )
}

function describeEditorLooks(design: Design) {
  const styles = StyleSheet.create({
    // The shelf's own gap is 2 wider than the sheet's distance to its row.
    sheet: {
      marginTop: -2,
      marginBottom: 4,
      padding: 10,
      gap: 8,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.card,
      boxShadow: design.panelShadow,
    },
    fieldFocused: {
      borderColor: design.focusRing,
      boxShadow: drawFocusRing(design),
    },
    field: {
      minHeight: 44,
      paddingVertical: 10,
      paddingHorizontal: design.fieldPaddingHorizontal,
      borderWidth: 1,
      borderColor: design.input,
      borderRadius: design.radiusMedium,
      backgroundColor: design.background,
      color: design.foreground,
      fontSize: 16,
    },
    changed: {
      color: design.foreground,
      fontSize: 13,
    },
    sourceRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    close: {
      width: design.controlHeightSmall,
      height: design.controlHeightSmall,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cross: {
      color: design.mutedForeground,
      fontSize: 22,
      lineHeight: 24,
    },
    source: {
      flex: 1,
      color: design.mutedForeground,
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
      minHeight: design.controlHeightSmall,
      justifyContent: 'center',
      paddingHorizontal: design.captionGap,
      borderRadius: design.radiusMedium,
      backgroundColor: design.secondary,
      borderWidth: 1,
      borderColor: design.input,
    },
    solid: {
      backgroundColor: design.primary,
      borderColor: design.primary,
    },
    disabled: {
      opacity: design.disabledOpacity,
    },
    buttonWord: {
      color: design.foreground,
      fontSize: 13,
      fontWeight: '500',
    },
    solidWord: {
      color: design.primaryForeground,
    },
  })

  return styles
}

prepareStyles(describeEditorLooks)
