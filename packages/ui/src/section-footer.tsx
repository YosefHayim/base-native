import type { ReactNode } from 'react'
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import { Entrance, type EntrancePreset } from './entrance'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'

interface SectionFooterRootProps {
  children: ReactNode
  isCard?: boolean
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
}

interface SectionFooterActionsProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

function SectionFooterRoot({
  children,
  isCard = false,
  style,
  entrance = 'rise',
}: SectionFooterRootProps) {
  const looks = useLooks(describeLooks)
  const rootLook = pickRootLook(isCard, style, looks)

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

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    fill: {
      width: '100%',
    },
    root: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: theme.dialogGap,
      width: '100%',
      borderTopWidth: footerBorderWidth,
      borderTopColor: theme.border,
    },
    pagePadding: {
      paddingTop: theme.dialogGap,
    },
    cardPadding: {
      paddingHorizontal: theme.dialogPadding,
      paddingVertical: theme.dialogPadding,
    },
    actions: {
      flex: actionsFlex,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'flex-end',
      gap: theme.actionGap,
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
