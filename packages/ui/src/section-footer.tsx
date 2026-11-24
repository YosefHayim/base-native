import type { ReactNode } from 'react'
import {
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'

import { theme } from './theme'

const footerBorderWidth = 1
const actionsFlex = 1

const looks = StyleSheet.create({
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

interface SectionFooterRootProps {
  children: ReactNode
  isCard?: boolean
  style?: StyleProp<ViewStyle>
}

interface SectionFooterActionsProps {
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

function pickRootLook(
  isCard: boolean,
  style: StyleProp<ViewStyle> | undefined,
) {
  const isInsideCard = isCard

  if (isInsideCard) {
    return [looks.root, looks.cardPadding, style]
  }

  return [looks.root, looks.pagePadding, style]
}

function SectionFooterRoot({
  children,
  isCard = false,
  style,
}: SectionFooterRootProps) {
  const rootLook = pickRootLook(isCard, style)

  return <View style={rootLook}>{children}</View>
}

function SectionFooterActions({ children, style }: SectionFooterActionsProps) {
  return <View style={[looks.actions, style]}>{children}</View>
}

export const SectionFooter = {
  Root: SectionFooterRoot,
  Actions: SectionFooterActions,
} as const
