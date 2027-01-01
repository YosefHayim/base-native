import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { AdjustedPhoto, ImagePicker } from 'touchmade/image-picker'

import copy from '@/copy/image-picker.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const { forest, valley, shore } = copy

export function ImagePickerExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.statesNote} title={copy.statesTitle}>
        <ExampleCase api={copy.emptyApi} name={copy.emptyName} span="half">
          <FirstPhoto />
        </ExampleCase>

        <ExampleCase api={copy.wholeApi} name={copy.wholeName} span="half">
          <ImagePicker
            entrance="none"
            label={valley?.label}
            source={{ uri: valley?.uri }}
            style={styles.picker}
          />
        </ExampleCase>

        <ExampleCase api={copy.stripApi} name={copy.stripName} span="full">
          <ImagePicker
            defaultTool="warmth"
            defaultValue={copy.startAmounts}
            entrance="none"
            label={shore?.label}
            ratio={16 / 9}
            source={{ uri: shore?.uri }}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.savedNote} title={copy.savedTitle}>
        <ExampleCase api={copy.savedApi} name={copy.savedName} span="full">
          <View style={styles.moods}>
            {copy.moods.map(function showMood(mood) {
              return (
                <View key={mood.name} style={styles.mood}>
                  <AdjustedPhoto
                    label={`${forest?.label}, ${mood.name}`}
                    source={{ uri: forest?.uri }}
                    style={styles.moodPhoto}
                    value={mood.value}
                  />
                  <Text style={styles.moodName}>{mood.name}</Text>
                </View>
              )
            })}
          </View>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function FirstPhoto() {
  const [hasPhoto, setHasPhoto] = useState(false)

  function choosePhoto() {
    setHasPhoto(true)
  }

  if (hasPhoto) {
    return (
      <ImagePicker
        defaultTool="contrast"
        entrance="none"
        label={forest?.label}
        source={{ uri: forest?.uri }}
        style={styles.picker}
      />
    )
  }

  return (
    <ImagePicker
      entrance="none"
      onChoosePhoto={choosePhoto}
      source={null}
      style={styles.picker}
    />
  )
}

const styles = StyleSheet.create({
  picker: {
    maxWidth: 360,
  },
  moods: {
    flexDirection: 'row',
    width: '100%',
    maxWidth: 560,
    gap: 12,
  },
  mood: {
    flex: 1,
    gap: 8,
  },
  moodPhoto: {
    width: '100%',
    aspectRatio: 3 / 4,
    borderRadius: design.radiusLarge,
  },
  moodName: {
    color: design.mutedForeground,
    fontSize: 13,
    textAlign: 'center',
  },
})
