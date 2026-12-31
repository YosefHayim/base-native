import type { ComponentType, ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Animated } from 'react-native'
import { CameraCapture } from 'touchmade/camera-capture'
import { CompareChanges } from 'touchmade/compare-changes'
import { DeepCarousel } from 'touchmade/deep-carousel'
import { NavBar } from 'touchmade/nav-bar'
import {
  NavBarLargeTitle,
  useLargeTitle,
} from 'touchmade/parts/nav-bar-large-title'
import { StoryFace } from 'touchmade/parts/story-viewer-face'
import { Text } from 'touchmade/text'
import { VideoFeed } from 'touchmade/video-feed'
import { WeekStrip } from 'touchmade/week-strip'
import { TabsPages } from 'touchmade-source/navigation/tabs/pages'
import { SortDeckCard } from 'touchmade-source/play/sort-deck/card'
import { describe, expect, test, vi } from 'vitest'

// A browser throws Android's importantForAccessibility away. Here it is written
// into the page, so a test can read what each phone is told.
vi.mock('react-native', async function writeWhatAndroidHears(loadOriginal) {
  const original = await loadOriginal<typeof import('react-native')>()

  interface HearableProps {
    importantForAccessibility?: string
    dataSet?: object
  }

  function keepImportance(Drawn: ComponentType<HearableProps>) {
    return function DrawnWithImportance(props: HearableProps) {
      const importance = props.importantForAccessibility

      return <Drawn {...props} dataSet={{ ...props.dataSet, importance }} />
    }
  }

  return {
    ...original,
    View: keepImportance(original.View as ComponentType<HearableProps>),
    Animated: {
      ...original.Animated,
      View: keepImportance(
        original.Animated.View as unknown as ComponentType<HearableProps>,
      ),
      createAnimatedComponent(Drawn: ComponentType<HearableProps>) {
        return keepImportance(
          original.Animated.createAnimatedComponent(
            Drawn,
          ) as unknown as ComponentType<HearableProps>,
        )
      },
    },
  }
})

const HEARD = { onTheWeb: true, onAndroid: true }
const NOT_HEARD = { onTheWeb: false, onAndroid: false }
// An icon of plain lines is never read aloud. Its button has the words.
const ICON = NOT_HEARD

const CLIPS = [
  { id: 'kiln', title: 'The kiln' },
  { id: 'wheel', title: 'The wheel' },
]
const SLIDE = { id: 'kiln', label: 'The kiln' }
const STORY = { id: 'ines', name: 'Ines', slides: [SLIDE] }

// Every part that a control hides at some moment, in the order of the page.
function listReach(control: ReactNode) {
  const page = renderToStaticMarkup(control)
  const partsThatCanHide = page.split('<').filter(function canHide(tag) {
    return tag.includes('data-importance="')
  })

  return partsThatCanHide.map(function readReach(tag) {
    return {
      onTheWeb: tag.includes('aria-hidden="true"') == false,
      onAndroid: tag.includes('data-importance="no-hide-descendants"') == false,
    }
  })
}

function TitleOnThePage({ hasShrunk }: { hasShrunk: boolean }) {
  const largeTitle = { ...useLargeTitle(), hasShrunk }

  return <NavBarLargeTitle largeTitle={largeTitle} title="Trips" />
}

function TitleInTheBar({ hasShrunk }: { hasShrunk: boolean }) {
  const largeTitle = { ...useLargeTitle(), hasShrunk }

  return <NavBar entrance="none" largeTitle={largeTitle} title="Trips" />
}

function Face({ progress }: { progress?: Animated.Value }) {
  const turn = {
    position: new Animated.Value(0),
    width: 390,
    isFlat: false,
    isRightToLeft: false,
  }

  return (
    <StoryFace
      place={0}
      progress={progress}
      slide={SLIDE}
      story={STORY}
      turn={turn}
    />
  )
}

function DeckCard({ depth }: { depth: number }) {
  return (
    <SortDeckCard
      content={<Text>Taxi</Text>}
      depth={depth}
      disabled={false}
      height={400}
      onGone={ignore}
      onThrow={ignore}
      seenAs="taxi"
      sides={{ left: 'Reject', right: 'Approve' }}
      width={300}
    />
  )
}

function ignore() {}

function hidesTheModesWhileRecording() {
  expect(listReach(<CameraCapture />)).toEqual([HEARD])
  expect(listReach(<CameraCapture recording />)).toEqual([NOT_HEARD])
}

function hidesTheTitleThatIsNotInSight() {
  expect(listReach(<TitleOnThePage hasShrunk={false} />)).toEqual([HEARD])
  expect(listReach(<TitleInTheBar hasShrunk={false} />)).toEqual([NOT_HEARD])
  expect(listReach(<TitleOnThePage hasShrunk={true} />)).toEqual([NOT_HEARD])
  expect(listReach(<TitleInTheBar hasShrunk={true} />)).toEqual([HEARD])
}

function hidesTheCardsBehindTheFirst() {
  expect(listReach(<DeckCard depth={0} />)).toEqual([HEARD])
  expect(listReach(<DeckCard depth={1} />)).toEqual([NOT_HEARD])
}

function hidesTheStoryBeside() {
  expect(listReach(<Face progress={new Animated.Value(0)} />)).toEqual([HEARD])
  expect(listReach(<Face />)).toEqual([NOT_HEARD])
}

function hidesTheClipsOutOfSight() {
  const feed = <VideoFeed clips={CLIPS} height={600} label="Clips" />

  expect(listReach(feed)).toEqual([HEARD, NOT_HEARD])
}

function readsTheWeekInSight() {
  const weekStrip = <WeekStrip locale="en-GB" />

  expect(listReach(weekStrip)).toEqual([ICON, ICON, HEARD])
}

function hidesTheCardsAtTheSides() {
  const carousel = (
    <DeepCarousel label="Rooms">
      <Text>Attic</Text>
      <Text>Cellar</Text>
    </DeepCarousel>
  )

  expect(listReach(carousel)).toEqual([HEARD, NOT_HEARD, ICON, ICON])
}

function readsThePageOfTheChosenTab() {
  const pages = (
    <TabsPages
      fillsHeight={false}
      isBesideList={false}
      isRightToLeft={false}
      onSelectTab={ignore}
      pages={[
        { tab: 'plan', children: <Text>Plan</Text> },
        { tab: 'team', children: <Text>Team</Text> },
      ]}
      position={new Animated.Value(1)}
      selectedPage={1}
      tabsId="tabs"
    />
  )

  // The other pages are drawn once the width is known.
  expect(listReach(pages)).toEqual([HEARD])
}

function readsAnUnchangedLineOnce() {
  const changes = (
    <CompareChanges
      after={'Same\nNew'}
      before={'Same\nOld'}
      label="Agreement"
      layout="beside"
    />
  )

  expect(listReach(changes)).toEqual([NOT_HEARD, HEARD, ICON, ICON])
}

describe('what a screen reader reaches', function describeReach() {
  test('camera: no modes while it records', hidesTheModesWhileRecording)
  test('navigation bar: one title at a time', hidesTheTitleThatIsNotInSight)
  test('sort deck: only the card on top', hidesTheCardsBehindTheFirst)
  test('stories: not the one beside it', hidesTheStoryBeside)
  test('video feed: only the clip in sight', hidesTheClipsOutOfSight)
  test('week strip: the week in sight', readsTheWeekInSight)
  test('deep carousel: only the card in front', hidesTheCardsAtTheSides)
  test('swiped tabs: the page of the chosen tab', readsThePageOfTheChosenTab)
  test('compared texts: the same line once', readsAnUnchangedLineOnce)
})
