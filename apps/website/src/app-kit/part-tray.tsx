import { StyleSheet, View } from 'react-native'
import type { KitPiece } from 'touchmade/kit/kit-types'
import { kitComponents } from 'touchmade-command/kit-list'

import copy from '@/copy/app-kit.json'
import type { DesignSettings } from '@/design-editor/settings'

import { pieces, screens } from './every-kit-part'
import { PartCard } from './part-card'
import { PiecePicture, ScreenPicture, StillScope } from './part-pictures'

export type KitRole = (typeof kitComponents)[number]['role']

interface ScreenTrayProps {
  settings: DesignSettings
  picks: readonly string[]
  onToggle: (name: string) => void
}

interface ComponentTrayProps extends ScreenTrayProps {
  role: KitRole
}

// Every component of one group as it will look in this app, before it is picked.
export function ComponentTray({
  role,
  settings,
  picks,
  onToggle,
}: ComponentTrayProps) {
  const piecesOfRole = pieces.filter(function hasRole({ name }) {
    return kitComponents.some(function isSameWithRole(component) {
      return component.name == name && component.role == role
    })
  })

  function showPiece(piece: KitPiece) {
    return (
      <PartCard
        isPicked={picks.includes(piece.name)}
        key={piece.name}
        name={piece.name}
        onToggle={onToggle}
      >
        <View style={styles.pieceRoom}>
          <PiecePicture
            language={settings.language}
            piece={piece}
            scale={PIECE_SCALE}
          />
        </View>
      </PartCard>
    )
  }

  return (
    <StillScope settings={settings}>
      <View aria-label={copy.roles[role]} role="group" style={styles.columns}>
        <View style={styles.column}>
          {piecesOfRole.filter(isInFirstColumn).map(showPiece)}
        </View>
        <View style={styles.column}>
          {piecesOfRole.filter(isInSecondColumn).map(showPiece)}
        </View>
      </View>
    </StillScope>
  )
}

export function ScreenTray({ settings, picks, onToggle }: ScreenTrayProps) {
  return (
    <StillScope settings={settings}>
      <View aria-label={copy.screensLine} role="group" style={styles.screens}>
        {screens.map(function showScreen(screen) {
          return (
            <View key={screen.name} style={styles.screenPlace}>
              <PartCard
                isPicked={picks.includes(screen.name)}
                name={screen.name}
                onToggle={onToggle}
              >
                <ScreenPicture
                  height={SCREEN_HEIGHT}
                  language={settings.language}
                  screen={screen}
                  width={SCREEN_WIDTH}
                />
              </PartCard>
            </View>
          )
        })}
      </View>
    </StillScope>
  )
}

function isInFirstColumn(_piece: KitPiece, place: number) {
  return place % 2 == 0
}

function isInSecondColumn(_piece: KitPiece, place: number) {
  return place % 2 == 1
}

const PIECE_SCALE = 0.41
const SCREEN_WIDTH = 109
const SCREEN_HEIGHT = 202

const styles = StyleSheet.create({
  columns: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  column: {
    flex: 1,
    minWidth: 0,
    gap: 14,
  },
  pieceRoom: {
    width: '100%',
    minHeight: 76,
    maxHeight: 150,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  screens: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
    rowGap: 14,
  },
  screenPlace: {
    width: '33.33%',
    paddingHorizontal: 4,
  },
})
