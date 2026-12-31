import { type ReactNode, useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { useDesign } from 'touchmade/design-provider'
import { useIsFinger } from 'touchmade-source/hooks/use-is-finger'

import copy from '@/copy/app-kit.json'
import { docsColors } from '@/docs/theme/docs-colors'

import { findPartTitle } from './find-part-title'
import { LockSign, REMOVE_SIGN, TileSign } from './tile-sign'

interface PickedTileProps {
  name: string
  width: number
  // Null for a screen, because Random leaves the screens alone.
  isLocked: boolean | null
  onShow: (name: string) => void
  onToggleLock: (name: string) => void
  onRemove: (name: string) => void
  // The component or screen itself, small.
  children: ReactNode
}

// One piece of the app. Its lock and its cross come with the mouse or the keys,
// so at rest there is only the picture.
export function PickedTile({
  name,
  width,
  isLocked,
  onShow,
  onToggleLock,
  onRemove,
  children,
}: PickedTileProps) {
  const { background } = useDesign()
  const isFinger = useIsFinger()
  const [isPointedAt, setIsPointedAt] = useState(false)
  const [hasFocus, setHasFocus] = useState(false)

  const title = findPartTitle(name)
  // A finger can't point at anything, so the signs always show for it.
  const areSignsShown = isPointedAt || hasFocus || isFinger

  function handlePointerEnter() {
    setIsPointedAt(true)
  }

  function handlePointerLeave() {
    setIsPointedAt(false)
  }

  function handleFocus() {
    setHasFocus(true)
  }

  function handleBlur() {
    setHasFocus(false)
  }

  function handleShow() {
    onShow(name)
  }

  function handleLock() {
    onToggleLock(name)
  }

  function handleRemove() {
    onRemove(name)
  }

  return (
    <View
      role="listitem"
      style={[styles.tile, { width }]}
      onBlur={handleBlur}
      onFocus={handleFocus}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
    >
      <View style={[styles.picture, { backgroundColor: background }]}>
        {children}
        <View style={[styles.edge, isPointedAt && styles.pointedEdge]} />
      </View>
      <Text numberOfLines={2} style={styles.name}>
        {title}
      </Text>

      {/* Over the picture, so nothing in it can be pressed or reached. */}
      <Pressable
        accessibilityLabel={copy.show.replace('{title}', title)}
        accessibilityRole="button"
        style={styles.cover}
        onPress={handleShow}
      />

      {isLocked != null && (
        <View style={styles.lockPlace}>
          <LockSign
            isLocked={isLocked}
            isShown={areSignsShown || isLocked}
            title={title}
            onPress={handleLock}
          />
        </View>
      )}
      <View style={styles.crossPlace}>
        <TileSign
          icon="close"
          isShown={areSignsShown}
          label={copy.remove.replace('{title}', title)}
          testID={REMOVE_SIGN}
          onPress={handleRemove}
        />
      </View>
    </View>
  )
}

const TILE_RADIUS = 9
const SIGN_INSET = 4

const styles = StyleSheet.create({
  tile: {
    gap: 4,
  },
  picture: {
    overflow: 'hidden',
    borderRadius: TILE_RADIUS,
    borderCurve: 'continuous',
  },
  edge: {
    ...StyleSheet.absoluteFill,
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: TILE_RADIUS,
    borderCurve: 'continuous',
  },
  pointedEdge: {
    borderColor: docsColors.faint,
  },
  name: {
    color: docsColors.reading,
    fontSize: 11,
    lineHeight: 13,
    textAlign: 'center',
  },
  cover: {
    ...StyleSheet.absoluteFill,
    borderRadius: TILE_RADIUS,
  },
  lockPlace: {
    position: 'absolute',
    top: SIGN_INSET,
    start: SIGN_INSET,
  },
  crossPlace: {
    position: 'absolute',
    top: SIGN_INSET,
    end: SIGN_INSET,
  },
})
