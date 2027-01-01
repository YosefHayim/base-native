import { Dial } from 'touchmade/dial'
import { WhatsNewScreen } from 'touchmade/whats-new-screen'

import copy from '@/copy/whats-new-screen.json'
import { ScreenState, ScreenStates } from '@/docs/component-page/screen-states'
import { exampleApp } from '@/docs/example-apps/example-app'
import type { ScreenStep } from '@/docs/stages/played-screen'

const { heat, share, quiet } = copy.changes

const openSharing: ScreenStep[] = [{ press: `Show me: ${share.title}` }]

export function WhatsNewScreenExamples() {
  return (
    <ScreenStates>
      <ScreenState line={copy.states.liveLine} name={copy.states.live}>
        <ExampleNews onOpenPlace={exampleApp.opensAnotherScreen} />
      </ScreenState>
      <ScreenState
        line={copy.states.seenLine}
        name={copy.states.seen}
        steps={openSharing}
      >
        <ExampleNews onOpenPlace={exampleApp.opensAnotherScreen} />
      </ScreenState>
      <ScreenState line={copy.states.wordsLine} name={copy.states.words}>
        <WordsOnly />
      </ScreenState>
      <ScreenState line={copy.states.closeLine} name={copy.states.close}>
        <WordsOnly onBack={exampleApp.opensAnotherScreen} />
      </ScreenState>
    </ScreenStates>
  )
}

interface ExampleNewsProps {
  onOpenPlace: (title: string) => void
}

export function ExampleNews({ onOpenPlace }: ExampleNewsProps) {
  return (
    <WhatsNewScreen
      changes={[
        { ...heat, sign: 'flame', picture: <HeatDial /> },
        {
          ...share,
          sign: 'send',
          onTry: function openSharingPlace() {
            onOpenPlace(share.title)
          },
        },
        {
          ...quiet,
          sign: 'moon',
          onTry: function openQuietNights() {
            onOpenPlace(quiet.title)
          },
        },
      ]}
      version={copy.version}
      onDone={exampleApp.opensAnotherScreen}
    />
  )
}

interface WordsOnlyProps {
  onBack?: () => void
}

function WordsOnly({ onBack }: WordsOnlyProps) {
  return (
    <WhatsNewScreen
      changes={[
        { ...share, sign: 'send' },
        { ...quiet, sign: 'moon' },
      ]}
      version={copy.version}
      onBack={onBack}
      onDone={exampleApp.opensAnotherScreen}
    />
  )
}

function HeatDial() {
  return (
    <Dial
      defaultValue={1240}
      label={heat.dialLabel}
      max={1300}
      min={600}
      size="sm"
      step={5}
    />
  )
}
