import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { ExpandingCard } from 'touchmade/expanding-card'

import copy from '@/copy/expanding-card.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

import { MadeiraPicture } from './expanding-card-pictures'

export function ExpandingCardExamples() {
  const { headland, peaks } = copy.walks

  return (
    <ExampleBoard>
      <ExampleGroup note={copy.layoutNote} title={copy.layoutTitle}>
        <ExampleCase api={copy.columnApi} name={copy.columnName} span="half">
          <ExpandingCard
            description={peaks.description}
            picture={<MadeiraPicture place="peaks" />}
            ratio={1.8}
            title={peaks.title}
          >
            <Text style={styles.words}>{peaks.lead}</Text>
          </ExpandingCard>
        </ExampleCase>

        <ExampleCase api={copy.rowApi} name={copy.rowName} span="half">
          <ExpandingCard
            description={headland.description}
            layout="row"
            picture={<MadeiraPicture place="headland" />}
            title={headland.title}
          >
            <Text style={styles.words}>{headland.lead}</Text>
          </ExpandingCard>
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.controlNote} title={copy.controlTitle}>
        <ExampleCase api={copy.appApi} name={copy.appName} span="full">
          <SurpriseWalk />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function SurpriseWalk() {
  const [isOpen, setIsOpen] = useState(false)
  const { waterfall } = copy.walks

  function openWalk() {
    setIsOpen(true)
  }

  return (
    <View style={styles.surprise}>
      <ExpandingCard
        layout="row"
        onOpenChange={setIsOpen}
        open={isOpen}
        picture={<MadeiraPicture place="waterfall" />}
        title={waterfall.title}
      >
        <Text style={styles.words}>{waterfall.lead}</Text>
      </ExpandingCard>
      <Button
        entrance="none"
        label={copy.appButton}
        onPress={openWalk}
        variant="outline"
      />
    </View>
  )
}

const styles = StyleSheet.create({
  words: {
    color: design.foreground,
    fontSize: 17,
    lineHeight: 26,
  },
  surprise: {
    width: '100%',
    maxWidth: 320,
    gap: 12,
  },
})
