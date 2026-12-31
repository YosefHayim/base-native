import { useState } from 'react'
import {
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  type TextInputKeyPressEvent,
  View,
} from 'react-native'
import {
  type Design,
  drawFocusRing,
  TOUCH_SIDE,
} from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { useFieldFocus } from '../../hooks/use-field-focus'
import { Icon, type IconName } from '../../icons/icon/icon'
import { Text, TextInput } from '../../words-and-labels/text/text'
import { readAddress, readChosenLink } from './changes'
import { useEditorShare } from './share'

interface FormButtonProps {
  icon: IconName
  label: string
  onPress: () => void
}

// Asks where the chosen words should lead.
export function EditorLinkForm() {
  const styles = useStyles(createStyles)
  const { isFocused, enterField, leaveField } = useFieldFocus()
  const design = useDesign()
  const { writing, words, onAddLink, onRemoveLink, onCloseLink } =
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
    <View style={styles.form}>
      {chosenWords != '' && (
        <Text numberOfLines={1} style={styles.chosenWords}>
          {chosenWords}
        </Text>
      )}

      <View
        style={[
          styles.row,
          isFocused && styles.rowFocused,
          isWrong && styles.rowWrong,
        ]}
      >
        <TextInput
          accessibilityLabel={words.address}
          aria-invalid={isWrong}
          autoCapitalize="none"
          autoCorrect={false}
          autoFocus={true}
          inputMode="url"
          placeholder={words.address}
          placeholderTextColor={design.mutedForeground}
          returnKeyType="done"
          selectTextOnFocus={true}
          style={styles.input}
          submitBehavior="submit"
          value={typedAddress}
          onBlur={leaveField}
          onFocus={enterField}
          onChangeText={handleTyping}
          onKeyPress={closeOnEscape}
          onSubmitEditing={addLink}
        />

        {oldAddress != null && (
          <FormButton
            icon="delete"
            label={words.removeLink}
            onPress={onRemoveLink}
          />
        )}
        <FormButton
          icon="close"
          label={words.closeLink}
          onPress={onCloseLink}
        />
        <FormButton icon="check" label={words.addLink} onPress={addLink} />
      </View>

      <View accessibilityLiveRegion="polite">
        {isWrong && <Text style={styles.problem}>{words.wrongAddress}</Text>}
      </View>
    </View>
  )
}

function FormButton({ icon, label, onPress }: FormButtonProps) {
  const styles = useStyles(createStyles)

  function pickButtonLook({ pressed }: PressableStateCallbackType) {
    return [styles.button, pressed && styles.buttonPressed]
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

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    form: {
      gap: 6,
    },
    chosenWords: {
      paddingHorizontal: 2,
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: Math.round(design.labelSize * 1.4),
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: design.input,
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
      backgroundColor: design.background,
    },
    rowFocused: {
      borderColor: design.focusRing,
      boxShadow: drawFocusRing(design),
    },
    rowWrong: {
      borderColor: design.destructive,
    },
    input: {
      flex: 1,
      minWidth: 0,
      height: TOUCH_SIDE,
      paddingStart: 12,
      color: design.foreground,
      fontSize: 16,
      outlineStyle: 'solid',
      outlineWidth: 0,
    },
    button: {
      width: TOUCH_SIDE,
      height: TOUCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
    },
    buttonPressed: {
      opacity: 0.5,
    },
    problem: {
      color: design.destructiveInk,
      fontSize: design.labelSize,
      lineHeight: Math.round(design.labelSize * 1.4),
    },
  })

  return styles
}

prepareStyles(createStyles)
