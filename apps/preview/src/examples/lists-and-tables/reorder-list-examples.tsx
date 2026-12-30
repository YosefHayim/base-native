import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { ReorderList, type ReorderPlace } from 'touchmade/reorder-list'

import copy from '@/copy/reorder-list.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

type Song = (typeof copy.songs)[number]

export function ReorderListExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.layoutNote} title={copy.layoutTitle}>
        <ExampleCase api={copy.handleApi} name={copy.handleName} span="half">
          <ReorderList
            defaultItems={copy.handleItems}
            label={copy.handleLabel}
            style={styles.list}
          />
        </ExampleCase>

        <ExampleCase api={copy.rowApi} name={copy.rowName} span="half">
          <ReorderList
            defaultItems={copy.rowItems}
            label={copy.rowLabel}
            layout="row"
            style={styles.list}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.lengthNote} title={copy.lengthTitle}>
        <ExampleCase api={copy.scrollApi} name={copy.scrollName} span="half">
          <ReorderList
            defaultItems={copy.songs}
            label={copy.scrollLabel}
            maxHeight={264}
            renderItem={drawSong}
            style={styles.list}
          />
        </ExampleCase>

        <ExampleCase api={copy.heightsApi} name={copy.heightsName} span="half">
          <ReorderList
            defaultItems={copy.heightsItems}
            label={copy.heightsLabel}
            style={styles.list}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function drawSong(song: Song, { position }: ReorderPlace<Song>) {
  return (
    <View style={styles.song}>
      <Text style={styles.position}>{position}</Text>
      <Text numberOfLines={1} style={styles.songName}>
        {song.label}
      </Text>
      <Text style={styles.length}>{song.length}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  list: {
    maxWidth: 320,
  },
  song: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  position: {
    minWidth: 16,
    color: design.mutedForeground,
    fontSize: 13,
    fontVariant: ['tabular-nums'],
  },
  songName: {
    flex: 1,
    color: design.foreground,
    fontSize: 15,
    fontWeight: '500',
    letterSpacing: -0.2,
  },
  length: {
    color: design.mutedForeground,
    fontSize: 13,
    fontVariant: ['tabular-nums'],
  },
})
