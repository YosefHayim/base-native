import type { ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Avatar } from 'touchmade/avatar'
import { design } from 'touchmade/design'
import { Icon, type IconName } from 'touchmade/icon'
import { ScreenFrame } from 'touchmade/screen-frame'

// Room for the time and the camera above, and for the home line below.
export const phoneInsets = { top: 58, bottom: 26 }

// What the text of a screen takes of its width.
export const PAGE_WIDTH = 282

interface AppPageProps {
  title: string
  line?: string
  footer?: ReactNode
  action?: ReactNode
  children: ReactNode
  onBack?: () => void
}

export function AppPage({
  title,
  line,
  footer,
  action,
  children,
  onBack,
}: AppPageProps) {
  return (
    <ScreenFrame
      action={action}
      footer={footer}
      insets={phoneInsets}
      line={line}
      title={title}
      onBack={onBack}
    >
      <View style={styles.content}>{children}</View>
    </ScreenFrame>
  )
}

interface FactLineProps {
  label: string
  text: string
  isStrong?: boolean
}

export function FactLine({ label, text, isStrong = false }: FactLineProps) {
  return (
    <View style={styles.fact}>
      <Text style={styles.factLabel}>{label}</Text>
      <Text
        numberOfLines={1}
        style={[styles.factText, isStrong && styles.strongFact]}
      >
        {text}
      </Text>
    </View>
  )
}

export function Sheet({ children }: { children: ReactNode }) {
  return <View style={styles.sheet}>{children}</View>
}

export function SheetLine() {
  return <View style={styles.sheetLine} />
}

export function PersonSign({ name }: { name: string }) {
  return <Avatar entrance="none" name={name} size="md" />
}

export function RowSign({ icon }: { icon: IconName }) {
  return <Icon color={design.primaryInk} height={21} name={icon} width={21} />
}

// Seven days are a little wider than the text of a screen.
export const calendarLook = {
  alignSelf: 'center',
  marginHorizontal: -10,
} as const

const styles = StyleSheet.create({
  content: {
    gap: 20,
  },
  sheet: {
    gap: 13,
    padding: 18,
    borderRadius: 18,
    borderCurve: 'continuous',
    backgroundColor: design.accent,
  },
  sheetLine: {
    height: 1,
    backgroundColor: design.border,
  },
  fact: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  factLabel: {
    color: design.mutedForeground,
    fontSize: 15,
    lineHeight: 22,
  },
  factText: {
    flexShrink: 1,
    color: design.foreground,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
    fontWeight: '500',
    lineHeight: 22,
  },
  strongFact: {
    color: design.primaryInk,
    fontSize: 22,
    fontWeight: '600',
    letterSpacing: -0.5,
    lineHeight: 28,
  },
})
