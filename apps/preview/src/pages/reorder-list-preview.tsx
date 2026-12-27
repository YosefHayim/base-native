import { design } from 'base-native/design'
import { ReorderList, type ReorderPlace } from 'base-native/reorder-list'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/reorder-list.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

type Song = (typeof copy.songs)[number]

export function ReorderListPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.layoutNote} title={copy.layoutTitle}>
        <SampleCase api={copy.handleApi} name={copy.handleName} span="half">
          <ReorderList
            defaultItems={copy.handleItems}
            label={copy.handleLabel}
            style={looks.list}
          />
        </SampleCase>

        <SampleCase api={copy.rowApi} name={copy.rowName} span="half">
          <ReorderList
            defaultItems={copy.rowItems}
            label={copy.rowLabel}
            layout="row"
            style={looks.list}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.lengthNote} title={copy.lengthTitle}>
        <SampleCase api={copy.scrollApi} name={copy.scrollName} span="half">
          <ReorderList
            defaultItems={copy.songs}
            label={copy.scrollLabel}
            maxHeight={264}
            renderItem={drawSong}
            style={looks.list}
          />
        </SampleCase>

        <SampleCase api={copy.heightsApi} name={copy.heightsName} span="half">
          <ReorderList
            defaultItems={copy.heightsItems}
            label={copy.heightsLabel}
            style={looks.list}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

function drawSong(song: Song, { position }: ReorderPlace<Song>) {
  return (
    <View style={looks.song}>
      <Text style={looks.position}>{position}</Text>
      <Text numberOfLines={1} style={looks.songName}>
        {song.label}
      </Text>
      <Text style={looks.length}>{song.length}</Text>
    </View>
  )
}

const looks = StyleSheet.create({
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
