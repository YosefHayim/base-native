import { Animated, StyleSheet } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { design } from 'touchmade/design'

import type { ReceiptLook } from './use-receipt-look'

// The paper behind the words and the signature, torn off at its lower edge.
export function SignatureReceiptPaper({
  look,
}: {
  look: ReceiptLook['paper']
}) {
  // The teeth have the color of the card behind the paper.
  const teeth = Array.from({ length: TOOTH_COUNT }, function drawTooth(_, x) {
    return `M${x} 1L${x + 0.5} 0L${x + 1} 1Z`
  })

  return (
    <Animated.View style={[styles.paper, look]}>
      <Svg
        height={6}
        preserveAspectRatio="none"
        style={styles.tornEdge}
        viewBox={`0 0 ${TOOTH_COUNT} 1`}
        width="100%"
      >
        <Path d={teeth.join('')} fill={design.background} />
      </Svg>
    </Animated.View>
  )
}

const TOOTH_COUNT = 26
// How far the paper reaches past the words on it.
const PAPER_MARGIN = 12

const styles = StyleSheet.create({
  paper: {
    position: 'absolute',
    top: -PAPER_MARGIN,
    bottom: 0,
    start: -PAPER_MARGIN,
    end: -PAPER_MARGIN,
    borderTopLeftRadius: design.radiusLarge,
    borderTopRightRadius: design.radiusLarge,
    backgroundColor: design.secondary,
    transformOrigin: 'bottom',
  },
  tornEdge: {
    position: 'absolute',
    start: 0,
    bottom: 0,
  },
})
