import { type ComponentProps, useEffect, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { CallScreen } from 'touchmade/call-screen'

import copy from '@/copy/call-screen.json'
import { ScreenState, ScreenStates } from '@/docs/component-page/screen-states'
import {
  NoaInHerStudio,
  noaCalling,
  YouAtHome,
} from '@/docs/example-apps/call-pictures-example'
import { exampleApp } from '@/docs/example-apps/example-app'
import { InboxExample } from '@/docs/example-apps/inbox-example'
import { FULL_PHONE_INSETS } from '@/docs/stages/phone-stage'

const { states } = copy

export function CallScreenExamples() {
  return (
    <ScreenStates>
      <ScreenState
        hasLightSigns={true}
        isFull={true}
        line={states.videoLine}
        name={states.video}
      >
        <StillCall
          insets={FULL_PHONE_INSETS}
          theirVideo={<NoaInHerStudio />}
          yourVideo={<YouAtHome />}
          onFlipCamera={exampleApp.opensAnotherScreen}
        />
      </ScreenState>
      <ScreenState line={states.callingLine} name={states.calling}>
        <StillCall status="calling" />
      </ScreenState>
      <ScreenState line={states.mutedLine} name={states.muted}>
        <StillCall muted={true} yourLevel={0.7} />
      </ScreenState>
      <ScreenState
        hasLightSigns={true}
        isFull={true}
        line={states.weakLine}
        name={states.weak}
      >
        <StillCall
          insets={FULL_PHONE_INSETS}
          connection="weak"
          theirVideo={<NoaInHerStudio />}
          yourVideo={<YouAtHome />}
          onFlipCamera={exampleApp.opensAnotherScreen}
        />
      </ScreenState>
      <ScreenState line={states.lostLine} name={states.lost}>
        <StillCall connection="lost" />
      </ScreenState>
      <ScreenState line={states.smallLine} name={states.small}>
        <View style={styles.app}>
          <InboxExample />
          <StillCall small={true} />
        </View>
      </ScreenState>
      <ScreenState line={states.endedLine} name={states.ended}>
        <EndedCall />
      </ScreenState>
    </ScreenStates>
  )
}

const TALKED_MILLISECONDS = 724_000

type StillCallProps = Omit<
  ComponentProps<typeof CallScreen>,
  'person' | 'onEnd'
>

// The clock is only read once the page stands, so the built page matches.
function StillCall({ muted = false, ...props }: StillCallProps) {
  const [startedAt, setStartedAt] = useState<number | undefined>()
  const [isMuted, setIsMuted] = useState(muted)
  const [isOnSpeaker, setIsOnSpeaker] = useState(false)
  const [isFilming, setIsFilming] = useState(props.yourVideo != null)

  useEffect(function startInThePast() {
    const starting = setTimeout(function start() {
      setStartedAt(Date.now() - TALKED_MILLISECONDS)
    }, 0)

    return function stopStarting() {
      clearTimeout(starting)
    }
  }, [])

  return (
    <CallScreen
      person={noaCalling}
      startedAt={startedAt}
      muted={isMuted}
      speaker={isOnSpeaker}
      theirLevel={0.5}
      video={isFilming}
      onCallAgain={exampleApp.opensAnotherScreen}
      onClose={exampleApp.opensAnotherScreen}
      onEnd={exampleApp.opensAnotherScreen}
      onMutedChange={setIsMuted}
      onSpeakerChange={setIsOnSpeaker}
      {...props}
      {...(props.yourVideo != null && { onVideoChange: setIsFilming })}
    />
  )
}

const TALK_FIRST_MILLISECONDS = 400

function EndedCall() {
  const [status, setStatus] = useState<'connected' | 'ended'>('connected')

  useEffect(function endSoon() {
    const ending = setTimeout(function end() {
      setStatus('ended')
    }, TALK_FIRST_MILLISECONDS)

    return function keepTalking() {
      clearTimeout(ending)
    }
  }, [])

  return <StillCall status={status} theirLevel={0} />
}

const styles = StyleSheet.create({
  app: {
    flex: 1,
    minHeight: 0,
  },
})
