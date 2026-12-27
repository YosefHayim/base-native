import type { ReactNode } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'
import type { Design } from './design'
import { prepareLooks, useLooks } from './design-provider'
import { Entrance, type EntrancePreset } from './entrance'

interface SectionFooterRootProps {
  children: ReactNode
  card?: boolean
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface SectionFooterActionsProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

function SectionFooterRoot({
  children,
  card = false,
  style,
  entrance,
}: SectionFooterRootProps) {
  const looks = useLooks(describeLooks)
  const rootLook = pickRootLook(card, style, looks)

  return (
    <Entrance preset={entrance} style={looks.fill}>
      <View style={rootLook}>{children}</View>
    </Entrance>
  )
}

function SectionFooterActions({ children, style }: SectionFooterActionsProps) {
  const looks = useLooks(describeLooks)

  return <View style={[looks.actions, style]}>{children}</View>
}

const footerBorderWidth = 1
const actionsFlex = 1

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    fill: {
      width: '100%',
    },
    root: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.dialogGap,
      width: '100%',
      borderTopWidth: footerBorderWidth,
      borderTopColor: design.border,
    },
    pagePadding: {
      paddingTop: design.dialogGap,
    },
    cardPadding: {
      paddingHorizontal: design.dialogPadding,
      paddingVertical: design.dialogPadding,
    },
    actions: {
      flex: actionsFlex,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
      gap: design.actionGap,
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

function pickRootLook(
  isCard: boolean,
  style: StyleProp<ViewStyle> | undefined,
  looks: Looks,
) {
  const isInsideCard = isCard

  if (isInsideCard) {
    return [looks.root, looks.cardPadding, style]
  }

  return [looks.root, looks.pagePadding, style]
}

export const SectionFooter = {
  Root: SectionFooterRoot,
  Actions: SectionFooterActions,
} as const

prepareLooks(describeLooks)
