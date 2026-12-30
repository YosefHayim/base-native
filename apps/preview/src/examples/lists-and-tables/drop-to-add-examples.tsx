import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { DirectionProvider } from 'touchmade/direction'
import {
  DropToAdd,
  type DropToAddItem,
  type NewItemPlace,
} from 'touchmade/drop-to-add'

import copy from '@/copy/drop-to-add.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

interface Song extends DropToAddItem {
  length: string
}

const songs: readonly Song[] = copy.songs
const longItems: readonly DropToAddItem[] = copy.longItems
const plainItems: readonly DropToAddItem[] = copy.plainItems
const hebrewItems: readonly DropToAddItem[] = copy.rtlItems

export function DropToAddExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.listNote} title={copy.listTitle}>
        <ExampleCase api={copy.plainApi} name={copy.plainName} span="half">
          <DropToAdd
            createItem={createRow}
            defaultItems={plainItems}
            label={copy.plainLabel}
            style={styles.list}
          />
        </ExampleCase>

        <ExampleCase api={copy.emptyApi} name={copy.emptyName} span="half">
          <DropToAdd
            createItem={createRow}
            emptyLabel={copy.emptyLabel}
            label={copy.emptyListLabel}
            style={styles.list}
          />
        </ExampleCase>

        <ExampleCase api={copy.ownApi} name={copy.ownName} span="half">
          <DropToAdd
            createItem={createSong}
            defaultItems={songs}
            label={copy.ownLabel}
            renderItem={drawSong}
            style={styles.list}
          />
        </ExampleCase>

        <ExampleCase api={copy.longApi} name={copy.longName} span="half">
          <DropToAdd
            createItem={createRow}
            defaultItems={longItems}
            label={copy.longLabel}
            style={styles.list}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.stateNote} title={copy.stateTitle}>
        <ExampleCase
          api={copy.disabledApi}
          name={copy.disabledName}
          span="half"
        >
          <DropToAdd
            createItem={createRow}
            defaultItems={copy.disabledItems}
            disabled
            label={copy.disabledLabel}
            style={styles.list}
          />
        </ExampleCase>

        <ExampleCase api={copy.rtlApi} name={copy.rtlName} span="half">
          <View style={styles.list}>
            <DirectionProvider direction="rtl" entrance="none">
              <DropToAdd
                addLabel={copy.rtlNew}
                createItem={createHebrewRow}
                defaultItems={hebrewItems}
                hint={copy.rtlHint}
                label={copy.rtlLabel}
              />
            </DirectionProvider>
          </View>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function createRow({ items }: NewItemPlace<DropToAddItem>): DropToAddItem {
  return { id: `new-${items.length}`, label: copy.newRow }
}

function createHebrewRow({
  items,
}: NewItemPlace<DropToAddItem>): DropToAddItem {
  return { id: `new-${items.length}`, label: copy.rtlNew }
}

function createSong({ items }: NewItemPlace<Song>): Song {
  return {
    id: `new-${items.length}`,
    label: copy.newSong,
    length: copy.newSongLength,
  }
}

function drawSong(song: Song) {
  return (
    <View style={styles.song}>
      <Text numberOfLines={1} style={styles.songName}>
        {song.label}
      </Text>
      <Text style={styles.length}>{song.length}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  list: {
    width: '100%',
    maxWidth: 320,
    alignSelf: 'center',
  },
  song: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  songName: {
    flex: 1,
    color: design.foreground,
    fontSize: 15,
    fontWeight: '500',
  },
  length: {
    color: design.mutedForeground,
    fontSize: 13,
    fontVariant: ['tabular-nums'],
  },
})
