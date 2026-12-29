import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { LinkPreview } from 'touchmade/link-preview'
import { Toggle } from 'touchmade/toggle'

import copy from '@/copy/link-preview.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

import { MadeiraPicture } from './expanding-card-pictures'

export function LinkPreviewPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.layoutNote} title={copy.layoutTitle}>
        <SampleCase api={copy.wideApi} name={copy.wideName} span="half">
          <LinkPreview
            description={copy.wideDescription}
            picture={<MadeiraPicture place="waterfall" />}
            style={looks.card}
            title={copy.wideTitle}
            url={copy.wideUrl}
          />
        </SampleCase>

        <SampleCase api={copy.smallApi} name={copy.smallName} span="half">
          <LinkPreview
            description={copy.wideDescription}
            layout="small"
            picture={<MadeiraPicture place="waterfall" />}
            style={looks.card}
            title={copy.wideTitle}
            url={copy.wideUrl}
          />
        </SampleCase>

        <SampleCase api={copy.plainApi} name={copy.plainName} span="half">
          <LinkPreview
            description={copy.plainDescription}
            style={looks.card}
            title={copy.plainTitle}
            url={copy.plainUrl}
          />
        </SampleCase>

        <SampleCase api={copy.bareApi} name={copy.bareName} span="half">
          <LinkPreview style={looks.card} url={copy.bareUrl} />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.arrivingNote} title={copy.arrivingTitle}>
        <SampleCase api={copy.arrivingApi} name={copy.arrivingName} span="full">
          <ArrivingPreview />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

function ArrivingPreview() {
  const [isLoading, setIsLoading] = useState(true)

  return (
    <View style={looks.arriving}>
      <LinkPreview
        description={copy.wideDescription}
        loading={isLoading}
        words={{ loadingPreview: copy.loadingLabel }}
        picture={<MadeiraPicture place="headland" />}
        style={looks.card}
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

const looks = StyleSheet.create({
  card: {
    maxWidth: 300,
  },
  arriving: {
    width: '100%',
    alignItems: 'center',
    gap: 16,
  },
})
