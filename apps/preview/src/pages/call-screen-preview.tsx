import { CallScreen } from 'base-native/call-screen'
import { type ComponentProps, useEffect, useState } from 'react'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/call-screen.json'
import { NoaInHerStudio, YouAtHome } from '@/docs/call-pictures-example'
import { exampleApp } from '@/docs/example-app'
import { InboxExample } from '@/docs/inbox-example'
import { FULL_PHONE_INSETS } from '@/docs/phone-stage'
import { ScreenState, ScreenStates } from '@/docs/screen-states'

const { states } = copy

export function CallScreenPreview() {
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
          onVideoChange={exampleApp.opensAnotherScreen}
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
          onVideoChange={exampleApp.opensAnotherScreen}
        />
      </ScreenState>
      <ScreenState line={states.lostLine} name={states.lost}>
        <StillCall connection="lost" />
      </ScreenState>
      <ScreenState line={states.smallLine} name={states.small}>
        <View style={looks.app}>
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
function StillCall(props: StillCallProps) {
  const [startedAt, setStartedAt] = useState<number | undefined>()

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
      person={{ name: copy.person }}
      startedAt={startedAt}
      theirLevel={0.5}
      onCallAgain={exampleApp.opensAnotherScreen}
      onClose={exampleApp.opensAnotherScreen}
      onEnd={exampleApp.opensAnotherScreen}
      {...props}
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

const looks = StyleSheet.create({
  app: {
    flex: 1,
    minHeight: 0,
  },
})
