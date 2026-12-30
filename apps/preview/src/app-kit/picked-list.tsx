import { type ComponentRef, useRef } from 'react'
import { Platform, StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import type { Design } from 'touchmade/design'
import { prepareStyles, useStyles } from 'touchmade/design-provider'
import { Icon, type IconName } from 'touchmade/icon'
import { kitComponents, kitScreens } from 'touchmade/kit-command/kit-list.mjs'

import copy from '@/copy/app-kit.json'
import { docsColors } from '@/docs/theme/docs-colors'

interface PickedListProps {
  picks: readonly string[]
  lockedNames: readonly string[]
  isColorMixLocked: boolean
  onToggleLock: (name: string) => void
  onToggleColorMixLock: () => void
  onRemove: (name: string) => void
}

export function PickedList({
  picks,
  lockedNames,
  isColorMixLocked,
  onToggleLock,
  onToggleColorMixLock,
  onRemove,
}: PickedListProps) {
  const styles = useStyles(createStyles)
  const listRef = useRef<ComponentRef<typeof View>>(null)

  // The button that was pressed goes away, so the keys move on to the next row.
  // After the last one they go to the row before it.
  function focusNeighbor(removedName: string) {
    const list: unknown = listRef.current

    if (Platform.OS != 'web' || list instanceof HTMLElement == false) {
      return
    }

    const place = picks.indexOf(removedName)
    const neighborName = picks[place + 1] ?? picks[place - 1]
    let neighborRow = list.children[0]

    if (neighborName != null) {
      neighborRow = list.children[picks.indexOf(neighborName) + 1]
    }

    const buttons = neighborRow?.querySelectorAll('button, [role="button"]')
    const lastButton = [...(buttons ?? [])].at(-1)

    if (lastButton instanceof HTMLElement) {
      lastButton.focus()
    }
  }

  return (
    <View ref={listRef} role="list" style={styles.list}>
      <View role="listitem" style={styles.row}>
        <Text style={styles.name}>{copy.colorMix}</Text>
        <LockButton
          isLocked={isColorMixLocked}
          title={copy.colorMix}
          onPress={onToggleColorMixLock}
        />
        <View style={styles.noButton} />
      </View>

      {picks.map(function showPick(name) {
        const title = findTitle(name)
        const isComponent = kitComponents.some(function hasName(component) {
          return component.name == name
        })

        function handleLock() {
          onToggleLock(name)
        }

        function handleRemove() {
          focusNeighbor(name)
          onRemove(name)
        }

        return (
          <View key={name} role="listitem" style={[styles.row, styles.nextRow]}>
            <Text numberOfLines={1} style={styles.name}>
              {title}
            </Text>
            {isComponent && (
              <LockButton
                isLocked={lockedNames.includes(name)}
                title={title}
                onPress={handleLock}
              />
            )}
            <SignButton
              icon="close"
              label={copy.remove.replace('{title}', title)}
              onPress={handleRemove}
            />
          </View>
        )
      })}
    </View>
  )
}

function findTitle(name: string) {
  const choice = [...kitComponents, ...kitScreens].find(
    function hasName(kitChoice) {
      return kitChoice.name == name
    },
  )

  return choice?.title ?? name
}

interface LockButtonProps {
  title: string
  isLocked: boolean
  onPress: () => void
}

function LockButton({ title, isLocked, onPress }: LockButtonProps) {
  if (isLocked) {
    return (
      <SignButton
        icon="lock"
        label={copy.unlock.replace('{title}', title)}
        onPress={onPress}
      />
    )
  }

  return (
    <SignButton
      icon="unlock"
      label={copy.lock.replace('{title}', title)}
      onPress={onPress}
    />
  )
}

interface SignButtonProps {
  icon: IconName
  label: string
  onPress: () => void
}

function SignButton({ icon, label, onPress }: SignButtonProps) {
  return (
    <Button
      entrance="none"
      icon={<Icon name={icon} width={16} />}
      label={label}
      size="icon-sm"
      variant="ghost"
      onPress={onPress}
    />
  )
}

const SMALL_BUTTON_SIDE = 32

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    list: {
      borderWidth: 1,
      borderColor: docsColors.hairline,
      borderRadius: design.radiusLarge,
      backgroundColor: design.background,
    },
    row: {
      minHeight: 44,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingStart: 14,
      paddingEnd: 6,
    },
    nextRow: {
      borderTopWidth: 1,
      borderTopColor: docsColors.hairline,
    },
    name: {
      flex: 1,
      color: design.foreground,
      fontSize: 14,
      lineHeight: 20,
    },
    // The locks stand in one line, also beside a row that can't be removed.
    noButton: {
      width: SMALL_BUTTON_SIDE,
    },
  })

  return styles
}

prepareStyles(createStyles)
