import { StyleSheet, View } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { neverScrolls } from '../device/web-touches'
import { POCKET_HEIGHT } from './card-wallet-layout'
import {
  CardWalletCards,
  CardWalletFront,
  type CardWalletProps,
  CardWalletPutBackArea,
  CardWalletRoot,
  POCKET_FLOOR,
} from './card-wallet-parts'

export type { CardWalletCard } from './card-wallet-parts'

export function CardWallet(settings: CardWalletProps) {
  const styles = useStyles(createStyles)

  return (
    <CardWalletRoot {...settings} walletStyle={styles.wallet}>
      <View style={styles.pocketShadow} />

      <CardWalletCards
        cardStyle={styles.card}
        draggableStyle={styles.draggable}
        edgeStyle={styles.edge}
        faceStyle={styles.face}
        listItemStyle={styles.listItem}
        listStyle={styles.list}
        pressAreaStyle={styles.pressArea}
        raisedShadowStyle={styles.raisedShadow}
      />

      <CardWalletFront />

      <CardWalletPutBackArea style={styles.putBackArea} />
    </CardWalletRoot>
  )
}

const CARD_INSET = 12
// The app chooses the color of a card, and light on its edge suits them all.
const LIGHT_ON_EDGE = 'rgba(255, 255, 255, 0.12)'

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    wallet: {
      width: '100%',
      maxWidth: 360,
      alignSelf: 'center',
    },
    pocketShadow: {
      position: 'absolute',
      bottom: 0,
      start: 0,
      end: 0,
      height: POCKET_HEIGHT,
      borderRadius: design.radiusExtraLarge,
      borderCurve: 'continuous',
      boxShadow: '0 14px 28px -10px rgba(0, 0, 0, 0.22)',
    },
    // Ends inside the pocket, so no card shows below it or in its corners.
    list: {
      ...StyleSheet.absoluteFill,
      bottom: POCKET_FLOOR,
      overflow: 'hidden',
    },
    listItem: {
      ...StyleSheet.absoluteFill,
    },
    card: {
      position: 'absolute',
      top: 0,
      start: CARD_INSET,
      end: CARD_INSET,
      borderRadius: design.radiusPanel,
      borderCurve: 'continuous',
      backgroundColor: design.card,
      boxShadow:
        '0 -3px 10px -2px rgba(0, 0, 0, 0.2), 0 -1px 2px rgba(0, 0, 0, 0.08)',
      transformOrigin: 'top',
      userSelect: 'none',
    },
    draggable: neverScrolls,
    raisedShadow: {
      ...StyleSheet.absoluteFill,
      borderRadius: design.radiusPanel,
      borderCurve: 'continuous',
      boxShadow: '0 11px 18px -8px rgba(0, 0, 0, 0.42)',
    },
    face: {
      flex: 1,
      overflow: 'hidden',
      borderRadius: design.radiusPanel,
      borderCurve: 'continuous',
    },
    edge: {
      ...StyleSheet.absoluteFill,
      borderWidth: 1,
      borderColor: LIGHT_ON_EDGE,
      borderRadius: design.radiusPanel,
      borderCurve: 'continuous',
    },
    pressArea: {
      position: 'absolute',
      top: 0,
      start: 0,
      end: 0,
      borderRadius: design.radiusPanel,
      borderCurve: 'continuous',
    },
    putBackArea: {
      position: 'absolute',
      bottom: 0,
      start: 0,
      end: 0,
      cursor: 'pointer',
    },
  })

  return styles
}

prepareStyles(createStyles)
