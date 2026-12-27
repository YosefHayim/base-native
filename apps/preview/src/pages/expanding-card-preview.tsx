import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { ExpandingCard } from 'base-native/expanding-card'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/expanding-card.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

import { MadeiraPicture } from './expanding-card-pictures'

export function ExpandingCardPreview() {
  const { headland, peaks } = copy.walks

  return (
    <SampleBoard>
      <SampleGroup note={copy.layoutNote} title={copy.layoutTitle}>
        <SampleCase api={copy.columnApi} name={copy.columnName} span="half">
          <ExpandingCard
            description={peaks.description}
            picture={<MadeiraPicture place="peaks" />}
            ratio={1.8}
            title={peaks.title}
          >
            <Text style={looks.words}>{peaks.lead}</Text>
          </ExpandingCard>
        </SampleCase>

        <SampleCase api={copy.rowApi} name={copy.rowName} span="half">
          <ExpandingCard
            description={headland.description}
            layout="row"
            picture={<MadeiraPicture place="headland" />}
            title={headland.title}
          >
            <Text style={looks.words}>{headland.lead}</Text>
          </ExpandingCard>
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.controlNote} title={copy.controlTitle}>
        <SampleCase api={copy.appApi} name={copy.appName} span="full">
          <SurpriseWalk />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

function SurpriseWalk() {
  const [isOpen, setIsOpen] = useState(false)
  const { waterfall } = copy.walks

  function openWalk() {
    setIsOpen(true)
  }

  return (
    <View style={looks.surprise}>
      <ExpandingCard
        layout="row"
        onOpenChange={setIsOpen}
        open={isOpen}
        picture={<MadeiraPicture place="waterfall" />}
        title={waterfall.title}
      >
        <Text style={looks.words}>{waterfall.lead}</Text>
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

const looks = StyleSheet.create({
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
