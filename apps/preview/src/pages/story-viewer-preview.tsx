import { Button } from 'base-native/button'
import { StoryRings, StoryViewer } from 'base-native/story-viewer'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/story-viewer.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

import { studioStories } from './story-viewer-stories'

export function StoryViewerPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.whereNote} title={copy.whereTitle}>
        <SampleCase api={copy.frameApi} name={copy.frameName} span="half">
          <FrameStories />
        </SampleCase>

        <SampleCase api={copy.screenApi} name={copy.screenName} span="half">
          <ScreenStories />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.ringsNote} title={copy.ringsTitle}>
        <SampleCase
          api={copy.ringsMixedApi}
          name={copy.ringsMixedName}
          span="half"
        >
          <PressedRings size="md" />
        </SampleCase>

        <SampleCase
          api={copy.ringsSmallApi}
          name={copy.ringsSmallName}
          span="half"
        >
          <PressedRings size="sm" />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

function FrameStories() {
  const [isOpen, setIsOpen] = useState(true)

  function openStories() {
    setIsOpen(true)
  }

  return (
    <View style={looks.frame}>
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
        style={looks.viewer}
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
        style={looks.rings}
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

const looks = StyleSheet.create({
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
