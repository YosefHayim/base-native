import { type ComponentRef, useRef } from 'react'
import { Platform, StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/app-kit.json'
import type { DesignSettings } from '@/design-editor/settings'
import { docsColors } from '@/docs/theme/docs-colors'

import { pieces, screens } from './every-kit-part'
import { PiecePicture, ScreenPicture, StillScope } from './part-pictures'
import { PickedTile } from './picked-tile'
import { LockSign, REMOVE_SIGN } from './tile-sign'

interface PickedShelfProps {
  settings: DesignSettings
  // The chosen color as it shows on this page.
  paint: string
  picks: readonly string[]
  lockedNames: readonly string[]
  isColorMixLocked: boolean
  onShow: (name: string) => void
  onToggleLock: (name: string) => void
  onToggleColorMixLock: () => void
  onRemove: (name: string) => void
}

// The whole app in small pictures, in the order of the phone.
export function PickedShelf({
  settings,
  paint,
  picks,
  lockedNames,
  isColorMixLocked,
  onShow,
  onToggleLock,
  onToggleColorMixLock,
  onRemove,
}: PickedShelfProps) {
  const shelfRef = useRef<ComponentRef<typeof View>>(null)

  function isPicked({ name }: { name: string }) {
    return picks.includes(name)
  }

  const pickedPieces = pieces.filter(isPicked)
  const pickedScreens = screens.filter(isPicked)

  function handleRemove(name: string) {
    // In the order in which they stand on the shelf.
    const shownNames = [...pickedPieces, ...pickedScreens].map(
      function readName(part) {
        return part.name
      },
    )

    focusNeighbor(shelfRef.current, shownNames.indexOf(name))
    onRemove(name)
  }

  return (
    <View ref={shelfRef} style={styles.shelf}>
      <View style={styles.colorMix}>
        <View style={[styles.paint, { backgroundColor: paint }]} />
        <Text style={styles.colorMixName}>{copy.colorMix}</Text>
        <LockSign
          isLocked={isColorMixLocked}
          isShown={true}
          title={copy.colorMix}
          onPress={onToggleColorMixLock}
        />
      </View>

      <StillScope settings={settings}>
        {pickedPieces.length > 0 && (
          <View
            aria-label={copy.componentsTitle}
            role="list"
            style={styles.tiles}
          >
            {pickedPieces.map(function showPiece(piece) {
              return (
                <PickedTile
                  isLocked={lockedNames.includes(piece.name)}
                  key={piece.name}
                  name={piece.name}
                  width={PIECE_TILE_WIDTH}
                  onRemove={handleRemove}
                  onShow={onShow}
                  onToggleLock={onToggleLock}
                >
                  <View style={styles.pieceRoom}>
                    <PiecePicture
                      language={settings.language}
                      piece={piece}
                      scale={PIECE_SCALE}
                    />
                  </View>
                </PickedTile>
              )
            })}
          </View>
        )}

        {pickedScreens.length > 0 && (
          <View aria-label={copy.screensTitle} role="list" style={styles.tiles}>
            {pickedScreens.map(function showScreen(screen) {
              return (
                <PickedTile
                  isLocked={null}
                  key={screen.name}
                  name={screen.name}
                  width={SCREEN_TILE_WIDTH}
                  onRemove={handleRemove}
                  onShow={onShow}
                  onToggleLock={onToggleLock}
                >
                  <ScreenPicture
                    height={SCREEN_TILE_HEIGHT}
                    language={settings.language}
                    screen={screen}
                    width={SCREEN_TILE_WIDTH}
                  />
                </PickedTile>
              )
            })}
          </View>
        )}
      </StillScope>
    </View>
  )
}

// Called while the pressed cross is still there. It goes away right after, and
// somebody on the keyboard would lose their place, so the keys move on to the
// next cross. From the last one they go back to the one before it.
function focusNeighbor(shelf: unknown, place: number) {
  if (Platform.OS != 'web' || shelf instanceof HTMLElement == false) {
    return
  }

  const crosses = [...shelf.querySelectorAll(`[data-testid=${REMOVE_SIGN}]`)]
  let neighbor = crosses[place + 1] ?? crosses[place - 1]

  // It was the only one. The lock of the colors is always there.
  if (neighbor == null) {
    neighbor = shelf.querySelector('[role=button], button') ?? undefined
  }

  if (neighbor instanceof HTMLElement) {
    neighbor.focus({ preventScroll: true })
  }
}

// Two pieces beside each other, or three screens, on the shelf of the stage.
const PIECE_TILE_WIDTH = 112
const SCREEN_TILE_WIDTH = 72
const SCREEN_TILE_HEIGHT = 104
const PIECE_SCALE = 0.27

const styles = StyleSheet.create({
  // At the end of the list the last names stand clear of the edge.
  shelf: {
    paddingBottom: 20,
  },
  colorMix: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    maxWidth: 232,
    // The rim of the round button would be cut off at the edge.
    padding: 1,
  },
  paint: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderCurve: 'continuous',
  },
  colorMixName: {
    flex: 1,
    color: docsColors.reading,
    fontSize: 13,
    lineHeight: 18,
  },
  tiles: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 8,
    rowGap: 10,
    paddingTop: 16,
  },
  pieceRoom: {
    height: 64,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
})
