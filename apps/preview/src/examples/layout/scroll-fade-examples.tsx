import { FlatList, StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import { ScrollFade, useScrollFade } from 'touchmade/scroll-fade'
import { Text } from 'touchmade/text'

import copy from '@/copy/scroll-fade.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import {
  EveningPicture,
  eveningColors,
  eveningInk,
} from '@/examples/layout/scroll-fade-evening'

export function ScrollFadeExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.photoNote} title={copy.photoTitle}>
        <ExampleCase api={copy.photoApi} name={copy.photoName} span="full">
          <VoicesOverPhoto />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.directionsNote} title={copy.directionsTitle}>
        <ExampleCase
          api={copy.sidewaysApi}
          name={copy.sidewaysName}
          span="half"
        >
          <Stops />
        </ExampleCase>

        <ExampleCase api={copy.downApi} name={copy.downName} span="half">
          <Rules />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.ownNote} title={copy.ownTitle}>
        <ExampleCase api={copy.ownApi} name={copy.ownName} span="full">
          <Parcels />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function VoicesOverPhoto() {
  return (
    <View style={styles.photo}>
      <EveningPicture />
      <ScrollFade
        contentStyle={styles.voices}
        entrance="none"
        fadeColor={eveningColors}
        fadeSize={72}
        label={copy.photoLabel}
        style={styles.voicesWindow}
      >
        {copy.voices.map(function showVoice({ name, words }) {
          return (
            <View key={words} style={styles.voice}>
              <Text style={styles.voiceName}>{name}</Text>
              <Text style={styles.voiceWords}>{words}</Text>
            </View>
          )
        })}
      </ScrollFade>
    </View>
  )
}

function Stops() {
  return (
    <ScrollFade
      contentStyle={styles.stops}
      entrance="none"
      label={copy.sidewaysLabel}
      orientation="horizontal"
    >
      {copy.stops.map(function showStop(stop, place) {
        return (
          <View key={stop} style={styles.stop}>
            <View style={styles.stopLine}>
              <View style={[styles.track, place == 0 && styles.noTrack]} />
              <View style={styles.stopDot} />
              <View
                style={[
                  styles.track,
                  place == copy.stops.length - 1 && styles.noTrack,
                ]}
              />
            </View>
            <Text style={styles.stopName}>{stop}</Text>
          </View>
        )
      })}
    </ScrollFade>
  )
}

function Rules() {
  return (
    <ScrollFade
      contentStyle={styles.rules}
      edges="end"
      entrance="none"
      fadeSize={64}
      label={copy.downLabel}
      style={styles.rulesWindow}
    >
      {copy.rules.map(function showRule(rule) {
        return (
          <Text key={rule} style={styles.rule}>
            {rule}
          </Text>
        )
      })}
    </ScrollFade>
  )
}

const parcelNumbers = Array.from(
  { length: 200 },
  function numberParcel(_empty, place) {
    return 4100 + place
  },
)

function Parcels() {
  const track = useScrollFade()

  return (
    <ScrollFade entrance="none" style={styles.parcels} track={track}>
      <FlatList
        {...track.listProps}
        data={parcelNumbers}
        initialNumToRender={8}
        keyExtractor={String}
        renderItem={showParcel}
        showsVerticalScrollIndicator={false}
      />
    </ScrollFade>
  )
}

function showParcel({ item: parcelNumber }: { item: number }) {
  return (
    <View style={styles.parcel}>
      <Text style={styles.parcelWords}>{copy.ownRow}</Text>
      <Text style={styles.parcelNumber}>{parcelNumber}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  photo: {
    width: '100%',
    maxWidth: 420,
    height: 320,
    overflow: 'hidden',
    justifyContent: 'flex-end',
    borderRadius: 20,
    borderCurve: 'continuous',
  },
  voicesWindow: {
    height: 260,
  },
  voices: {
    gap: 18,
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  voice: {
    gap: 1,
  },
  voiceName: {
    color: eveningInk,
    fontSize: 13,
    fontWeight: '600',
    opacity: 0.82,
  },
  voiceWords: {
    color: eveningInk,
    fontSize: 17,
    fontWeight: '500',
    lineHeight: 23,
  },
  stops: {
    paddingVertical: 8,
  },
  stop: {
    minWidth: 104,
    alignItems: 'center',
    gap: 10,
  },
  stopLine: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
  },
  track: {
    flex: 1,
    height: 2,
    backgroundColor: design.border,
  },
  noTrack: {
    opacity: 0,
  },
  stopDot: {
    width: 12,
    height: 12,
    borderWidth: 2.5,
    borderColor: design.primaryInk,
    borderRadius: 6,
    backgroundColor: design.background,
  },
  stopName: {
    color: design.foreground,
    fontSize: 14,
    fontWeight: '500',
    paddingHorizontal: 12,
  },
  rulesWindow: {
    height: 176,
  },
  rules: {
    gap: 12,
  },
  rule: {
    color: design.foreground,
    fontSize: 15,
    lineHeight: 22,
  },
  parcels: {
    height: 220,
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
  },
  parcel: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  parcelWords: {
    color: design.foreground,
    fontSize: 15,
  },
  parcelNumber: {
    color: design.mutedForeground,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
  },
})
