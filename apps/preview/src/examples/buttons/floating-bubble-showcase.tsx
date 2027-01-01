import { useState } from 'react'
import { type LayoutChangeEvent, StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { FloatingBubble } from 'touchmade/floating-bubble'
import { Icon, type IconName } from 'touchmade/icon'

import copy from '@/copy/floating-bubble.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import { WindowBox } from '@/docs/window/window-box'
import type { WindowLook } from '@/docs/window/window-look'
import { narrowestTablet } from '@/docs/window/window-widths'

const words = copy.showcase

export function FloatingBubbleShowcase() {
  const [isBubbleShown, setIsBubbleShown] = useState(true)
  const [isMessageShown, setIsMessageShown] = useState(false)
  const [unreadCount, setUnreadCount] = useState(1)
  const [barHeight, setBarHeight] = useState(0)

  function toggleMessage() {
    setIsMessageShown(isMessageShown == false)
    setUnreadCount(0)
  }

  function hideMessage() {
    setIsMessageShown(false)
  }

  function removeBubble() {
    setIsBubbleShown(false)
    setIsMessageShown(false)
  }

  function bringBack() {
    setIsBubbleShown(true)
  }

  function measureBar(event: LayoutChangeEvent) {
    setBarHeight(event.nativeEvent.layout.height)
  }

  return (
    <ShowcaseSheet>
      <WindowBox
        id="bubble-screen"
        style={styles.screen}
        windowLooks={screenLooks}
      >
        <View style={styles.page}>
          <Text style={styles.quiet}>{words.date}</Text>

          <View style={styles.route}>
            <Place code={words.fromCode} name={words.from} />
            <View style={styles.way}>
              <View style={styles.wayLine} />
              <Icon color="foreground" height={20} name="plane" width={20} />
              <View style={styles.wayLine} />
            </View>
            <Place code={words.toCode} isAtEnd name={words.to} />
          </View>

          <View style={styles.facts}>
            {words.facts.map(function showFact(fact) {
              return (
                <View key={fact.id} style={styles.fact}>
                  <Text style={styles.quiet}>{fact.name}</Text>
                  <Text style={styles.factValue}>{fact.value}</Text>
                </View>
              )
            })}
          </View>

          {isMessageShown == false && (
            <View>
              {words.stops.map(function showStop(stop) {
                return (
                  <View key={stop.id} style={styles.stop}>
                    <Text style={styles.stopTime}>{stop.time}</Text>
                    <Text style={styles.stopName}>{stop.name}</Text>
                  </View>
                )
              })}
            </View>
          )}

          {isMessageShown && (
            <View style={styles.message}>
              <Text style={styles.sender}>{words.agent}</Text>
              <Text style={styles.messageWords}>{words.message}</Text>
              <Button
                entrance="none"
                label={words.hideMessage}
                onPress={hideMessage}
                size="sm"
                variant="outline"
              />
            </View>
          )}

          {isBubbleShown == false && (
            <View style={styles.gone}>
              <Text aria-live="polite" style={styles.quiet}>
                {words.removed}
              </Text>
              <Button
                entrance="none"
                label={words.bringBack}
                onPress={bringBack}
                size="sm"
                variant="outline"
              />
            </View>
          )}
        </View>

        <View onLayout={measureBar} style={styles.bar}>
          {words.tabs.map(function showTab(tab, place) {
            const isCurrent = place == 0

            return (
              <View key={tab.id} style={styles.tab}>
                <Icon
                  color={pickTabInk(isCurrent)}
                  height={20}
                  name={TAB_ICONS[place] ?? 'home'}
                  width={20}
                />
                <Text
                  style={[styles.tabLabel, isCurrent && styles.currentTabLabel]}
                >
                  {tab.label}
                </Text>
              </View>
            )
          })}
        </View>

        {isBubbleShown && (
          <FloatingBubble
            count={unreadCount}
            defaultValue={FIRST_PLACE}
            insets={{ bottom: barHeight }}
            label={words.bubble}
            onPress={toggleMessage}
            onRemove={removeBubble}
          >
            <Text style={styles.initials}>{words.initials}</Text>
          </FloatingBubble>
        )}
      </WindowBox>

      <Text style={styles.quiet}>{words.hint}</Text>
    </ShowcaseSheet>
  )
}

interface PlaceProps {
  code: string
  name: string
  isAtEnd?: boolean
}

function Place({ code, name, isAtEnd = false }: PlaceProps) {
  return (
    <View style={isAtEnd && styles.placeAtEnd}>
      <Text style={styles.code}>{code}</Text>
      <Text style={styles.quiet}>{name}</Text>
    </View>
  )
}

function pickTabInk(isCurrent: boolean) {
  if (isCurrent) {
    return 'foreground'
  }

  return 'mutedForeground'
}

const TAB_ICONS: IconName[] = ['plane', 'card', 'person']
const FIRST_PLACE = { side: 'end', height: 0.92 } as const

// The sheet is tighter on a phone, and the screen reaches its edges there too.
const screenLooks: WindowLook[] = [
  { below: narrowestTablet, look: { marginInline: -18 } },
]

const styles = StyleSheet.create({
  screen: {
    height: 440,
    marginTop: -24,
    marginInline: -24,
    overflow: 'hidden',
    borderTopLeftRadius: 23,
    borderTopRightRadius: 23,
  },
  page: {
    flex: 1,
    gap: 18,
    padding: 24,
  },
  quiet: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 18,
  },
  route: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  placeAtEnd: {
    alignItems: 'flex-end',
  },
  code: {
    color: design.foreground,
    fontSize: 30,
    fontWeight: '600',
    letterSpacing: -0.8,
    lineHeight: 36,
  },
  way: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  wayLine: {
    flex: 1,
    height: 1,
    backgroundColor: design.border,
  },
  facts: {
    flexDirection: 'row',
    paddingVertical: 14,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: design.border,
  },
  fact: {
    flex: 1,
    gap: 2,
  },
  factValue: {
    color: design.foreground,
    fontSize: 18,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
    letterSpacing: -0.3,
  },
  stop: {
    flexDirection: 'row',
    gap: 14,
    paddingVertical: 7,
  },
  stopTime: {
    minWidth: 42,
    color: design.foreground,
    fontSize: 14,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
  stopName: {
    flex: 1,
    color: design.foreground,
    fontSize: 14,
  },
  message: {
    alignItems: 'flex-start',
    gap: 6,
    padding: 16,
    borderRadius: 16,
    borderCurve: 'continuous',
    backgroundColor: design.secondary,
  },
  sender: {
    color: design.foreground,
    fontSize: 14,
    fontWeight: '600',
  },
  messageWords: {
    color: design.foreground,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 6,
  },
  gone: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  bar: {
    flexDirection: 'row',
    paddingTop: 9,
    paddingBottom: 9,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: design.border,
    backgroundColor: design.background,
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
  },
  tabLabel: {
    color: design.mutedForeground,
    fontSize: 11,
    fontWeight: '500',
  },
  currentTabLabel: {
    color: design.foreground,
  },
  initials: {
    color: design.primaryForeground,
    fontSize: 18,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
})
