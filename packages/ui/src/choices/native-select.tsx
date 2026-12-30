import { StyleSheet, View } from 'react-native'

import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { ChevronDownIcon } from '../icons/single/chevron-down-glyph'
import { Text } from '../words-and-labels/text'
import {
  NativeSelectList,
  type NativeSelectOptGroupProps,
  type NativeSelectOptionProps,
  type NativeSelectProps,
  NativeSelectRow,
  type NativeSelectSize,
} from './native-select-parts'

export type { NativeSelectSize } from './native-select-parts'

export function NativeSelect({ size = 'md', ...settings }: NativeSelectProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()

  return (
    <NativeSelectList
      {...settings}
      optionKind={NativeSelectOption}
      groupKind={NativeSelectOptGroup}
      anchorStyle={styles.anchor}
      triggerStyle={[
        styles.trigger,
        pickSizeLook(size, styles),
        settings.invalid && styles.invalidBorder,
        settings.disabled && styles.blocked,
      ]}
      chosenStyle={styles.chosen}
      sign={<ChevronDownIcon color={design.mutedForeground} width={16} />}
    />
  )
}

export function NativeSelectOption(settings: NativeSelectOptionProps) {
  const styles = useStyles(createStyles)

  return (
    <NativeSelectRow
      {...settings}
      selectedStyle={styles.rowSelected}
      wordsStyle={styles.optionWords}
    />
  )
}

export function NativeSelectOptGroup({
  label,
  children,
  style,
}: NativeSelectOptGroupProps) {
  const styles = useStyles(createStyles)

  return (
    <View style={[styles.group, style]}>
      <Text style={styles.groupLabel}>{label}</Text>
      {children}
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    anchor: {
      alignSelf: 'flex-start',
    },
    trigger: {
      flexDirection: 'row',
      alignItems: 'center',
      alignSelf: 'flex-start',
      justifyContent: 'space-between',
      gap: design.actionGap,
      borderWidth: 1,
      borderColor: design.input,
      borderRadius: design.radiusMedium,
      paddingHorizontal: design.fieldPaddingHorizontal,
      backgroundColor: design.background,
    },
    sizeSmall: {
      height: design.controlHeightSmall,
    },
    sizeDefault: {
      height: design.controlHeight,
    },
    invalidBorder: {
      borderColor: design.destructive,
    },
    blocked: {
      opacity: design.disabledOpacity,
    },
    chosen: {
      color: design.foreground,
      fontSize: design.labelSize,
    },
    group: {
      flexDirection: 'column',
    },
    groupLabel: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      paddingHorizontal: design.fieldPaddingHorizontal,
      paddingVertical: design.actionGap,
    },
    rowSelected: {
      backgroundColor: design.accent,
    },
    optionWords: {
      color: design.foreground,
      fontSize: design.labelSize,
    },
  })

  return styles
}

type Styles = ReturnType<typeof createStyles>

function pickSizeLook(size: NativeSelectSize, styles: Styles) {
  switch (size) {
    case 'sm':
      return styles.sizeSmall

    case 'md':
      return styles.sizeDefault
  }
}

prepareStyles(createStyles)
