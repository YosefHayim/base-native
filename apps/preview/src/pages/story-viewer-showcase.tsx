import { Button } from 'base-native/button'
import { design } from 'base-native/design'
import { StoryRings, StoryViewer } from 'base-native/story-viewer'
import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/story-viewer.json'
import { ShowcaseSheet } from '@/docs/showcase-sheet'

import { TableScene } from './story-viewer-scenes'
import { studioStories } from './story-viewer-stories'

export function StoryViewerShowcase() {
  const [storyId, setStoryId] = useState('ines')
  const [isOpen, setIsOpen] = useState(false)
  const [seen, setSeen] = useState<readonly string[]>(['wheel', 'shelf'])

  const isEverythingSeen = seen.length == SLIDE_COUNT

  function openStory(pressedId: string) {
    setStoryId(pressedId)
    setIsOpen(true)
  }

  function rememberSeen(slideId: string) {
    if (seen.includes(slideId) == false) {
      setSeen([...seen, slideId])
    }
  }

  function watchFromTheStart() {
    openStory('ines')
  }

  function forgetSeen() {
    setSeen([])
  }

  function pickWatchLabel() {
    if (isEverythingSeen) {
      return copy.showcaseAgain
    }

    return copy.showcaseWatch
  }

  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Text style={looks.title}>{copy.showcaseTitle}</Text>
        <Text style={looks.line}>{copy.showcasePlace}</Text>
      </View>

      <StoryRings onPress={openStory} seen={seen} stories={studioStories} />

      <View style={looks.event}>
        <View style={looks.picture}>
          <TableScene />
        </View>
        <View style={looks.eventWords}>
          <Text style={looks.eventTitle}>{copy.showcaseEvent}</Text>
          <Text style={looks.line}>{copy.showcaseTime}</Text>
        </View>
      </View>

      <View style={looks.actions}>
        <Button
          entrance="none"
          label={pickWatchLabel()}
          onPress={watchFromTheStart}
        />
        <Button
          disabled={seen.length == 0}
          entrance="none"
          label={copy.showcaseReset}
          onPress={forgetSeen}
          variant="ghost"
        />
      </View>

      <StoryViewer
        onOpenChange={setIsOpen}
        onSeen={rememberSeen}
        onValueChange={setStoryId}
        open={isOpen}
        seen={seen}
        stories={studioStories}
        value={storyId}
      />
    </ShowcaseSheet>
  )
}

const SLIDE_COUNT = 6

const looks = StyleSheet.create({
  heading: {
    gap: 2,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 19,
  },
  event: {
    gap: 12,
  },
  picture: {
    height: 240,
    overflow: 'hidden',
    borderRadius: 16,
    borderCurve: 'continuous',
  },
  eventWords: {
    gap: 2,
  },
  eventTitle: {
    color: design.foreground,
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  actions: {
    gap: 4,
  },
})
