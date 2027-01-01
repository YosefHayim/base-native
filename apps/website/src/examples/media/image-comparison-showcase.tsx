import { useState } from 'react'
import { Image, StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { ImageComparison } from 'touchmade/image-comparison'
import { Tabs, TabsList, TabsTrigger } from 'touchmade/tabs'

import copy from '@/copy/image-comparison.json'

export function ImageComparisonShowcase() {
  const [editName, setEditName] = useState('Vivid')

  const shownEdit = copy.showcase.edits.find(function isShown(edit) {
    return edit.name == editName
  })

  return (
    <View style={styles.stage}>
      <View style={styles.top}>
        <View style={styles.words}>
          <Text style={styles.title}>{copy.showcase.title}</Text>
          <Text style={styles.line}>{copy.showcase.detail}</Text>
        </View>

        <Tabs entrance="none" onValueChange={setEditName} value={editName}>
          <TabsList>
            {copy.showcase.edits.map(function showEdit(edit) {
              return (
                <TabsTrigger key={edit.name} value={edit.name}>
                  {edit.name}
                </TabsTrigger>
              )
            })}
          </TabsList>
        </Tabs>
      </View>

      <ImageComparison
        after={
          <Image source={{ uri: shownEdit?.address }} style={styles.photo} />
        }
        afterLabel={editName}
        before={
          <Image
            source={{ uri: copy.showcase.original }}
            style={styles.photo}
          />
        }
        beforeLabel={copy.beforeLabel}
        entrance="none"
        label={copy.showcase.label}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  stage: {
    width: '100%',
    maxWidth: 640,
    gap: 16,
  },
  top: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  words: {
    gap: 2,
  },
  title: {
    color: design.foreground,
    fontSize: 17,
    fontWeight: '600',
    letterSpacing: -0.2,
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
  },
  photo: {
    width: '100%',
    aspectRatio: 1.6,
    backgroundColor: design.secondary,
  },
})
