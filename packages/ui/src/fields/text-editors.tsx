import { type ReactNode, useState } from 'react'
import {
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import { type Design, drawFocusRing } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import type { SomeWords } from '../design/language'
import { useWords } from '../hooks/use-words'
import { Entrance, type EntrancePreset } from '../motion/entrance'
import { Text } from '../words-and-labels/text'
import {
  putLink,
  putPicture,
  readActiveFormats,
  removeLink,
  toggleLineFormat,
  toggleMark,
} from './text-editors-changes'
import { EditorField } from './text-editors-field'
import { type EditorButtonName, EditorIcon } from './text-editors-icon'
import type { EditorPicture } from './text-editors-letters'
import { EditorLinkForm } from './text-editors-link-form'
import type { CanShowPicture } from './text-editors-pictures'
import { TextEditorReading } from './text-editors-reading'
import {
  type EditorLevel,
  EditorShareContext,
  type EditorSize,
  type EditorToolbarMode,
  useEditorShare,
} from './text-editors-share'
import { type EditorWords, englishTextEditorsWords } from './text-editors-words'
import { useEditorWriting } from './use-editor-writing'

export type { EditorPicture } from './text-editors-letters'
export { TextEditorReading } from './text-editors-reading'
export type {
  EditorLevel,
  EditorSize,
  EditorToolbarMode,
} from './text-editors-share'
export type { EditorWords } from './text-editors-words'

interface TextEditorProps {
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

interface TextEditorSurfaceProps {
  style?: StyleProp<TextStyle>
}

interface TextEditorToolbarProps {
  style?: StyleProp<ViewStyle>
}

interface TextEditorTooltipProps {
  title: string
  hint: string
  style?: StyleProp<ViewStyle>
}

interface EditorButtonProps {
  name: EditorButtonName
}

interface ButtonGroupProps {
  names: readonly EditorButtonName[]
}

interface MousePress {
  preventDefault: () => void
}

export function TextEditor({
  children,
  words: passedWords,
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
}: TextEditorProps) {
  const styles = useStyles(createStyles)
  const words = useWords('textEditors', englishTextEditorsWords, passedWords)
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
          styles.root,
          isFocused && isReading == false && styles.rootFocused,
          style,
        ]}
      >
        {children}
      </Entrance>
    </EditorShareContext>
  )
}

export function TextEditorSurface({ style }: TextEditorSurfaceProps) {
  const styles = useStyles(createStyles)
  const share = useEditorShare()

  if (share.isReading) {
    return (
      <View style={[styles.surface, pickSurfaceLook(share.size, styles)]}>
        <TextEditorReading
          canShowPicture={share.canShowPicture}
          text={share.writing.text}
        />
      </View>
    )
  }

  return (
    <View style={styles.surface}>
      {share.isLinking && <EditorLinkForm />}
      <EditorField style={style} />
    </View>
  )
}

export function TextEditorToolbar({ style }: TextEditorToolbarProps) {
  const styles = useStyles(createStyles)
  const { level, canPickImage, isReading, toolbar } = useEditorShare()

  return (
    <View
      accessibilityRole="toolbar"
      style={[styles.toolbar, pickToolbarLook(toolbar, styles), style]}
    >
      <ButtonGroup names={MARK_BUTTONS[level]} />
      <ButtonGroup names={LIST_BUTTONS[level]} />

      {/* Without a picker in the app there is no picture button. */}
      {canPickImage && <ButtonGroup names={['link', 'image']} />}
      {canPickImage == false && <ButtonGroup names={['link']} />}

      {isReading && <ButtonGroup names={['undo', 'redo', 'write']} />}
      {isReading == false && <ButtonGroup names={['undo', 'redo', 'read']} />}
    </View>
  )
}

// On a narrow screen a whole group moves to the next line.
function ButtonGroup({ names }: ButtonGroupProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={styles.buttonGroup}>
      {names.map(function showButton(name) {
        return <EditorButton key={name} name={name} />
      })}
    </View>
  )
}

export function TextEditorTooltip({
  title,
  hint,
  style,
}: TextEditorTooltipProps) {
  const styles = useStyles(createStyles)
  const { activeFormats, words } = useEditorShare()
  const activeNames = activeFormats.map(function readName(format) {
    return words[format]
  })

  return (
    <View style={[styles.tooltip, style]}>
      <View style={styles.tooltipHeading}>
        <Text style={styles.tooltipTitle}>{title}</Text>
        <Text numberOfLines={1} style={styles.tooltipHint}>
          {activeNames.join(', ') || hint}
        </Text>
      </View>

      <TextEditorToolbar />
    </View>
  )
}

