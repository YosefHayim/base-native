import { createContext, type ReactNode, useContext, useState } from 'react'
import {
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  Text,
  TextInput,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'

import { Entrance, type EntrancePreset } from './entrance'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'

export type EditorSize = 'sm' | 'md'

export type EditorLevel = 'basic' | 'advanced'

export type EditorToolbarMode = 'static' | 'floating' | 'contextual'

export type EditorFormat =
  | 'bold'
  | 'italic'
  | 'underline'
  | 'color'
  | 'alignLeft'
  | 'alignCenter'
  | 'alignRight'
  | 'bulletList'
  | 'orderedList'
  | 'font'
  | 'link'
  | 'image'

export interface EditorLabels {
  bold: string
  italic: string
  underline: string
  color: string
  alignLeft: string
  alignCenter: string
  alignRight: string
  bulletList: string
  orderedList: string
  font: string
  link: string
  image: string
}

interface EditorShare {
  active: readonly EditorFormat[]
  labels: EditorLabels
  size: EditorSize
  level: EditorLevel
  toolbar: EditorToolbarMode
  value: string | undefined
  defaultValue: string | undefined
  onChangeText: ((typedText: string) => void) | undefined
  placeholder: string | undefined
  toggleFormat: (format: EditorFormat) => void
}

interface TextEditorProps {
  children: ReactNode
  labels: EditorLabels
  size?: EditorSize
  level?: EditorLevel
  toolbar?: EditorToolbarMode
  value?: string
  defaultValue?: string
  onChangeText?: (typedText: string) => void
  placeholder?: string
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface TextEditorWriting {
  accessibilityLabel?: string
  defaultValue?: string
  onChangeText?: (typedText: string) => void
  placeholder?: string
  value?: string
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

interface TextEditorButtonProps {
  format: EditorFormat
}

interface EditorIconProps {
  format: EditorFormat
  isActive: boolean
}

const editorShare = createContext<EditorShare | null>(null)

export function TextEditor({
  children,
  labels,
  size = 'md',
  level = 'basic',
  toolbar = 'static',
  value,
  defaultValue,
  onChangeText,
  placeholder,
  style,
  entrance = 'rise',
}: TextEditorProps) {
  const looks = useLooks(describeLooks)
  const [active, setActive] = useState<readonly EditorFormat[]>(
    function createInitialFormats() {
      return []
    },
  )

  function toggleFormat(format: EditorFormat) {
    setActive(function replaceFormats(current) {
      return nextEditorFormats(current, format)
    })
  }

  const share: EditorShare = {
    active,
    labels,
    size,
    level,
    toolbar,
    value,
    defaultValue,
    onChangeText,
    placeholder,
    toggleFormat,
  }

  return (
    <editorShare.Provider value={share}>
      <Entrance
        preset={entrance}
        style={[
          looks.root,
          pickEditorSizeLook(size, looks),
          pickRootToolbarLook(toolbar, looks),
          style,
        ]}
      >
        {children}
      </Entrance>
    </editorShare.Provider>
  )
}

export function TextEditorSurface({ style }: TextEditorSurfaceProps) {
  const looks = useLooks(describeLooks)
  const theme = useTheme()
  const share = useEditorShare()
  const textLook = readEditorTextStyle(share.active, theme)

  const withValue = includeEditorValue({}, share.value)
  const withDefault = includeEditorDefault(withValue, share.defaultValue)
  const withChange = includeEditorChange(withDefault, share.onChangeText)
  const withPlaceholder = includeEditorPlaceholder(
    withChange,
    share.placeholder,
  )
  const writing = includeEditorLabel(withPlaceholder, share.placeholder)

  return (
    <View style={looks.surface}>
      <TextInput
        accessibilityState={{ disabled: false }}
        multiline={true}
        placeholderTextColor={theme.mutedForeground}
        style={[
          looks.input,
          pickInputSizeLook(share.size, looks),
          pickInputToolbarLook(share.toolbar, looks),
          textLook,
          style,
        ]}
        textAlignVertical="top"
        {...writing}
      />
    </View>
  )
}

export function TextEditorToolbar({ style }: TextEditorToolbarProps) {
  const looks = useLooks(describeLooks)
  const share = useEditorShare()
  const actions = readEditorActions(share.level)
  const placementLook = pickToolbarPlacementLook(share.toolbar, looks)

  return (
    <View style={[looks.toolbar, placementLook, style]}>
      {actions.map(function showFormat(format) {
        return <TextEditorButton format={format} key={format} />
      })}
    </View>
  )
}

export function TextEditorTooltip({
  title,
  hint,
  style,
}: TextEditorTooltipProps) {
  const looks = useLooks(describeLooks)
  const share = useEditorShare()
  const activeName = readActiveFormatName(share.active, share.labels)

  return (
    <View style={[looks.tooltip, style]}>
      <View style={looks.tooltipHeading}>
        <Text style={looks.tooltipTitle}>{title}</Text>
        {activeName == null ? null : (
          <Text style={looks.tooltipActive}>{activeName}</Text>
        )}
      </View>

      <Text style={looks.tooltipHint}>{hint}</Text>
      <TextEditorToolbar style={looks.tooltipToolbar} />
    </View>
  )
}

function TextEditorButton({ format }: TextEditorButtonProps) {
  const looks = useLooks(describeLooks)
  const share = useEditorShare()
  const isActive = share.active.includes(format)

  function handlePress() {
    share.toggleFormat(format)
  }

  function pickPressedButtonLook({ pressed }: PressableStateCallbackType) {
    const activeLook = pickButtonLook(isActive, looks)

    if (pressed) {
      return [looks.button, activeLook, looks.buttonPressed]
    }

    return [looks.button, activeLook]
  }

  return (
    <Pressable
      accessibilityLabel={share.labels[format]}
      accessibilityRole="button"
      accessibilityState={{ selected: isActive }}
      onPress={handlePress}
      style={pickPressedButtonLook}
    >
      <EditorIcon format={format} isActive={isActive} />
    </Pressable>
  )
}

function EditorIcon({ format, isActive }: EditorIconProps) {
  const theme = useTheme()
  const paths = ICON_PATHS[format]
  const stroke = pickIconColor(isActive, theme)

  return (
    <Svg
      fill={FILL_NONE}
      height={ICON_SIZE}
      viewBox={VIEW_BOX}
      width={ICON_SIZE}
    >
      {paths.map(function showPath(d) {
        return (
          <Path
            d={d}
            key={d}
            stroke={stroke}
            strokeLinecap={ROUND_CAP}
            strokeLinejoin={ROUND_CAP}
            strokeWidth={ICON_STROKE}
          />
        )
      })}
    </Svg>
  )
}

const rootMinHeightSmall = 148
const rootMinHeightMedium = 224
const inputLineHeight = 22
const floatingBarSpace = 48

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    root: {
      width: '100%',
      gap: theme.actionGap,
      padding: theme.actionGap,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: theme.radiusLarge,
      backgroundColor: theme.card,
    },
    rootSmall: {
      minHeight: rootMinHeightSmall,
    },
    rootMedium: {
      minHeight: rootMinHeightMedium,
    },
    rootFloating: {
      paddingBottom: floatingBarSpace,
    },
    surface: {
      flexGrow: 1,
    },
    input: {
      width: '100%',
      flexGrow: 1,
      color: theme.foreground,
      fontSize: theme.bodySize,
      lineHeight: inputLineHeight,
      paddingVertical: 0,
      // Lines the words up with the icons, which sit this far inside their buttons.
      paddingHorizontal: 5,
    },
    inputSmall: {
      minHeight: 80,
    },
    inputMedium: {
      minHeight: 144,
    },
    inputFloating: {
      paddingBottom: 4,
    },
    toolbar: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      paddingVertical: 4,
      borderBottomWidth: 1,
      borderColor: theme.border,
    },
    toolbarStatic: {
      borderBottomWidth: 1,
      // Cancels the root padding, so the line runs from border to border.
      marginHorizontal: -theme.actionGap,
      paddingHorizontal: theme.actionGap,
    },
    toolbarFloating: {
      position: 'absolute',
      bottom: theme.actionGap,
      alignSelf: 'center',
      borderWidth: 1,
      borderBottomWidth: 1,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.secondary,
      paddingHorizontal: 6,
      elevation: 3,
      shadowColor: theme.foreground,
      shadowOpacity: 0.12,
      shadowRadius: 8,
    },
    toolbarContextual: {
      borderBottomWidth: 0,
      paddingVertical: 0,
    },
    button: {
      width: 26,
      height: 28,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 6,
    },
    buttonActive: {
      backgroundColor: theme.primary,
    },
    buttonPressed: {
      opacity: 0.6,
    },
    tooltip: {
      alignSelf: 'flex-start',
      maxWidth: '100%',
      gap: 4,
      paddingHorizontal: theme.actionGap,
      paddingVertical: 6,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: theme.radiusMedium,
      backgroundColor: theme.secondary,
    },
    tooltipHeading: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    tooltipTitle: {
      color: theme.foreground,
      fontSize: theme.labelSize,
      fontWeight: '600',
    },
    tooltipActive: {
      color: theme.primaryInk,
      fontSize: theme.labelSize,
    },
    tooltipHint: {
      color: theme.mutedForeground,
      fontSize: 12,
    },
    tooltipToolbar: {
      borderBottomWidth: 0,
      paddingVertical: 0,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

export function pickEditorMinHeight(size: EditorSize): number {
  const isSmall = size == 'sm'

  if (isSmall) {
    return rootMinHeightSmall
  }

  return rootMinHeightMedium
}

export function readEditorActions(level: EditorLevel): readonly EditorFormat[] {
  const isAdvanced = level == 'advanced'

  if (isAdvanced) {
    return ADVANCED_ACTIONS
  }

  return BASIC_ACTIONS
}

export function nextEditorFormats(
  active: readonly EditorFormat[],
  format: EditorFormat,
): readonly EditorFormat[] {
  const isActive = active.includes(format)

  if (isActive) {
    return active.filter(function dropFormat(item) {
      return item != format
    })
  }

  const kept = isEditorAlignment(format)
    ? active.filter(function dropOtherAlignments(item) {
        return isEditorAlignment(item) == false
      })
    : active

  return [...kept, format]
}

export function readEditorAlignment(
  active: readonly EditorFormat[],
): 'left' | 'center' | 'right' {
  const hasCenter = active.includes('alignCenter')
  const hasRight = active.includes('alignRight')

  if (hasCenter) {
    return 'center'
  }

  if (hasRight) {
    return 'right'
  }

  return 'left'
}

export function readEditorTextStyle(
  active: readonly EditorFormat[],
  theme: Theme,
): TextStyle {
  const isBold = active.includes('bold')
  const isItalic = active.includes('italic')
  const isUnderlined = active.includes('underline')
  const isColored = active.includes('color')
  const fontLook: TextStyle = active.includes('font')
    ? { fontFamily: MONO_FONT }
    : {}

  return {
    color: isColored ? theme.primaryInk : theme.foreground,
    fontStyle: isItalic ? 'italic' : 'normal',
    fontWeight: isBold ? '600' : '400',
    textAlign: readEditorAlignment(active),
    textDecorationLine: isUnderlined ? 'underline' : 'none',
    ...fontLook,
  }
}

// Leaving optional props off keeps React Native's TextInput uncontrolled.
function includeEditorValue(
  writing: TextEditorWriting,
  value: string | undefined,
): TextEditorWriting {
  if (value == null) {
    return writing
  }

  return { ...writing, value }
}

function includeEditorDefault(
  writing: TextEditorWriting,
  defaultValue: string | undefined,
): TextEditorWriting {
  if (defaultValue == null) {
    return writing
  }

  return { ...writing, defaultValue }
}

function includeEditorChange(
  writing: TextEditorWriting,
  onChangeText: ((typedText: string) => void) | undefined,
): TextEditorWriting {
  if (onChangeText == null) {
    return writing
  }

  return { ...writing, onChangeText }
}

function includeEditorPlaceholder(
  writing: TextEditorWriting,
  placeholder: string | undefined,
): TextEditorWriting {
  if (placeholder == null) {
    return writing
  }

  return { ...writing, placeholder }
}

function includeEditorLabel(
  writing: TextEditorWriting,
  label: string | undefined,
): TextEditorWriting {
  if (label == null) {
    return writing
  }

  return { ...writing, accessibilityLabel: label }
}

function pickEditorSizeLook(size: EditorSize, looks: Looks) {
  const isSmall = size == 'sm'

  if (isSmall) {
    return looks.rootSmall
  }

  return looks.rootMedium
}

function pickInputSizeLook(size: EditorSize, looks: Looks) {
  const isSmall = size == 'sm'

  if (isSmall) {
    return looks.inputSmall
  }

  return looks.inputMedium
}

function pickRootToolbarLook(toolbar: EditorToolbarMode, looks: Looks) {
  const isFloating = toolbar == 'floating'

  if (isFloating) {
    return looks.rootFloating
  }

  return null
}

function pickInputToolbarLook(toolbar: EditorToolbarMode, looks: Looks) {
  const isFloating = toolbar == 'floating'

  if (isFloating) {
    return looks.inputFloating
  }

  return null
}

function pickToolbarPlacementLook(toolbar: EditorToolbarMode, looks: Looks) {
  switch (toolbar) {
    case 'static':
      return looks.toolbarStatic
    case 'floating':
      return looks.toolbarFloating
    case 'contextual':
      return looks.toolbarContextual
  }
}

function pickButtonLook(isActive: boolean, looks: Looks) {
  if (isActive) {
    return looks.buttonActive
  }

  return null
}

function pickIconColor(isActive: boolean, theme: Theme) {
  if (isActive) {
    return theme.primaryForeground
  }

  return theme.foreground
}

function useEditorShare(): EditorShare {
  const share = useContext(editorShare)

  if (share == null) {
    throw new Error('Text editor parts must sit inside TextEditor')
  }

  return share
}

function isEditorAlignment(format: EditorFormat) {
  return ALIGNMENT_FORMATS.includes(format)
}

function readActiveFormatName(
  active: readonly EditorFormat[],
  labels: EditorLabels,
): string | null {
  const last = active.at(-1)

  if (last == null) {
    return null
  }

  return labels[last]
}

const FILL_NONE = 'none'
const ICON_SIZE = 16
const ICON_STROKE = 1.6
const MONO_FONT = 'monospace'
const ROUND_CAP = 'round'
const VIEW_BOX = '0 0 24 24'

const ALIGNMENT_FORMATS: readonly EditorFormat[] = [
  'alignLeft',
  'alignCenter',
  'alignRight',
]

const BASIC_ACTIONS: readonly EditorFormat[] = [
  'bold',
  'italic',
  'underline',
  'color',
  'alignLeft',
  'alignCenter',
  'alignRight',
  'bulletList',
  'orderedList',
]

const ADVANCED_ACTIONS: readonly EditorFormat[] = [
  ...BASIC_ACTIONS,
  'font',
  'link',
  'image',
]

const ICON_PATHS: Record<EditorFormat, readonly string[]> = {
  bold: ['M6 4h5a3 3 0 0 1 0 6H6V4Z', 'M6 10h6a3.5 3.5 0 0 1 0 7H6v-7Z'],
  italic: ['M10 4h7', 'M7 20h7', 'M14 4 10 20'],
  underline: ['M6 4v7a4 4 0 0 0 8 0V4', 'M4 20h12'],
  color: ['M4 19 10 4l6 15', 'M6 14h8', 'M4 21h16'],
  alignLeft: ['M4 5h16', 'M4 10h10', 'M4 15h16', 'M4 20h10'],
  alignCenter: ['M4 5h16', 'M7 10h10', 'M4 15h16', 'M7 20h10'],
  alignRight: ['M4 5h16', 'M10 10h10', 'M4 15h16', 'M10 20h10'],
  bulletList: [
    'M4 5h.01',
    'M4 12h.01',
    'M4 19h.01',
    'M9 5h11',
    'M9 12h11',
    'M9 19h11',
  ],
  orderedList: [
    'M4 4h2v4',
    'M4 8h4',
    'M9 5h11',
    'M4 11h2v5H4v2h3',
    'M9 13h11',
    'M4 18h2l-2 3h2',
    'M9 20h11',
  ],
  font: ['M4 20 10 4l6 16', 'M6 14h8'],
  link: ['M9 15l6-6', 'M7 17a4 4 0 0 1 0-6l2-2', 'M17 7a4 4 0 0 1 0 6l-2 2'],
  image: ['M3 5h18v14H3z', 'M3 16l5-5 4 4 3-3 6 6', 'M16 9h.01'],
}

prepareLooks(describeLooks)
