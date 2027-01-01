import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { Masonry } from 'touchmade/masonry'

import copy from '@/copy/masonry.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

import { Bunch } from './masonry-showcase'

export function renderBunch(work: (typeof copy.works)[number]) {
  return (
    <View accessibilityLabel={work.title} role="img" style={styles.picture}>
      <Bunch work={work} />
    </View>
  )
}

function renderNote(note: (typeof copy.notes)[number]) {
  return (
    <View style={styles.note}>
      <Text style={styles.words}>{note.words}</Text>
    </View>
  )
}

export function MasonryExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <ExampleCase api={copy.twoApi} name={copy.twoName} span="third">
          <Masonry
            columns={2}
            defaultWidth={220}
            items={copy.works.slice(0, 4)}
            renderItem={renderBunch}
            style={styles.board}
          />
        </ExampleCase>
        <ExampleCase api={copy.fitApi} name={copy.fitName} span="third">
          <Masonry
            columns={{ minWidth: 60 }}
            defaultWidth={240}
            gap={6}
            items={copy.works}
            renderItem={renderBunch}
            style={styles.board}
          />
        </ExampleCase>
        <ExampleCase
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
            style={styles.board}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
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
