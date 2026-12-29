import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { FileIcon } from 'touchmade/file-icon'

import copy from '@/copy/file-icon.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

interface StoredFile {
  kind: string
  title: string
  size: string
}

interface FileRowProps {
  file: StoredFile
  isChosen: boolean
  onChoose: (title: string) => void
}

export function FileIconShowcase() {
  const [chosenTitle, setChosenTitle] = useState('')

  function handleChoose(title: string) {
    if (title == chosenTitle) {
      setChosenTitle('')
      return
    }

    setChosenTitle(title)
  }

  return (
    <ShowcaseSheet>
      <View style={looks.list}>
        {copy.showcaseFiles.map(function showFile(file) {
          return (
            <FileRow
              file={file}
              isChosen={file.title == chosenTitle}
              key={file.title}
              onChoose={handleChoose}
            />
          )
        })}
      </View>
    </ShowcaseSheet>
  )
}

function FileRow({ file, isChosen, onChoose }: FileRowProps) {
  function handlePress() {
    onChoose(file.title)
  }

  function pickRowLook() {
    if (isChosen) {
      return [looks.row, looks.chosen]
    }

    return looks.row
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: isChosen }}
      style={pickRowLook()}
      onPress={handlePress}
    >
      <FileIcon entrance="none" kind={file.kind} />
      <View style={looks.words}>
        <Text numberOfLines={1} style={looks.name}>
          {file.title}
        </Text>
        <Text style={looks.size}>{file.size}</Text>
      </View>
    </Pressable>
  )
}

const looks = StyleSheet.create({
  list: {
    gap: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 8,
    borderRadius: 12,
  },
  chosen: {
    backgroundColor: design.secondary,
  },
  words: {
    flex: 1,
    gap: 2,
  },
  name: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '500',
  },
  size: {
    color: design.mutedForeground,
    fontSize: 13,
  },
})
