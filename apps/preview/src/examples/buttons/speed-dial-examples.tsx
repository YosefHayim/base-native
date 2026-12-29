import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { SpeedDial, type SpeedDialButton } from 'touchmade/speed-dial'

import copy from '@/copy/speed-dial.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import { installThemeColors } from '@/docs/theme/theme-document'

installThemeColors()

interface DialExampleProps {
  startsOpen: boolean
}

interface DialNoteProps {
  note: string | null
}

function DialNote({ note }: DialNoteProps) {
  const isMissing = note == null

  if (isMissing) {
    return null
  }

  return <Text style={looks.ranNote}>{note}</Text>
}

function DialExample({ startsOpen }: DialExampleProps) {
  const [isOpen, setIsOpen] = useState(startsOpen)
  const [ranNote, setRanNote] = useState<string | null>(null)

  function handleOpenChange(nextOpen: boolean) {
    setIsOpen(nextOpen)
  }

  function handleSearchPress() {
    setRanNote(copy.searchRan)
  }

  function handleAddPress() {
    setRanNote(copy.addRan)
  }

  function handleMorePress() {
    setRanNote(copy.moreRan)
  }

  const buttons: readonly SpeedDialButton[] = [
    {
      id: 'search',
      icon: 'search',
      label: copy.search,
      onPress: handleSearchPress,
    },
    {
      id: 'add',
      icon: 'plus',
      label: copy.add,
      onPress: handleAddPress,
    },
    {
      id: 'more',
      icon: 'ellipsis',
      label: copy.more,
      onPress: handleMorePress,
    },
  ]

  return (
    <View style={looks.sample}>
      <SpeedDial
        buttons={buttons}
        entrance="none"
        onOpenChange={handleOpenChange}
        open={isOpen}
        openLabel={copy.openLabel}
        closeLabel={copy.shutLabel}
      />

      <DialNote note={ranNote} />
    </View>
  )
}

export function SpeedDialExamples() {
  useEffect(installThemeColors, [])

  return (
    <ExampleBoard>
      <ExampleGroup note={copy.dialNote} title={copy.dialTitle}>
        <ExampleCase api={copy.shutApi} name={copy.shutName} span="half">
          <DialExample startsOpen={false} />
        </ExampleCase>

        <ExampleCase api={copy.openApi} name={copy.openName} span="half">
          <DialExample startsOpen={true} />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const looks = StyleSheet.create({
  sample: {
    width: '100%',
    gap: design.captionGap,
  },
  ranNote: {
    color: design.foreground,
    fontSize: design.labelSize,
  },
})
