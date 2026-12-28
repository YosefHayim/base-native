import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { AdjustedPhoto, ImagePicker } from 'touchmade/image-picker'

import copy from '@/copy/image-picker.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const { forest, valley, shore } = copy

export function ImagePickerPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.statesNote} title={copy.statesTitle}>
        <SampleCase api={copy.emptyApi} name={copy.emptyName} span="half">
          <FirstPhoto />
        </SampleCase>

        <SampleCase api={copy.wholeApi} name={copy.wholeName} span="half">
          <ImagePicker
            entrance="none"
            label={valley?.label}
            source={{ uri: valley?.uri }}
            style={looks.picker}
          />
        </SampleCase>

        <SampleCase api={copy.stripApi} name={copy.stripName} span="full">
          <ImagePicker
            defaultTool="warmth"
            defaultValue={copy.startAmounts}
            entrance="none"
            label={shore?.label}
            ratio={16 / 9}
            source={{ uri: shore?.uri }}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.savedNote} title={copy.savedTitle}>
        <SampleCase api={copy.savedApi} name={copy.savedName} span="full">
          <View style={looks.moods}>
            {copy.moods.map(function showMood(mood) {
              return (
                <View key={mood.name} style={looks.mood}>
                  <AdjustedPhoto
                    label={`${forest?.label}, ${mood.name}`}
                    source={{ uri: forest?.uri }}
                    style={looks.moodPhoto}
                    value={mood.value}
                  />
                  <Text style={looks.moodName}>{mood.name}</Text>
                </View>
              )
            })}
          </View>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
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
        style={looks.picker}
      />
    )
  }

  return (
    <ImagePicker
      entrance="none"
      onChoosePhoto={choosePhoto}
      source={null}
      style={looks.picker}
    />
  )
}

const looks = StyleSheet.create({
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
