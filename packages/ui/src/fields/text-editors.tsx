import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import { drawFocusRing } from '../design/design'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { Text } from '../words-and-labels/text'
import { EditorField } from './text-editors-field'
import type { EditorButtonName } from './text-editors-icon'
import { EditorLinkForm } from './text-editors-link-form'
import {
  EditorBox,
  EditorButton,
  type TextEditorProps,
  type TextEditorStyleProps,
} from './text-editors-parts'
import { TextEditorReading } from './text-editors-reading'
import { type EditorLevel, useEditorShare } from './text-editors-share'

export type { EditorPicture } from './text-editors-letters'
export { TextEditorReading } from './text-editors-reading'
export type {
  EditorLevel,
  EditorSize,
  EditorToolbarMode,
} from './text-editors-share'
export type { EditorWords } from './text-editors-words'

interface TextEditorToolbarProps {
  style?: StyleProp<ViewStyle>
}

interface TextEditorTooltipProps {
  title: string
  hint: string
  style?: StyleProp<ViewStyle>
}

export function TextEditor(settings: TextEditorProps) {
  const styles = useStyles(createStyles)

  return (
    <EditorBox
      settings={settings}
      boxStyle={styles.root}
      focusedStyle={styles.rootFocused}
    />
  )
}

export function TextEditorSurface({ style }: TextEditorStyleProps) {
  const styles = useStyles(createStyles)
  const share = useEditorShare()

  if (share.isReading) {
    let sizeStyle: ViewStyle = styles.surfaceMedium

    if (share.size == 'sm') {
      sizeStyle = styles.surfaceSmall
    }

    return (
      <View style={[styles.surface, sizeStyle]}>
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
  const toolbarStyles = {
    static: styles.toolbarStatic,
    floating: styles.toolbarFloating,
    contextual: null,
  }

  return (
    <View
      accessibilityRole="toolbar"
      style={[styles.toolbar, toolbarStyles[toolbar], style]}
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
function ButtonGroup({ names }: { names: readonly EditorButtonName[] }) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <View style={styles.buttonGroup}>
      {names.map(function showButton(name) {
        return (
          <EditorButton
            key={name}
            name={name}
            style={styles.button}
            faceStyle={styles.buttonFace}
            hoveredStyle={styles.buttonHovered}
            activeStyle={styles.buttonActive}
            pressedStyle={styles.buttonPressed}
            disabledStyle={styles.buttonDisabled}
            iconColor={design.foreground}
          />
        )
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

const MARK_BUTTONS: Record<EditorLevel, readonly EditorButtonName[]> = {
  basic: ['heading', 'bold', 'italic'],
  advanced: ['heading', 'bold', 'italic', 'strike', 'code'],
}

const LIST_BUTTONS: Record<EditorLevel, readonly EditorButtonName[]> = {
  basic: ['bulletList', 'orderedList'],
  advanced: ['bulletList', 'orderedList', 'quote'],
}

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
