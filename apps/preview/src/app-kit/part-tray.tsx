import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import type { KitPiece, KitScreen } from 'touchmade/kit/kit-types'
import { kitComponents } from 'touchmade-command/kit-list'

import copy from '@/copy/app-kit.json'
import type { DesignSettings } from '@/design-editor/settings'
import { SettingsScope } from '@/design-editor/settings-scope'
import { LateCardPicture } from '@/docs/card-pictures/late-card-picture'

import { pieces, screens } from './every-kit-part'
import { PartCard } from './part-card'
import { ShrunkPart } from './shrunk-part'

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

  function showPiece({ name, Piece }: KitPiece) {
    return (
      <PartCard
        isPicked={picks.includes(name)}
        key={name}
        name={name}
        onToggle={onToggle}
      >
        <View style={styles.pieceRoom}>
          <ShrunkPart scale={PIECE_SCALE} width={PIECE_WIDTH}>
            <Piece />
          </ShrunkPart>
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
                <SmallScreen screen={screen} />
              </PartCard>
            </View>
          )
        })}
      </View>
    </StillScope>
  )
}

function SmallScreen({ screen }: { screen: KitScreen }) {
  const { Screen } = screen

  return (
    <View style={styles.screenRoom}>
      <LateCardPicture height={SCREEN_ROOM_HEIGHT}>
        <ShrunkPart scale={SCREEN_SCALE} width={SCREEN_WIDTH}>
          <View style={styles.screen}>
            <Screen
              goBack={goNowhere}
              goHome={goNowhere}
              id={undefined}
              insets={NO_PHONE_AROUND}
              openScreen={goNowhere}
            />
          </View>
        </ShrunkPart>
      </LateCardPicture>
    </View>
  )
}

interface StillScopeProps {
  settings: DesignSettings
  children: ReactNode
}

// In the chosen look, but without movement: many moving things at once would
// take the eye from the phone.
function StillScope({ settings, children }: StillScopeProps) {
  return (
    <SettingsScope settings={{ ...settings, entrance: 'none', speed: 'off' }}>
      {children}
    </SettingsScope>
  )
}

function isInFirstColumn(_piece: KitPiece, place: number) {
  return place % 2 == 0
}

function isInSecondColumn(_piece: KitPiece, place: number) {
  return place % 2 == 1
}

function goNowhere() {}

const PIECE_WIDTH = 350
const PIECE_SCALE = 0.41
const SCREEN_WIDTH = 390
const SCREEN_HEIGHT = 720
const SCREEN_SCALE = 0.28
const SCREEN_ROOM_HEIGHT = SCREEN_HEIGHT * SCREEN_SCALE
const NO_PHONE_AROUND = { top: 24, bottom: 0 }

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
  screenRoom: {
    width: SCREEN_WIDTH * SCREEN_SCALE,
    height: SCREEN_ROOM_HEIGHT,
  },
  screen: {
    height: SCREEN_HEIGHT,
    overflow: 'hidden',
  },
})
