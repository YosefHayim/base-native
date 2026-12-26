import { CardHeader } from 'base-native/card-header'
import { StyleSheet, View } from 'react-native'
import copy from '@/copy/card-header.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const menuActions = [
  { id: 'share', label: copy.share },
  { id: 'duplicate', label: copy.duplicate },
  { id: 'archive', label: copy.archive },
]

const studyPicture = {
  fallbackLetters: copy.fallbackLetters,
  imageAddress: copy.imageAddress,
  imageLabel: copy.imageLabel,
}

interface HeaderSample {
  id: string
  name: string
  api: string
  picture: typeof studyPicture | null
}

const HEADER_SAMPLES: readonly HeaderSample[] = [
  {
    id: 'plain',
    name: copy.plainName,
    api: copy.plainApi,
    picture: null,
  },
  {
    id: 'picture',
    name: copy.pictureName,
    api: copy.pictureApi,
    picture: studyPicture,
  },
]

function showHeaderSample(sample: HeaderSample) {
  return (
    <SampleCase key={sample.id} api={sample.api} name={sample.name} span="half">
      <View style={looks.fill}>
        <CardHeader
          badgeLabel={copy.badge}
          entrance="none"
          menuActions={menuActions}
          overflowLabel={copy.overflow}
          picture={sample.picture}
          primaryLabel={copy.primary}
          secondaryLabel={copy.secondary}
          description={copy.supporting}
          title={copy.cardTitle}
        />
      </View>
    </SampleCase>
  )
}

export function CardHeaderPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.layoutsNote} title={copy.layoutsTitle}>
        {HEADER_SAMPLES.map(showHeaderSample)}
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  fill: {
    alignSelf: 'stretch',
    width: '100%',
  },
})
