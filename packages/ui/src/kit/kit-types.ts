import type { ComponentType } from 'react'
import type { ScreenInsets } from 'touchmade/parts/screen-insets'

export interface KitMoves {
  // The name of a screen, such as cart-screen, and which one of its kind.
  openScreen: (screenName: string, id?: string) => void
  goBack: () => void
  goHome: () => void
}

export interface KitScreenProps extends KitMoves {
  // Which one to show, such as the id of a conversation.
  id: string | undefined
  insets: ScreenInsets
}

export interface KitScreen {
  name: string
  title: string
  Screen: ComponentType<KitScreenProps>
}

export interface KitPiece {
  name: string
  Piece: ComponentType
}
