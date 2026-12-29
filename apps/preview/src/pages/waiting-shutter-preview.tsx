import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'
import { DirectionProvider } from 'touchmade/direction'
import {
  WaitingShutter,
  type WaitingShutterStatus,
} from 'touchmade/waiting-shutter'

import copy from '@/copy/waiting-shutter.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'
import { LoopsFeed } from '@/pages/loops-feed'

export function WaitingShutterPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.useNote} title={copy.useTitle}>
        <SampleCase api={copy.secondsApi} name={copy.secondsName} span="half">
          <WaitingShutter
            name={copy.showcase.name}
            seconds={30}
            style={looks.shutter}
          >
            <LoopsFeed />
          </WaitingShutter>
        </SampleCase>

        <SampleCase api={copy.ownApi} name={copy.ownName} span="half">
          <WaitingShutter
            labels={ownWords}
            name={copy.showcase.name}
            seconds={60}
            style={looks.shutter}
          >
            <LoopsFeed />
          </WaitingShutter>
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.stateNote} title={copy.stateTitle}>
        <SampleCase api={copy.shutApi} name={copy.shutName} span="half">
          <WaitingShutter
            defaultStatus="shut"
            name={copy.showcase.name}
            style={looks.shutter}
          >
            <LoopsFeed />
          </WaitingShutter>
        </SampleCase>

        <SampleCase api={copy.openApi} name={copy.openName} span="half">
          <WaitingShutter
            defaultStatus="open"
            name={copy.showcase.name}
            style={looks.shutter}
          >
            <LoopsFeed />
          </WaitingShutter>
        </SampleCase>

        <SampleCase api={copy.appApi} name={copy.appName} span="half">
          <ShutterWithButton />
        </SampleCase>

        <SampleCase api={copy.longApi} name={copy.longName} span="half">
          <WaitingShutter
            name={copy.longAppName}
            seconds={3600}
            style={looks.shutter}
          >
            <LoopsFeed />
          </WaitingShutter>
        </SampleCase>

        <SampleCase api={copy.rtlApi} name={copy.rtlName} span="half">
          <View style={looks.shutter}>
            <DirectionProvider direction="rtl" entrance="none">
              <WaitingShutter
                labels={hebrewWords}
                name={copy.rtlAppName}
                seconds={90}
              >
                <LoopsFeed />
              </WaitingShutter>
            </DirectionProvider>
          </View>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

function ShutterWithButton() {
  const [status, setStatus] = useState<WaitingShutterStatus>('open')

  let buttonLabel = copy.appOpen

  if (status == 'open') {
    buttonLabel = copy.appShut
  }

  function changeStatus() {
    if (status == 'open') {
      setStatus('shut')
      return
    }

    setStatus('open')
  }

  return (
    <View style={looks.withButton}>
      <WaitingShutter
        name={copy.showcase.name}
        onStatusChange={setStatus}
        status={status}
        style={looks.shutter}
      >
        <LoopsFeed />
      </WaitingShutter>

      <Button
        entrance="none"
        label={buttonLabel}
        onPress={changeStatus}
        size="sm"
        variant="outline"
      />
    </View>
  )
}

const ownWords = {
  question() {
    return copy.ownWords.question
  },
  notNow: copy.ownWords.notNow,
  waitAgain: copy.ownWords.waitAgain,
}

const hebrewWords = {
  question(name: string) {
    return `${copy.rtlQuestion} ${name}?`
  },
  opensIn(seconds: number) {
    return `${copy.rtlOpensIn} ${seconds} ${copy.rtlSeconds}`
  },
  notNow: copy.rtlNotNow,
  pullHint: copy.rtlPullHint,
  pushHint: copy.rtlPushHint,
  staysClosed(name: string) {
    return `${copy.rtlStaysClosed} ${name}`
  },
  closedNote: copy.rtlClosedNote,
  waitAgain: copy.rtlWaitAgain,
}

const looks = StyleSheet.create({
  shutter: {
    width: '100%',
    maxWidth: 320,
    alignSelf: 'center',
  },
  withButton: {
    width: '100%',
    alignItems: 'center',
    gap: 16,
  },
})
