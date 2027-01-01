import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import {
  type Gradient,
  GradientFill,
  GradientPicker,
} from 'touchmade/gradient-picker'

import copy from '@/copy/gradient-picker.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

interface MusicCover {
  title: string
  gradient: Gradient
}

const water: Gradient = { shape: 'straight', ...copy.water }
const lamp: Gradient = { shape: 'round', ...copy.lamp }

const musicCovers: MusicCover[] = [
  {
    title: copy.coverEvening,
    gradient: { shape: 'straight', ...copy.evening },
  },
  { title: copy.coverWater, gradient: water },
  { title: copy.coverLamp, gradient: lamp },
]

export function GradientPickerExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.waysNote} title={copy.waysTitle}>
        <ExampleCase
          api={copy.straightApi}
          name={copy.straightName}
          span="half"
        >
          <GradientPicker
            colors={copy.colors}
            defaultValue={water}
            entrance="none"
            style={styles.picker}
          />
        </ExampleCase>

        <ExampleCase api={copy.roundApi} name={copy.roundName} span="half">
          <GradientPicker
            colors={copy.colors}
            defaultValue={lamp}
            entrance="none"
            style={styles.picker}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.usedNote} title={copy.usedTitle}>
        <ExampleCase api={copy.usedApi} name={copy.usedName} span="full">
          <View style={styles.covers}>
            {musicCovers.map(function showCover({ title, gradient }) {
              return (
                <View key={title} style={styles.coverPlace}>
                  <GradientFill style={styles.cover} value={gradient} />
                  <Text style={styles.coverTitle}>{title}</Text>
                </View>
              )
            })}
          </View>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  picker: {
    maxWidth: 340,
  },
  covers: {
    flexDirection: 'row',
    width: '100%',
    maxWidth: 520,
    gap: 14,
  },
  coverPlace: {
    flex: 1,
    minWidth: 0,
    gap: 8,
  },
  cover: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 14,
  },
  coverTitle: {
    color: design.foreground,
    fontSize: 13,
    fontWeight: '500',
  },
})
