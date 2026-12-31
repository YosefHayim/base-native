import type { ReactNode } from 'react'
import { StyleSheet } from 'react-native'
import { DirectionProvider } from 'touchmade/direction'
import type { KitPiece, KitScreen } from 'touchmade/kit/kit-types'

import { type EditorLanguage, readDirection } from '@/design-editor/languages'
import type { DesignSettings } from '@/design-editor/settings'
import { SettingsScope } from '@/design-editor/settings-scope'
import { LateCardPicture } from '@/docs/card-pictures/late-card-picture'

import { ShrunkPart } from './shrunk-part'

interface PiecePictureProps {
  piece: KitPiece
  language: EditorLanguage
  scale: number
}

interface ScreenPictureProps {
  screen: KitScreen
  language: EditorLanguage
  width: number
  height: number
}

interface StillScopeProps {
  settings: DesignSettings
  children: ReactNode
}

const PIECE_WIDTH = 350
const SCREEN_WIDTH = 390
const NO_PHONE_AROUND = { top: 24, bottom: 0 }

// The component itself, only smaller.
export function PiecePicture({ piece, language, scale }: PiecePictureProps) {
  const { Piece } = piece

  return (
    <ShrunkPart scale={scale} width={PIECE_WIDTH}>
      <DirectionProvider direction={readDirection(language)} entrance="none">
        <Piece />
      </DirectionProvider>
    </ShrunkPart>
  )
}

// The upper part of the screen itself. There can be many, so each is drawn on
// the way to it.
export function ScreenPicture({
  screen,
  language,
  width,
  height,
}: ScreenPictureProps) {
  const { Screen } = screen
  const scale = width / SCREEN_WIDTH
  const fullHeight = height / scale

  return (
    <LateCardPicture height={height}>
      <ShrunkPart scale={scale} width={SCREEN_WIDTH}>
        <DirectionProvider
          direction={readDirection(language)}
          entrance="none"
          style={[styles.upperPart, { height: fullHeight }]}
        >
          <Screen
            goBack={goNowhere}
            goHome={goNowhere}
            id={undefined}
            insets={NO_PHONE_AROUND}
            openScreen={goNowhere}
          />
        </DirectionProvider>
      </ShrunkPart>
    </LateCardPicture>
  )
}

// In the chosen look, but without movement: many moving things at once would
// take the eye from the phone. The pictures themselves stand in the order of
// this page, and only what is in them reads from right to left.
export function StillScope({ settings, children }: StillScopeProps) {
  return (
    <SettingsScope settings={{ ...settings, entrance: 'none', speed: 'off' }}>
      <DirectionProvider direction="ltr" entrance="none">
        {children}
      </DirectionProvider>
    </SettingsScope>
  )
}

function goNowhere() {}

const styles = StyleSheet.create({
  upperPart: {
    overflow: 'hidden',
  },
})
