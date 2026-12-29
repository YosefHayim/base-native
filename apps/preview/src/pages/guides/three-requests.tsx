import { type ReactNode, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { DesignProvider } from 'touchmade/design-provider'

import copy from '@/copy/why.json'
import { createDesignFromSettings } from '@/design-editor/settings'
import { Segments } from '@/docs/component-page/segments'
import { GuideScene } from '@/docs/guide/guide-scene'
import { clayLook } from '@/docs/header-menu/design-panel'
import { WindowBox } from '@/docs/window/window-box'
import type { WindowLook } from '@/docs/window/window-look'
import { narrowestWindowWithRow } from '@/docs/window/window-widths'

import {
  FinishedBirthday,
  FinishedEmail,
  FinishedPaywall,
} from './finished-parts'
import { BirthdayDraft, EmailDraft, PaywallDraft } from './first-drafts'

type Version = 'drafts' | 'touchmade'
type Time = 'light' | 'dark'

const words = copy.drafts
const appDesign = createDesignFromSettings(clayLook.settings)

const versionSegments = [
  { name: 'drafts', label: words.versions.drafts },
  { name: 'touchmade', label: words.versions.touchmade },
] as const

const timeSegments = [
  { name: 'light', label: words.times.day },
  { name: 'dark', label: words.times.night },
] as const

function pickCaption(version: Version, time: Time) {
  if (version == 'touchmade') {
    return words.captions.touchmade
  }

  if (time == 'dark') {
    return words.captions.draftsAtNight
  }

  return words.captions.drafts
}

// What three chats made, and the same three from the kit. The drafts know no
// night, so only the room around them changes.
export function ThreeRequests() {
  const [version, setVersion] = useState<Version>('drafts')
  const [time, setTime] = useState<Time>('light')

  return (
    <GuideScene caption={pickCaption(version, time)} id="why-drafts">
      <View style={[looks.room, time == 'dark' && looks.nightRoom]}>
        {version == 'drafts' && (
          <TwoColumns
            first={[
              <BirthdayDraft key="birthday" />,
              <EmailDraft key="email" />,
            ]}
            second={<PaywallDraft />}
          />
        )}

        {version == 'touchmade' && (
          <DesignProvider colorMode={time} design={appDesign}>
            <TwoColumns
              first={[
                <FinishedBirthday key="birthday" />,
                <FinishedEmail key="email" />,
              ]}
              second={<FinishedPaywall />}
            />
          </DesignProvider>
        )}
      </View>

      <View style={looks.choices}>
        <Segments
          chosen={version}
          hasLabels={true}
          isRadioGroup={true}
          label={words.chooseVersion}
          segments={versionSegments}
          onChoose={setVersion}
        />
        <Segments
          chosen={time}
          hasLabels={true}
          isRadioGroup={true}
          label={words.chooseTime}
          segments={timeSegments}
          onChoose={setTime}
        />
      </View>
    </GuideScene>
  )
}

interface TwoColumnsProps {
  first: ReactNode
  second: ReactNode
}

// Below each other on a phone.
function TwoColumns({ first, second }: TwoColumnsProps) {
  return (
    <WindowBox id="why-pieces" style={looks.pieces} windowLooks={pieceLooks}>
      <WindowBox
        id="why-first-column"
        style={looks.column}
        windowLooks={columnLooks}
      >
        {first}
      </WindowBox>
      <WindowBox
        id="why-second-column"
        style={looks.column}
        windowLooks={columnLooks}
      >
        {second}
      </WindowBox>
    </WindowBox>
  )
}

const NIGHT = '#0b0b0d'

const looks = StyleSheet.create({
  room: {
    width: '100%',
    borderRadius: 34,
    borderCurve: 'continuous',
  },
  nightRoom: {
    padding: 10,
    margin: -10,
    backgroundColor: NIGHT,
  },
  pieces: {
    width: '100%',
    flexDirection: 'row',
    gap: 14,
  },
  column: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    minWidth: 0,
    gap: 14,
  },
  choices: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
  },
})

const pieceLooks: WindowLook[] = [
  {
    below: narrowestWindowWithRow,
    look: { flexDirection: 'column' },
  },
]

const columnLooks: WindowLook[] = [
  {
    below: narrowestWindowWithRow,
    look: { flexBasis: 'auto' },
  },
]
