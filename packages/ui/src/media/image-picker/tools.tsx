import { Pressable, StyleSheet, View } from 'react-native'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { scrollsUpAndDown } from '../../device/web-touches'
import {
  type MarkerChoices,
  useMarkerChoices,
} from '../../hooks/use-marker-choices'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { useSelectionMotion } from '../../hooks/use-selection-motion'
import { MovingMarker } from '../../motion/moving-marker'
import { Text } from '../../words-and-labels/text/text'
import {
  PHOTO_TOOLS,
  type PhotoAmounts,
  type PhotoTool,
  writeAmount,
} from './amounts'

interface PhotoToolsProps {
  tool: PhotoTool | null
  amounts: PhotoAmounts
  toolLabels: Record<PhotoTool, string>
  disabled: boolean
  onToolPress: (tool: PhotoTool) => void
}

interface ToolChoiceProps {
  tool: PhotoTool
  label: string
  amount: number
  isChosen: boolean
  disabled: boolean
  marker: MarkerChoices
}

// Every tool carries its own amount, so all that was changed is seen at once.
export function PhotoTools({
  tool,
  amounts,
  toolLabels,
  disabled,
  onToolPress,
}: PhotoToolsProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const isRightToLeft = useRightToLeft()
  const canCarryMarker = useSelectionMotion() == 'liquid' && disabled == false

  function pressTool(name: string) {
    const pressedTool = PHOTO_TOOLS.find(function hasName(knownTool) {
      return knownTool == name
    })

    if (pressedTool != null) {
      onToolPress(pressedTool)
    }
  }

  const marker = useMarkerChoices({ value: tool, onChoose: pressTool })

  // The other direction puts every tool in a new place, and a browser only
  // reports a new size. Drawn anew, they are all measured again.
  return (
    <View
      accessibilityRole="toolbar"
      key={String(isRightToLeft)}
      style={[styles.track, scrollsUpAndDown]}
      {...(canCarryMarker && marker.touches)}
    >
      {marker.goal != null && (
        <MovingMarker
          goal={marker.goal}
          onMove={marker.followMarker}
          radius={design.radiusMedium}
          thickness={marker.thickness}
        />
      )}

      {PHOTO_TOOLS.map(function showTool(knownTool) {
        return (
          <ToolChoice
            amount={amounts[knownTool]}
            disabled={disabled}
            isChosen={knownTool == tool}
            key={knownTool}
            label={toolLabels[knownTool]}
            marker={marker}
            tool={knownTool}
          />
        )
      })}
    </View>
  )
}

function ToolChoice({
  tool,
  label,
  amount,
  isChosen,
  disabled,
  marker,
}: ToolChoiceProps) {
  const styles = useStyles(createStyles)
  const isUnderMarker = marker.shownValue == tool

  return (
    <Pressable
      accessibilityLabel={`${label} ${writeAmount(amount)}`}
      accessibilityRole="button"
      aria-selected={isChosen}
      aria-disabled={disabled}
      aria-pressed={isChosen}
      disabled={disabled}
      style={styles.tool}
      {...marker.readChoiceEvents(tool)}
    >
      <Text
        maxFontSizeMultiplier={1.3}
        numberOfLines={1}
        style={[styles.toolName, isUnderMarker && styles.chosenToolName]}
      >
        {label}
      </Text>
      <Text
        maxFontSizeMultiplier={1.3}
        style={[styles.toolAmount, amount != 0 && styles.changedAmount]}
      >
        {writeAmount(amount)}
      </Text>
    </Pressable>
  )
}

const TRACK_PADDING = 3

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    track: {
      flexDirection: 'row',
      padding: TRACK_PADDING,
      borderRadius: design.radiusMedium + TRACK_PADDING,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    tool: {
      // A longer word gets more room, so all four fit on the narrowest phone.
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: 'auto',
      minWidth: 44,
      minHeight: 48,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusMedium,
      userSelect: 'none',
    },
    toolName: {
      color: design.mutedForeground,
      fontSize: 13,
      fontWeight: '500',
      lineHeight: 17,
    },
    chosenToolName: {
      color: design.foreground,
    },
    toolAmount: {
      color: design.mutedForeground,
      fontSize: 12,
      fontVariant: ['tabular-nums'],
      lineHeight: 16,
    },
    changedAmount: {
      color: design.foreground,
      fontWeight: '500',
    },
  })

  return styles
}

prepareStyles(createStyles)
