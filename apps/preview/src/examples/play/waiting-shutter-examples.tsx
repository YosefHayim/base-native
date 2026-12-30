import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'
import { DirectionProvider } from 'touchmade/direction'
import {
  WaitingShutter,
  type WaitingShutterStatus,
} from 'touchmade/waiting-shutter'

import copy from '@/copy/waiting-shutter.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { LoopsFeed } from '@/examples/media/loops-feed'

export function WaitingShutterExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.useNote} title={copy.useTitle}>
        <ExampleCase api={copy.secondsApi} name={copy.secondsName} span="half">
          <WaitingShutter
            name={copy.showcase.name}
            seconds={30}
            style={styles.shutter}
          >
            <LoopsFeed />
          </WaitingShutter>
        </ExampleCase>

        <ExampleCase api={copy.ownApi} name={copy.ownName} span="half">
          <WaitingShutter
            words={ownWords}
            name={copy.showcase.name}
            seconds={60}
            style={styles.shutter}
          >
            <LoopsFeed />
          </WaitingShutter>
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.stateNote} title={copy.stateTitle}>
        <ExampleCase api={copy.shutApi} name={copy.shutName} span="half">
          <WaitingShutter
            defaultStatus="shut"
            name={copy.showcase.name}
            style={styles.shutter}
          >
            <LoopsFeed />
          </WaitingShutter>
        </ExampleCase>

        <ExampleCase api={copy.openApi} name={copy.openName} span="half">
          <WaitingShutter
            defaultStatus="open"
            name={copy.showcase.name}
            style={styles.shutter}
          >
            <LoopsFeed />
          </WaitingShutter>
        </ExampleCase>

        <ExampleCase api={copy.appApi} name={copy.appName} span="half">
          <ShutterWithButton />
        </ExampleCase>

        <ExampleCase api={copy.longApi} name={copy.longName} span="half">
          <WaitingShutter
            name={copy.longAppName}
            seconds={3600}
            style={styles.shutter}
          >
            <LoopsFeed />
          </WaitingShutter>
        </ExampleCase>

        <ExampleCase api={copy.rtlApi} name={copy.rtlName} span="half">
          <View style={styles.shutter}>
            <DirectionProvider direction="rtl" entrance="none">
              <WaitingShutter
                words={hebrewWords}
                name={copy.rtlAppName}
                seconds={90}
              >
                <LoopsFeed />
              </WaitingShutter>
            </DirectionProvider>
          </View>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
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
    <View style={styles.withButton}>
      <WaitingShutter
        name={copy.showcase.name}
        onStatusChange={setStatus}
        status={status}
        style={styles.shutter}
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

const styles = StyleSheet.create({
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
