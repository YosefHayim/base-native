import type { ReactNode, Ref } from 'react'
import { StyleSheet, View, type ViewInstance } from 'react-native'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { Icon, type IconName } from '../../icons/icon/icon'
import { Text } from '../../words-and-labels/text/text'

export type MorphButtonVariant =
  'primary' | 'secondary' | 'outline' | 'destructive'

export type MorphButtonSize = 'sm' | 'md' | 'lg'

// Icon shows only the icon. The label is then said, and it's the title.
export type MorphButtonLayout = 'label' | 'icon'

export interface MorphButtonLook {
  label: string
  icon: IconName | undefined
  variant: MorphButtonVariant
  size: MorphButtonSize
  layout: MorphButtonLayout
}

interface MorphButtonFaceProps extends MorphButtonLook {
  labelRef?: Ref<ViewInstance>
  isLabelHidden?: boolean
}

interface TitleWordsProps {
  children: ReactNode
  color: string
}

// The icon and the words of the button. The page draws them once, and the
// growing plate a second time in the same place.
export function MorphButtonFace({
  label,
  icon,
  variant,
  size,
  layout,
  labelRef,
  isLabelHidden = false,
}: MorphButtonFaceProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  const ink = pickInk(variant, design)
  const { height, padding } = pickSize(size, design)
  const isIconOnly = layout == 'icon'
  let paddingHorizontal = padding

  if (isIconOnly) {
    paddingHorizontal = 0
  }

  return (
    <View
      style={[
        styles.face,
        { height, minWidth: height, paddingHorizontal },
        icon != null && isIconOnly == false && styles.faceWithIcon,
      ]}
    >
      {icon != null && (
        <Icon color={ink} height={ICON_SIDE} name={icon} width={ICON_SIDE} />
      )}

      {isIconOnly == false && (
        <View
          collapsable={false}
          ref={labelRef}
          style={isLabelHidden && styles.hidden}
        >
          <Text numberOfLines={1} style={[styles.label, { color: ink }]}>
            {label}
          </Text>
        </View>
      )}
    </View>
  )
}

// The same letters as the label, only larger, so one can grow into the other.
export function MorphTitleWords({ children, color }: TitleWordsProps) {
  const styles = useStyles(createStyles)

  return <Text style={[styles.title, { color }]}>{children}</Text>
}

export function pickPlateColor(
  variant: MorphButtonVariant,
  design: Design,
): string {
  switch (variant) {
    case 'primary':
      return design.primary

    case 'secondary':
      return design.secondary

    case 'outline':
      return design.background

    case 'destructive':
      return design.destructive
  }
}

export function pickPressedColor(
  variant: MorphButtonVariant,
  design: Design,
): string {
  switch (variant) {
    case 'primary':
      return design.primaryPressed

    case 'secondary':
      return design.secondaryPressed

    case 'outline':
      return design.accent

    case 'destructive':
      return design.destructivePressed
  }
}

export function pickInk(variant: MorphButtonVariant, design: Design): string {
  switch (variant) {
    case 'primary':
      return design.primaryForeground

    case 'secondary':
      return design.secondaryForeground

    case 'outline':
      return design.foreground

    case 'destructive':
      return design.destructiveForeground
  }
}

function pickSize(size: MorphButtonSize, design: Design) {
  switch (size) {
    case 'sm':
      return {
        height: design.controlHeightSmall,
        padding: design.buttonPaddingSmall,
      }

    case 'md':
      return {
        height: design.controlHeight,
        padding: design.buttonPaddingHorizontal,
      }

    case 'lg':
      return {
        height: design.controlHeightLarge,
        padding: design.buttonPaddingLarge,
      }
  }
}

const ICON_SIDE = 16
const LINE_SHARE = 1.4

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    face: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: design.actionGap,
    },
    // An icon looks lighter than words, so its side gets a little less room.
    faceWithIcon: {
      paddingStart: design.buttonPaddingSmall,
    },
    hidden: {
      opacity: 0,
    },
    label: {
      fontSize: design.labelSize,
      fontWeight: '500',
      lineHeight: design.labelSize * LINE_SHARE,
    },
    title: {
      fontSize: design.titleSize,
      fontWeight: '600',
      lineHeight: design.titleSize * LINE_SHARE,
    },
  })

  return styles
}

prepareStyles(createStyles)
