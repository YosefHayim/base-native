import { useRef } from 'react'
import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'
import {
  Confetti,
  type ConfettiHandle,
  type ConfettiOrigin,
  type ConfettiPattern,
} from 'touchmade/confetti'

import copy from '@/copy/confetti.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

interface ConfettiTileProps {
  colors?: readonly string[]
  count?: number
  emoji?: readonly string[]
  label: string
  origin?: ConfettiOrigin
  pattern?: ConfettiPattern
}

function ConfettiTile({ label, ...shower }: ConfettiTileProps) {
  const confetti = useRef<ConfettiHandle>(null)

  function handlePress() {
    confetti.current?.fire()
  }

  return (
    <View style={styles.tile}>
      <Button
        entrance="none"
        label={label}
        onPress={handlePress}
        size="sm"
        variant="outline"
      />
      <Confetti {...shower} ref={confetti} />
    </View>
  )
}

export function ConfettiExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.patternsNote} title={copy.patternsTitle}>
        <ExampleCase api={copy.burstApi} name={copy.burstName} span="third">
          <ConfettiTile count={TILE_COUNT} label={copy.fire} pattern="burst" />
        </ExampleCase>
        <ExampleCase api={copy.cannonsApi} name={copy.cannonsName} span="third">
          <ConfettiTile
            count={TILE_COUNT}
            label={copy.fire}
            pattern="cannons"
          />
        </ExampleCase>
        <ExampleCase api={copy.rainApi} name={copy.rainName} span="third">
          <ConfettiTile count={TILE_COUNT} label={copy.fire} pattern="rain" />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.ownNote} title={copy.ownTitle}>
        <ExampleCase api={copy.emojiApi} name={copy.emojiName} span="third">
          <ConfettiTile
            count={EMOJI_COUNT}
            emoji={copy.emojiPieces}
            label={copy.emojiLabel}
          />
        </ExampleCase>
        <ExampleCase api={copy.colorsApi} name={copy.colorsName} span="third">
          <ConfettiTile
            colors={copy.teamColors}
            count={TILE_COUNT}
            label={copy.colorsLabel}
            pattern="cannons"
          />
        </ExampleCase>
        <ExampleCase api={copy.originApi} name={copy.originName} span="third">
          <ConfettiTile
            count={TILE_COUNT}
            label={copy.originLabel}
            origin={BOTTOM_MIDDLE}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const TILE_COUNT = 40
const EMOJI_COUNT = 16
const BOTTOM_MIDDLE: ConfettiOrigin = { across: 0.5, down: 1 }

const styles = StyleSheet.create({
  // Covers the padding of the tile, so no piece is cut off inside it.
  tile: {
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 220,
    marginHorizontal: -20,
    marginVertical: -28,
  },
})
