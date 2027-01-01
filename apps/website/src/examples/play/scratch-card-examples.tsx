import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { ScratchCard } from 'touchmade/scratch-card'

import copy from '@/copy/scratch-card.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

interface UnderCoverProps {
  big: string
  small: string
}

export function ScratchCardExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.variantNote} title={copy.variantTitle}>
        <ExampleCase
          api={copy.secondaryApi}
          name={copy.secondaryName}
          span="half"
        >
          <ScratchCard
            label={copy.scratchLabel}
            words={{ reveal: copy.revealLabel }}
          >
            <UnderCover big={copy.secondaryBig} small={copy.secondarySmall} />
          </ScratchCard>
        </ExampleCase>

        <ExampleCase api={copy.primaryApi} name={copy.primaryName} span="half">
          <ScratchCard
            label={copy.scratchLabel}
            words={{ reveal: copy.revealLabel }}
            variant="primary"
          >
            <UnderCover big={copy.primaryBig} small={copy.primarySmall} />
          </ScratchCard>
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.startNote} title={copy.startTitle}>
        <ExampleCase api={copy.startedApi} name={copy.startedName} span="half">
          <ScratchCard
            defaultScratch={FIRST_STROKE}
            label={copy.startedLabel}
            revealAt={0.35}
            words={{ reveal: copy.revealLabel }}
          >
            <UnderCover big={copy.startedBig} small={copy.startedSmall} />
          </ScratchCard>
        </ExampleCase>

        <ExampleCase api={copy.pinApi} name={copy.pinName} span="half">
          <CardPin />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function CardPin() {
  const [isPinShown, setIsPinShown] = useState(false)

  function showPin() {
    setIsPinShown(true)
  }

  function coverPin() {
    setIsPinShown(false)
  }

  return (
    <ScratchCard
      label={copy.pinLabel}
      onReveal={showPin}
      revealed={isPinShown}
      words={{ reveal: copy.pinRevealLabel }}
      variant="primary"
    >
      <View style={styles.pin}>
        <UnderCover big={copy.pinBig} small={copy.pinSmall} />
        <Button
          entrance="none"
          label={copy.pinCover}
          onPress={coverPin}
          size="sm"
          variant="outline"
        />
      </View>
    </ScratchCard>
  )
}

function UnderCover({ big, small }: UnderCoverProps) {
  return (
    <View style={styles.words}>
      <Text style={styles.big}>{big}</Text>
      <Text style={styles.small}>{small}</Text>
    </View>
  )
}

const FIRST_STROKE = [
  { x: 0.1, y: 0.3 },
  { x: 0.24, y: 0.16 },
  { x: 0.2, y: 0.42 },
  { x: 0.4, y: 0.18 },
]

const styles = StyleSheet.create({
  words: {
    alignItems: 'center',
    gap: 4,
  },
  big: {
    color: design.foreground,
    fontSize: 21,
    fontWeight: '600',
    letterSpacing: -0.5,
    textAlign: 'center',
  },
  small: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  pin: {
    alignItems: 'center',
    gap: 14,
  },
})