function EditorButton({ name }: EditorButtonProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const share = useEditorShare()
  const isActive = isButtonOn(name, share)
  const isDisabled = isButtonDisabled(name, share)
  const webEvents = { onMouseDown: keepFocusInField }

  function handlePress() {
    share.onPressButton(name)
  }

  function pickFaceLook({ pressed, hovered }: ButtonState) {
    return [
      styles.buttonFace,
      hovered && styles.buttonHovered,
      isActive && styles.buttonActive,
      pressed && styles.buttonPressed,
      isDisabled && styles.buttonDisabled,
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
      style={styles.button}
      onPress={handlePress}
      {...(Platform.OS == 'web' && webEvents)}
    >
      {function showFace(state) {
        return (
          <View style={pickFaceLook(state)}>
            <EditorIcon color={design.foreground} name={name} />
          </View>
        )
      }}
    </Pressable>
  )
}

interface ButtonState {
  pressed: boolean
  hovered?: boolean | undefined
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

const MARK_BUTTONS: Record<EditorLevel, readonly EditorButtonName[]> = {
  basic: ['heading', 'bold', 'italic'],
  advanced: ['heading', 'bold', 'italic', 'strike', 'code'],
}

const LIST_BUTTONS: Record<EditorLevel, readonly EditorButtonName[]> = {
  basic: ['bulletList', 'orderedList'],
  advanced: ['bulletList', 'orderedList', 'quote'],
}

function pickSurfaceLook(size: EditorSize, styles: Styles) {
  if (size == 'sm') {
    return styles.surfaceSmall
  }

  return styles.surfaceMedium
}

function pickToolbarLook(toolbar: EditorToolbarMode, styles: Styles) {
  switch (toolbar) {
    case 'static':
      return styles.toolbarStatic
    case 'floating':
      return styles.toolbarFloating
    case 'contextual':
      return null
  }
}

type Styles = ReturnType<typeof createStyles>

const TOUCH_SIZE = 44

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    // Without overflow hidden: with it an iPhone rebuilds the view when the ring
    // appears, and the field loses the keyboard at once.
    root: {
      width: '100%',
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.card,
    },
    rootFocused: {
      borderColor: design.focusRing,
      boxShadow: drawFocusRing(design),
    },
    surface: {
      flexGrow: 1,
      gap: 12,
      paddingHorizontal: 16,
      paddingVertical: 14,
    },
    surfaceSmall: {
      minHeight: 108,
    },
    surfaceMedium: {
      minHeight: 172,
    },
    toolbar: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      columnGap: 4,
    },
    toolbarStatic: {
      paddingHorizontal: 4,
      borderBottomWidth: 1,
      borderColor: design.border,
    },
    toolbarFloating: {
      maxWidth: '100%',
      alignSelf: 'center',
      marginHorizontal: 8,
      marginBottom: 12,
      paddingHorizontal: 4,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusPanel,
      borderCurve: 'continuous',
      backgroundColor: design.card,
      boxShadow: design.panelShadow,
    },
    buttonGroup: {
      flexDirection: 'row',
    },
    button: {
      width: TOUCH_SIZE,
      height: TOUCH_SIZE,
      alignItems: 'center',
      justifyContent: 'center',
    },
    buttonFace: {
      width: 34,
      height: 34,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
    },
    buttonHovered: {
      backgroundColor: design.accent,
    },
    buttonActive: {
      backgroundColor: design.secondary,
    },
    buttonPressed: {
      backgroundColor: design.secondaryPressed,
    },
    buttonDisabled: {
      backgroundColor: design.transparent,
      opacity: 0.35,
    },
    tooltip: {
      marginHorizontal: 8,
      marginTop: 8,
      paddingHorizontal: 4,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
      backgroundColor: design.card,
      boxShadow: design.panelShadow,
    },
    tooltipHeading: {
      flexDirection: 'row',
      alignItems: 'baseline',
      gap: 8,
      paddingHorizontal: 10,
      paddingTop: 10,
    },
    tooltipTitle: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
    },
    tooltipHint: {
      flex: 1,
      color: design.mutedForeground,
      fontSize: 12,
    },
  })

  return styles
}

prepareStyles(createStyles)
