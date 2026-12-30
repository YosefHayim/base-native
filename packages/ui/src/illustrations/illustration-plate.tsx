import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { useDesign } from '../design/design-provider'
import { Glow, Surface } from './illustration-light'
import { type Moves, readJump, readSwing } from './illustration-motion'
import { Drawing, Moving } from './illustration-stage'

export const PLATE_ROUND_SECONDS = 8

interface IllustrationPlateProps {
  children: ReactNode
  accent: string
  isRefused: boolean
}

const PLATE_FOOT = { x: 140, y: 164 }

const floatingPlate: Moves = {
  moveY(seconds) {
    return 2 * Math.sin((seconds / 4) * 2 * Math.PI)
  },
}

const nudgedPlate: Moves = {
  moveY(seconds) {
    return readJump(seconds, { start: 0, end: 0.5, height: 9 })
  },
  turn(seconds) {
    return readSwing(seconds, { start: 0.1, end: 1.2, size: 4, swings: 2 })
  },
}

// Whatever the app puts in the middle stands on this plate.
export function IllustrationPlate({
  children,
  accent,
  isRefused,
}: IllustrationPlateProps) {
  const design = useDesign()
  let edgeColor = design.border

  if (isRefused) {
    edgeColor = accent
  }

  return (
    <>
      <Drawing>
        <Glow radiusX={64} radiusY={11} strength={0.24} x={144} y={181} />
        <Glow radiusX={92} radiusY={17} strength={0.08} x={150} y={182} />
      </Drawing>

      <Moving answer={nudgedPlate} pivot={PLATE_FOOT} story={floatingPlate}>
        <Drawing>
          <Surface
            color={edgeColor}
            direction="across"
            light={[0.1, 0.3, 0.1, -0.1, -0.25]}
            path={PLATE_EDGE}
          />
          <Surface color={design.border} light={[0.7, 0.1]} path={PLATE_RIM} />
          <Surface color={design.card} light={[0.04, -0.05]} path={PLATE} />
        </Drawing>

        <View style={styles.middle}>{children}</View>
      </Moving>
    </>
  )
}

const styles = StyleSheet.create({
  middle: {
    position: 'absolute',
    top: '20.5%',
    left: '26.8%',
    width: '46.4%',
    height: '46.4%',
    alignItems: 'center',
    justifyContent: 'center',
  },
})

const PLATE =
  'M112 48H168C182 48 190 56 190 70V126C190 140 182 148 168 148H112' +
  'C98 148 90 140 90 126V70C90 56 98 48 112 48Z'

const PLATE_RIM =
  'M112 46H168C183 46 192 55 192 70V126C192 141 183 150 168 150H112' +
  'C97 150 88 141 88 126V70C88 55 97 46 112 46Z'

const PLATE_EDGE =
  'M88 100H192V135C192 150 183 159 168 159H112C97 159 88 150 88 135Z'
