import { useState } from 'react'
import {
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  type TextInputKeyPressEvent,
  View,
} from 'react-native'
import { Icon, type IconName } from './icon'
import { Text, TextInput } from './text'
import { readAddress, readChosenLink } from './text-editors-changes'
import { useEditorShare } from './text-editors-share'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'

interface FormButtonProps {
  icon: IconName
  label: string
  onPress: () => void
}

// Asks where the chosen words should lead.
export function EditorLinkForm() {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const { writing, labels, onAddLink, onRemoveLink, onCloseLink } =
    useEditorShare()
  const oldAddress = readChosenLink(writing)
  const chosenWords = writing.text.slice(writing.start, writing.end).trim()
  const [typedAddress, setTypedAddress] = useState(oldAddress ?? '')
  const [isWrong, setIsWrong] = useState(false)

  function handleTyping(typedText: string) {
    setTypedAddress(typedText)
    setIsWrong(false)
  }

  function addLink() {
    const address = readAddress(typedAddress)

    if (address == null) {
      setIsWrong(true)
      return
    }

    onAddLink(address)
  }

  function closeOnEscape(event: TextInputKeyPressEvent) {
    if (event.nativeEvent.key == 'Escape') {
      onCloseLink()
    }
  }

  return (
    <View style={looks.form}>
      {chosenWords != '' && (
        <Text numberOfLines={1} style={looks.chosenWords}>
          {chosenWords}
        </Text>
      )}

      <View style={[looks.row, isWrong && looks.rowWrong]}>
        <TextInput
          accessibilityLabel={labels.address}
          aria-invalid={isWrong}
          autoCapitalize="none"
          autoCorrect={false}
          autoFocus={true}
          inputMode="url"
          placeholder={labels.address}
          placeholderTextColor={theme.mutedForeground}
          returnKeyType="done"
          selectTextOnFocus={true}
          style={looks.input}
          submitBehavior="submit"
          value={typedAddress}
          onChangeText={handleTyping}
          onKeyPress={closeOnEscape}
          onSubmitEditing={addLink}
        />

        {oldAddress != null && (
          <FormButton
            icon="delete"
            label={labels.removeLink}
            onPress={onRemoveLink}
          />
        )}
        <FormButton
          icon="close"
          label={labels.closeLink}
          onPress={onCloseLink}
        />
        <FormButton icon="check" label={labels.addLink} onPress={addLink} />
      </View>

      <View accessibilityLiveRegion="polite">
        {isWrong && <Text style={looks.problem}>{labels.wrongAddress}</Text>}
      </View>
    </View>
  )
}

function FormButton({ icon, label, onPress }: FormButtonProps) {
  const looks = useLooks(describeLooks)

  function pickButtonLook({ pressed }: PressableStateCallbackType) {
    return [looks.button, pressed && looks.buttonPressed]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      style={pickButtonLook}
      onPress={onPress}
    >
      <Icon height={18} name={icon} width={18} />
    </Pressable>
  )
}

const TOUCH_SIZE = 44

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    form: {
      gap: 6,
    },
    chosenWords: {
      paddingHorizontal: 2,
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
      lineHeight: Math.round(theme.labelSize * 1.4),
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: theme.input,
      borderRadius: theme.radiusMedium,
      borderCurve: 'continuous',
      backgroundColor: theme.background,
    },
    rowWrong: {
      borderColor: theme.destructive,
    },
    input: {
      flex: 1,
      minWidth: 0,
      height: TOUCH_SIZE,
      paddingStart: 12,
      color: theme.foreground,
      fontSize: 16,
      outlineStyle: 'solid',
      outlineWidth: 0,
    },
    button: {
      width: TOUCH_SIZE,
      height: TOUCH_SIZE,
      alignItems: 'center',
      justifyContent: 'center',
    },
    buttonPressed: {
      opacity: 0.5,
    },
    problem: {
      color: theme.destructive,
      fontSize: theme.labelSize,
      lineHeight: Math.round(theme.labelSize * 1.4),
    },
  })

  return looks
}

prepareLooks(describeLooks)
