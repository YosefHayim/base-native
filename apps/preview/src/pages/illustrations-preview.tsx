import { Icon } from 'base-native/icon'
import {
  Illustration,
  type IllustrationSubject,
} from 'base-native/illustration'
import { theme } from 'base-native/theme'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/illustrations.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface SceneExample {
  subject: IllustrationSubject
  name: string
  api: string
}

export function IllustrationsPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.scenesNote} title={copy.scenesTitle}>
        {SCENES.map(function insertScene({ subject, name, api }) {
          return (
            <SampleCase key={subject} api={api} name={name} span="gallery">
              <Illustration entrance="none" label={name} subject={subject} />
            </SampleCase>
          )
        })}
      </SampleGroup>

      <SampleGroup note={copy.sizesNote} title={copy.sizesTitle}>
        <SampleCase api={copy.sizesApi} name={copy.sizesName} span="full">
          <View style={looks.sizes}>
            <Illustration entrance="none" size="sm" subject="box" />
            <Illustration entrance="none" size="md" subject="box" />
            <Illustration entrance="none" size="lg" subject="box" />
          </View>
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.errorNote} title={copy.errorTitle}>
        <SampleCase
          api={copy.errorCardApi}
          name={copy.errorCardName}
          span="half"
        >
          <Illustration
            entrance="none"
            label={copy.errorCardName}
            status="error"
            subject="credit-card"
          />
        </SampleCase>

        <SampleCase
          api={copy.errorCloudApi}
          name={copy.errorCloudName}
          span="half"
        >
          <Illustration
            entrance="none"
            label={copy.errorCloudName}
            status="error"
            subject="cloud"
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.ownNote} title={copy.ownTitle}>
        <SampleCase api={copy.ownIconApi} name={copy.ownIconName} span="half">
          <Illustration entrance="none" subject="box">
            <Icon
              color={theme.foreground}
              height={30}
              name="calendar"
              width={30}
            />
          </Illustration>
        </SampleCase>

        <SampleCase api={copy.ownErrorApi} name={copy.ownErrorName} span="half">
          <Illustration entrance="none" status="error" subject="box">
            <Icon
              color={theme.destructive}
              height={30}
              name="warning"
              width={30}
            />
          </Illustration>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const SCENES: readonly SceneExample[] = [
  {
    subject: 'documents',
    name: copy.documentsName,
    api: copy.documentsApi,
  },
  { subject: 'box', name: copy.boxName, api: copy.boxApi },
  { subject: 'cloud', name: copy.cloudName, api: copy.cloudApi },
  { subject: 'credit-card', name: copy.cardName, api: copy.cardApi },
  { subject: 'search', name: copy.searchName, api: copy.searchApi },
  { subject: 'inbox', name: copy.inboxName, api: copy.inboxApi },
  { subject: 'bell', name: copy.bellName, api: copy.bellApi },
  { subject: 'calendar', name: copy.calendarName, api: copy.calendarApi },
  { subject: 'chat', name: copy.chatName, api: copy.chatApi },
  { subject: 'map', name: copy.mapName, api: copy.mapApi },
  { subject: 'lock', name: copy.lockName, api: copy.lockApi },
  { subject: 'done', name: copy.doneName, api: copy.doneApi },
]

const looks = StyleSheet.create({
  sizes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: 24,
  },
})
