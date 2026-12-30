import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { LinkPreview } from 'touchmade/link-preview'
import { Toggle } from 'touchmade/toggle'

import copy from '@/copy/link-preview.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

import { MadeiraPicture } from '@/examples/overlays/expanding-card-pictures'

export function LinkPreviewExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.layoutNote} title={copy.layoutTitle}>
        <ExampleCase api={copy.wideApi} name={copy.wideName} span="half">
          <LinkPreview
            description={copy.wideDescription}
            picture={<MadeiraPicture place="waterfall" />}
            style={styles.card}
            title={copy.wideTitle}
            url={copy.wideUrl}
          />
        </ExampleCase>

        <ExampleCase api={copy.smallApi} name={copy.smallName} span="half">
          <LinkPreview
            description={copy.wideDescription}
            layout="small"
            picture={<MadeiraPicture place="waterfall" />}
            style={styles.card}
            title={copy.wideTitle}
            url={copy.wideUrl}
          />
        </ExampleCase>

        <ExampleCase api={copy.plainApi} name={copy.plainName} span="half">
          <LinkPreview
            description={copy.plainDescription}
            style={styles.card}
            title={copy.plainTitle}
            url={copy.plainUrl}
          />
        </ExampleCase>

        <ExampleCase api={copy.bareApi} name={copy.bareName} span="half">
          <LinkPreview style={styles.card} url={copy.bareUrl} />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.arrivingNote} title={copy.arrivingTitle}>
        <ExampleCase
          api={copy.arrivingApi}
          name={copy.arrivingName}
          span="full"
        >
          <ArrivingPreview />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function ArrivingPreview() {
  const [isLoading, setIsLoading] = useState(true)

  return (
    <View style={styles.arriving}>
      <LinkPreview
        description={copy.wideDescription}
        busy={isLoading}
        words={{ loadingPreview: copy.loadingLabel }}
        picture={<MadeiraPicture place="headland" />}
        style={styles.card}
        title={copy.wideTitle}
        url={copy.wideUrl}
      />

      <Toggle
        entrance="none"
        onPressedChange={setIsLoading}
        pressed={isLoading}
        variant="outline"
      >
        {copy.arrivingToggle}
      </Toggle>
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    maxWidth: 300,
  },
  arriving: {
    width: '100%',
    alignItems: 'center',
    gap: 16,
  },
})
