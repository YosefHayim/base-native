import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { Icon } from 'touchmade/icon'
import { LivePill } from 'touchmade/live-pill'

import copy from '@/copy/live-pill.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function LivePillExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.sizesNote} title={copy.sizesTitle}>
        <ExampleCase api={copy.restingApi} name={copy.restingName} span="half">
          <LivePill
            leading={<Icon color={design.viewerInk} name="check" width={18} />}
            title={copy.restingTitle}
          />
        </ExampleCase>

        <ExampleCase api={copy.compactApi} name={copy.compactName} span="half">
          <LivePill
            description={copy.compactDescription}
            layout="compact"
            leading={
              <Icon color={design.viewerInk} name="arrow-up" width={18} />
            }
            progress={0.38}
            title={copy.compactTitle}
          />
        </ExampleCase>

        <ExampleCase api={copy.openApi} name={copy.openName} span="half">
          <DeepWorkPill />
        </ExampleCase>

        <ExampleCase
          api={copy.trailingApi}
          name={copy.trailingName}
          span="half"
        >
          <LivePill
            description={copy.trailingDescription}
            layout="compact"
            leading={<View style={styles.recordingDot} />}
            title={copy.trailingTitle}
            trailing={<SoundBars />}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function DeepWorkPill() {
  const [isOpen, setIsOpen] = useState(true)

  function closePill() {
    setIsOpen(false)
  }

  return (
    <LivePill
      description={copy.openDescription}
      onOpenChange={setIsOpen}
      open={isOpen}
      progress={0.6}
      title={copy.openTitle}
    >
      <View style={styles.details}>
        <Text style={styles.line}>{copy.openLine}</Text>

        <View style={styles.actions}>
          <Button
            entrance="none"
            label={copy.openLonger}
            onPress={closePill}
            size="sm"
            style={styles.action}
            variant="secondary"
          />
          <Button
            entrance="none"
            label={copy.openEnd}
            onPress={closePill}
            size="sm"
            style={styles.action}
            variant="secondary"
          />
        </View>
      </View>
    </LivePill>
  )
}

function SoundBars() {
  return (
    <View style={styles.sound}>
      {SOUND_HEIGHTS.map(function drawBar(height) {
        return <View key={height} style={[styles.soundBar, { height }]} />
      })}
    </View>
  )
}

const SOUND_HEIGHTS = [6, 13, 9, 18, 11, 5]

const styles = StyleSheet.create({
  recordingDot: {
    width: 10,
    height: 10,
    marginHorizontal: 4,
    borderRadius: 5,
    backgroundColor: design.destructive,
  },
  sound: {
    height: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  soundBar: {
    width: 2.5,
    borderRadius: 2,
    backgroundColor: design.viewerInk,
  },
  details: {
    gap: 16,
  },
  line: {
    color: design.viewerInk,
    fontSize: 14,
    lineHeight: 20,
    opacity: 0.8,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  action: {
    flex: 1,
    outlineColor: design.viewerInk,
  },
})
