import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Button } from 'touchmade/button'
import { StoryRings, StoryViewer } from 'touchmade/story-viewer'

import copy from '@/copy/story-viewer.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

import { studioStories } from './story-viewer-stories'

export function StoryViewerExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.whereNote} title={copy.whereTitle}>
        <ExampleCase api={copy.frameApi} name={copy.frameName} span="half">
          <FrameStories />
        </ExampleCase>

        <ExampleCase api={copy.screenApi} name={copy.screenName} span="half">
          <ScreenStories />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.ringsNote} title={copy.ringsTitle}>
        <ExampleCase
          api={copy.ringsMixedApi}
          name={copy.ringsMixedName}
          span="half"
        >
          <PressedRings size="md" />
        </ExampleCase>

        <ExampleCase
          api={copy.ringsSmallApi}
          name={copy.ringsSmallName}
          span="half"
        >
          <PressedRings size="sm" />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function FrameStories() {
  const [isOpen, setIsOpen] = useState(true)

  function openStories() {
    setIsOpen(true)
  }

  return (
    <View style={styles.frame}>
      {isOpen == false && (
        <Button
          entrance="none"
          label={copy.screenOpen}
          onPress={openStories}
          variant="outline"
        />
      )}
      <StoryViewer
        defaultValue="paulo"
        onOpenChange={setIsOpen}
        open={isOpen}
        stage="frame"
        stories={studioStories}
        style={styles.viewer}
      />
    </View>
  )
}

function ScreenStories() {
  const [isOpen, setIsOpen] = useState(false)

  function openStories() {
    setIsOpen(true)
  }

  return (
    <>
      <Button
        entrance="none"
        label={copy.screenOpen}
        onPress={openStories}
        variant="outline"
      />
      <StoryViewer
        defaultValue="marta"
        onOpenChange={setIsOpen}
        open={isOpen}
        stories={studioStories}
      />
    </>
  )
}

interface PressedRingsProps {
  size: 'sm' | 'md'
}

function PressedRings({ size }: PressedRingsProps) {
  const [storyId, setStoryId] = useState('ines')
  const [isOpen, setIsOpen] = useState(false)

  function openStory(pressedId: string) {
    setStoryId(pressedId)
    setIsOpen(true)
  }

  return (
    <>
      <StoryRings
        onPress={openStory}
        seen={HALF_SEEN}
        size={size}
        stories={studioStories}
        style={styles.rings}
      />
      <StoryViewer
        onOpenChange={setIsOpen}
        onValueChange={setStoryId}
        open={isOpen}
        seen={HALF_SEEN}
        stories={studioStories}
        value={storyId}
      />
    </>
  )
}

const HALF_SEEN = ['glazes', 'kiln', 'table']

const styles = StyleSheet.create({
  frame: {
    width: 260,
    aspectRatio: 9 / 16,
    justifyContent: 'center',
  },
  viewer: {
    position: 'absolute',
    top: 0,
    start: 0,
  },
  rings: {
    width: 'auto',
  },
})
