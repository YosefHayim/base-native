import { design } from 'base-native/design'
import { Masonry } from 'base-native/masonry'
import { StyleSheet, Text, View } from 'react-native'

import copy from '@/copy/masonry.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

import { Bunch } from './masonry-showcase'

export function renderBunch(work: (typeof copy.works)[number]) {
  return (
    <View accessibilityLabel={work.title} role="img" style={looks.picture}>
      <Bunch work={work} />
    </View>
  )
}

function renderNote(note: (typeof copy.notes)[number]) {
  return (
    <View style={looks.note}>
      <Text style={looks.words}>{note.words}</Text>
    </View>
  )
}

export function MasonryPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.twoApi} name={copy.twoName} span="third">
          <Masonry
            columns={2}
            defaultWidth={220}
            items={copy.works.slice(0, 4)}
            renderItem={renderBunch}
            style={looks.board}
          />
        </SampleCase>
        <SampleCase api={copy.fitApi} name={copy.fitName} span="third">
          <Masonry
            columns={{ minWidth: 60 }}
            defaultWidth={240}
            gap={6}
            items={copy.works}
            renderItem={renderBunch}
            style={looks.board}
          />
        </SampleCase>
        <SampleCase
          api={copy.measuredApi}
          name={copy.measuredName}
          span="third"
        >
          <Masonry
            columns={2}
            defaultWidth={240}
            items={copy.notes}
            label={copy.measuredLabel}
            renderItem={renderNote}
            style={looks.board}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  board: {
    width: '100%',
    maxWidth: 240,
  },
  picture: {
    flex: 1,
    overflow: 'hidden',
    borderRadius: 10,
  },
  note: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: design.secondary,
  },
  words: {
    color: design.foreground,
    fontSize: 13,
    lineHeight: 18,
  },
})
