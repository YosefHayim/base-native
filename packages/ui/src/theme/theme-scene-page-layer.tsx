import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import type { PlacedPiece } from './theme-scene'
import { PageEdge } from './theme-scene-art'
import { placePiece } from './theme-scene-page-places'

interface PageLayerProps {
  children: ReactNode
  size: PageSize
  // Without a place it isn't seen.
  placed: PlacedPiece | undefined
  color: string
}

export interface PageSize {
  width: number
  height: number
}

// The same four views at rest and in a scene, so the app never starts anew.
export function PageLayer({ children, size, placed, color }: PageLayerProps) {
  const piece = placed?.piece
  const { board, frame, content } = placePiece(piece, size)
  const cut = piece?.cut

  // An iPhone lets leaning neighbours cut through each other. In a flat view of
  // its own, a leaning page stays completely above or below the other one.
  return (
    <View
      collapsable={false}
      pointerEvents="box-none"
      style={[styles.layer, { zIndex: placed?.place ?? 0 }]}
    >
      <View
        collapsable={false}
        pointerEvents="box-none"
        style={[styles.layer, board]}
      >
        {cut != null && cut.phoneCut.kind != 'box' && (
          <PageEdge color={color} cut={cut} size={size} />
        )}

        <View
          key="frame"
          collapsable={false}
          pointerEvents="box-none"
          style={[styles.layer, frame]}
        >
          <View
            collapsable={false}
            pointerEvents="box-none"
            style={[styles.page, content]}
          >
            {children}
          </View>

          {piece?.shade != null && (
            <View
              pointerEvents="none"
              style={[styles.layer, styles.shade, { opacity: piece.shade }]}
            />
          )}
        </View>
      </View>
    </View>
  )
}

const SHADE_COLOR = '#000000'

const styles = StyleSheet.create({
  layer: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  page: {
    flex: 1,
  },
  shade: {
    backgroundColor: SHADE_COLOR,
  },
})
