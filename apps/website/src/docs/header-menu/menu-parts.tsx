import { type Href, Link } from 'expo-router'
import type { ReactNode } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Icon } from 'touchmade/icon'

import { docsColors } from '@/docs/theme/docs-colors'

interface MenuBoardProps {
  // The part that can be tried.
  live: ReactNode
  children: ReactNode
}

// Every panel is built the same: things to pick at the start, and one thing
// that works at the end.
export function MenuBoard({ live, children }: MenuBoardProps) {
  return (
    <View style={styles.board}>
      <View style={styles.links}>{children}</View>
      {live}
    </View>
  )
}

interface MenuLinkProps {
  href: Href
  sign: ReactNode
  title: string
  line: string
  count?: number | undefined
  isWide?: boolean
  isMarked?: boolean
  onMark?: () => void
}

export function MenuLink({
  href,
  sign,
  title,
  line,
  count,
  isWide = false,
  isMarked = false,
  onMark,
}: MenuLinkProps) {
  return (
    <Link href={href} asChild>
      <Pressable
        style={StyleSheet.flatten([
          styles.link,
          isWide && styles.wideLink,
          isMarked && styles.markedLink,
        ])}
        testID="menu-link"
        onFocus={onMark}
        onHoverIn={onMark}
      >
        <View style={styles.sign}>{sign}</View>
        <View style={styles.words}>
          <View style={styles.titleLine}>
            <Text style={styles.title}>{title}</Text>
            {count != null && <Text style={styles.count}>{count}</Text>}
          </View>
          <Text numberOfLines={1} style={styles.line}>
            {line}
          </Text>
        </View>
      </Pressable>
    </Link>
  )
}

interface MenuEndLinkProps {
  href: Href
  label: string
}

export function MenuEndLink({ href, label }: MenuEndLinkProps) {
  return (
    <View style={styles.end}>
      <Link href={href} asChild>
        <Pressable style={styles.endLink} testID="menu-link">
          <Text style={styles.endLabel}>{label}</Text>
          <View testID="menu-arrow">
            <Icon height={14} name="arrow-right" width={14} />
          </View>
        </Pressable>
      </Link>
    </View>
  )
}

interface MenuLiveProps {
  title: string
  // Leads to the page of what is shown.
  href?: Href
  children: ReactNode
}

export function MenuLive({ title, href, children }: MenuLiveProps) {
  return (
    <View style={styles.live}>
      <View style={styles.liveTop}>
        {href == null && <Text style={styles.liveTitle}>{title}</Text>}
        {href != null && (
          <Link href={href} asChild>
            <Pressable style={styles.liveLink} testID="menu-link">
              <Text style={styles.liveTitle}>{title}</Text>
              <View testID="menu-arrow">
                <Icon
                  color="mutedForeground"
                  height={14}
                  name="arrow-right"
                  width={14}
                />
              </View>
            </Pressable>
          </Link>
        )}
      </View>
      <View style={styles.liveStage} testID="menu-live-stage">
        {children}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  board: {
    flexDirection: 'row',
    gap: 8,
    padding: 8,
  },
  links: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignContent: 'flex-start',
  },
  link: {
    width: '50%',
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderCurve: 'continuous',
  },
  wideLink: {
    width: '100%',
  },
  markedLink: {
    backgroundColor: docsColors.fill,
  },
  sign: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 11,
    borderCurve: 'continuous',
    backgroundColor: docsColors.surface,
  },
  words: {
    flex: 1,
    minWidth: 0,
    alignItems: 'flex-start',
  },
  titleLine: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 7,
  },
  title: {
    color: design.foreground,
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 20,
  },
  count: {
    color: design.mutedForeground,
    fontSize: 12,
    fontVariant: ['tabular-nums'],
    lineHeight: 20,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 12.5,
    lineHeight: 18,
  },
  end: {
    width: '100%',
    marginTop: 'auto',
    paddingTop: 7,
    borderTopWidth: 1,
    borderTopColor: docsColors.hairline,
  },
  endLink: {
    height: 40,
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 7,
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  endLabel: {
    color: design.foreground,
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 20,
  },
  live: {
    width: 296,
    borderRadius: 14,
    borderCurve: 'continuous',
    overflow: 'hidden',
    backgroundColor: docsColors.stage,
  },
  liveTop: {
    height: 44,
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  liveLink: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  liveTitle: {
    color: design.foreground,
    fontSize: 13,
    fontWeight: '500',
    lineHeight: 20,
  },
  liveStage: {
    flex: 1,
    minHeight: 200,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
})
