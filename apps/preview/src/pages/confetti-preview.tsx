import { Button } from 'base-native/button'
import {
  Confetti,
  type ConfettiHandle,
  type ConfettiOrigin,
  type ConfettiPattern,
} from 'base-native/confetti'
import { useRef } from 'react'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/confetti.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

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
    <View style={looks.tile}>
      <Button
        entrance="none"
        label={label}
        onPress={handlePress}
        size="small"
        variant="outline"
      />
      <Confetti {...shower} ref={confetti} />
    </View>
  )
}

export function ConfettiPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.patternsNote} title={copy.patternsTitle}>
        <SampleCase api={copy.burstApi} name={copy.burstName} span="third">
          <ConfettiTile count={TILE_COUNT} label={copy.fire} pattern="burst" />
        </SampleCase>
        <SampleCase api={copy.cannonsApi} name={copy.cannonsName} span="third">
          <ConfettiTile
            count={TILE_COUNT}
            label={copy.fire}
            pattern="cannons"
          />
        </SampleCase>
        <SampleCase api={copy.rainApi} name={copy.rainName} span="third">
          <ConfettiTile count={TILE_COUNT} label={copy.fire} pattern="rain" />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.ownNote} title={copy.ownTitle}>
        <SampleCase api={copy.emojiApi} name={copy.emojiName} span="third">
          <ConfettiTile
            count={EMOJI_COUNT}
            emoji={copy.emojiPieces}
            label={copy.emojiLabel}
          />
        </SampleCase>
        <SampleCase api={copy.colorsApi} name={copy.colorsName} span="third">
          <ConfettiTile
            colors={copy.teamColors}
            count={TILE_COUNT}
            label={copy.colorsLabel}
            pattern="cannons"
          />
        </SampleCase>
        <SampleCase api={copy.originApi} name={copy.originName} span="third">
          <ConfettiTile
            count={TILE_COUNT}
            label={copy.originLabel}
            origin={BOTTOM_MIDDLE}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const TILE_COUNT = 40
const EMOJI_COUNT = 16
const BOTTOM_MIDDLE: ConfettiOrigin = { across: 0.5, down: 1 }

const looks = StyleSheet.create({
  // Covers the padding of the sample tile, so no piece is cut off inside it.
  tile: {
    alignSelf: 'stretch',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 220,
    marginHorizontal: -20,
    marginVertical: -28,
  },
})
