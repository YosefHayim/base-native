// How a text editor works. How it looks is in text-editors.tsx.
import { type ReactNode, useState } from 'react'
import {
  Platform,
  Pressable,
  type StyleProp,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import type { SomeWords } from '../design/language'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import {
  putLink,
  putPicture,
  readActiveFormats,
  removeLink,
  toggleLineFormat,
  toggleMark,
} from './text-editors-changes'
import { type EditorButtonName, EditorIcon } from './text-editors-icon'
import type { EditorPicture } from './text-editors-letters'
import type { CanShowPicture } from './text-editors-pictures'
import {
  type EditorLevel,
  EditorShareContext,
  type EditorSize,
  type EditorToolbarMode,
  useEditorShare,
} from './text-editors-share'
import { type EditorWords, englishTextEditorsWords } from './text-editors-words'
import { useEditorWriting } from './use-editor-writing'

export interface TextEditorProps {
  children: ReactNode
  words?: SomeWords<EditorWords>
  size?: EditorSize
  level?: EditorLevel
  toolbar?: EditorToolbarMode
  value?: string
  defaultValue?: string
  onChangeText?: (text: string) => void
  // Opens the app's own picker. Null when nothing was chosen.
  onPickImage?: () => Promise<EditorPicture | null>
  canShowPicture?: CanShowPicture
  placeholder?: string
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface EditorBoxProps {
  settings: TextEditorProps
  boxStyle: StyleProp<ViewStyle>
  focusedStyle: StyleProp<ViewStyle>
}

export interface EditorButtonLooks {
  style: StyleProp<ViewStyle>
  faceStyle: StyleProp<ViewStyle>
  hoveredStyle: StyleProp<ViewStyle>
  activeStyle: StyleProp<ViewStyle>
  pressedStyle: StyleProp<ViewStyle>
  disabledStyle: StyleProp<ViewStyle>
  iconColor: string
}

interface EditorButtonProps extends EditorButtonLooks {
  name: EditorButtonName
}

interface ButtonState {
  pressed: boolean
  hovered?: boolean | undefined
}

interface MousePress {
  preventDefault: () => void
}

type ButtonShare = Pick<
  ReturnType<typeof useEditorShare>,
  | 'activeFormats'
  | 'canUndo'
  | 'canRedo'
  | 'isLinking'
  | 'isPickingImage'
  | 'isReading'
>

export interface TextEditorStyleProps {
  style?: StyleProp<TextStyle>
}

export function EditorBox({
  settings,
  boxStyle,
  focusedStyle,
}: EditorBoxProps) {
  const {
    children,
    size = 'md',
    level = 'basic',
    toolbar = 'static',
    value,
    defaultValue = '',
    onChangeText,
    onPickImage,
    canShowPicture,
    placeholder,
    style,
    entrance,
  } = settings
  const words = useWords('textEditors', englishTextEditorsWords, settings.words)
  const editing = useEditorWriting({ value, defaultValue, onChangeText })
  const [isReading, setIsReading] = useState(false)
  const [isLinking, setIsLinking] = useState(false)
  const [isPickingImage, setIsPickingImage] = useState(false)
  const [isFocused, setIsFocused] = useState(false)

  async function pickImage() {
    if (onPickImage == null) {
      return
    }

    setIsPickingImage(true)

    try {
      const picture = await onPickImage()

      if (picture != null) {
        editing.change(function addPicture(writing) {
          return putPicture(writing, picture)
        })
      }
    } finally {
      setIsPickingImage(false)
    }
  }

  function pressButton(name: EditorButtonName) {
    switch (name) {
      case 'read':
        setIsLinking(false)
        setIsReading(true)
        // A field that goes away doesn’t say that it lost the focus.
        setIsFocused(false)
        return
      case 'write':
        setIsReading(false)
        return
      case 'undo':
        editing.stepBack()
        return
      case 'redo':
        editing.stepForward()
        return
      case 'link':
        setIsLinking(isLinking == false)
        return
      case 'image':
        pickImage()
        return
      case 'bold':
      case 'italic':
      case 'strike':
      case 'code':
        editing.change(function changeMark(writing) {
          return toggleMark(writing, name)
        })
        return
      default:
        editing.change(function changeLines(writing) {
          return toggleLineFormat(writing, name)
        })
    }
  }

  function addLink(address: string) {
    setIsLinking(false)
    editing.change(function linkWords(writing) {
      return putLink(writing, address)
    })
  }

  function takeLinkOff() {
    setIsLinking(false)
    editing.change(removeLink)
  }

  function closeLink() {
    setIsLinking(false)
    editing.change(function keepWriting(writing) {
      return writing
    })
  }

  return (
    <EditorShareContext
      value={{
        words: words,
        size,
        level,
        toolbar,
        placeholder,
        fieldRef: editing.fieldRef,
        writing: editing.writing,
        placedChoice: editing.placedChoice,
        activeFormats: readActiveFormats(editing.writing),
        canUndo: editing.canUndo,
        canRedo: editing.canRedo,
        canPickImage: onPickImage != null,
        canShowPicture,
        isPickingImage,
        isReading,
        isLinking,
        onChange: editing.handleChange,
        onSelectionChange: editing.handleSelectionChange,
        onPressButton: pressButton,
        onAddLink: addLink,
        onRemoveLink: takeLinkOff,
        onCloseLink: closeLink,
        onFocusChange: setIsFocused,
      }}
    >
      <Entrance
        preset={entrance}
        style={[
          boxStyle,
          isFocused && isReading == false && focusedStyle,
          style,
        ]}
      >
        {children}
      </Entrance>
    </EditorShareContext>
  )
}

export function EditorButton({
  name,
  style,
  faceStyle,
  hoveredStyle,
  activeStyle,
  pressedStyle,
  disabledStyle,
  iconColor,
}: EditorButtonProps) {
  const share = useEditorShare()
  const isActive = isButtonOn(name, share)
  const isDisabled = isButtonDisabled(name, share)
  const webEvents = { onMouseDown: keepFocusInField }

  function handlePress() {
    share.onPressButton(name)
  }

  function pickFaceLook({ pressed, hovered }: ButtonState) {
    return [
      faceStyle,
      hovered && hoveredStyle,
      isActive && activeStyle,
      pressed && pressedStyle,
      isDisabled && disabledStyle,
    ]
  }

  return (
    <Pressable
      accessibilityLabel={share.words[name]}
      accessibilityRole="button"
      aria-disabled={isDisabled}
      aria-selected={isActive}
      aria-pressed={isActive}
      disabled={isDisabled}
      style={style}
      onPress={handlePress}
      {...(Platform.OS == 'web' && webEvents)}
    >
      {function showFace(state) {
        return (
          <View style={pickFaceLook(state)}>
            <EditorIcon color={iconColor} name={name} />
          </View>
        )
      }}
    </Pressable>
  )
}

function isButtonOn(name: EditorButtonName, share: ButtonShare): boolean {
  if (share.isReading) {
    return name == 'write'
  }

  if (name == 'link' && share.isLinking) {
    return true
  }

  return share.activeFormats.some(function isActive(format) {
    return format == name
  })
}

function isButtonDisabled(name: EditorButtonName, share: ButtonShare): boolean {
  if (share.isReading) {
    return name != 'write'
  }

  switch (name) {
    case 'undo':
      return share.canUndo == false
    case 'redo':
      return share.canRedo == false
    case 'image':
      return share.isPickingImage
    default:
      return false
  }
}

// A press with the mouse would take the caret out of the field.
function keepFocusInField(press: MousePress) {
  press.preventDefault()
}
