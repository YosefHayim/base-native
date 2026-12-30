import {
  FlatList,
  type ListRenderItemInfo,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { design } from 'touchmade/design'
import {
  ParallaxHeader,
  ParallaxHeaderPicture,
  useParallax,
} from 'touchmade/parallax-header'

import copy from '@/copy/parallax-header.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

import { MadeiraPicture } from '@/examples/overlays/expanding-card-pictures'
import { BarButton } from './parallax-header-showcase'

export function ParallaxHeaderExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.contentNote} title={copy.contentTitle}>
        <ExampleCase api={copy.wholeApi} name={copy.wholeName} span="half">
          <View style={styles.screen}>
            <ParallaxHeader
              description={copy.sampleLine}
              height={230}
              leading={
                <BarButton
                  icon="chevron-left"
                  label={copy.back}
                  onPress={stay}
                />
              }
              picture={<MadeiraPicture place="peaks" />}
              title={copy.sampleTitle}
            >
              <Paragraphs words={[copy.sampleWords, ...copy.lowWords]} />
            </ParallaxHeader>
          </View>
        </ExampleCase>

        <ExampleCase api={copy.lowApi} name={copy.lowName} span="half">
          <View style={styles.screen}>
            <ParallaxHeader
              height={180}
              picture={<MadeiraPicture place="headland" />}
              title={copy.lowTitle}
            >
              <Paragraphs words={[...copy.lowWords, copy.sampleWords]} />
            </ParallaxHeader>
          </View>
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.listNote} title={copy.listTitle}>
        <ExampleCase api={copy.listApi} name={copy.listName} span="full">
          <LongWalkList />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const WALK_COUNT = 120

function LongWalkList() {
  const parallax = useParallax()
  const walkNumbers = Array.from({ length: WALK_COUNT }, countFromOne)

  return (
    <View style={styles.screen}>
      <ParallaxHeader
        description={copy.listLine}
        height={210}
        parallax={parallax}
        picture={<MadeiraPicture place="waterfall" />}
        title={copy.listHeader}
      >
        <FlatList
          data={walkNumbers}
          keyExtractor={String}
          ListHeaderComponent={ParallaxHeaderPicture}
          onScroll={parallax.onScroll}
          renderItem={showWalkRow}
          scrollEventThrottle={16}
        />
      </ParallaxHeader>
    </View>
  )
}

function countFromOne(_: unknown, position: number): number {
  return position + 1
}

function showWalkRow({ item: walkNumber }: ListRenderItemInfo<number>) {
  return (
    <View style={styles.row}>
      <Text style={styles.words}>{`${copy.listWalk} ${walkNumber}`}</Text>
      <Text style={styles.length}>{`${walkNumber + 2} km`}</Text>
    </View>
  )
}

function stay() {}

interface ParagraphsProps {
  words: readonly string[]
}

function Paragraphs({ words }: ParagraphsProps) {
  return (
    <View style={styles.page}>
      {words.map(function showParagraph(paragraph) {
        return (
          <Text key={paragraph} style={styles.words}>
            {paragraph}
          </Text>
        )
      })}
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    width: '100%',
    height: 340,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: 14,
    borderCurve: 'continuous',
  },
  page: {
    gap: 14,
    padding: 20,
    paddingBottom: 40,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: 20,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: design.border,
  },
  length: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 22,
  },
  words: {
    color: design.foreground,
    fontSize: 15,
    lineHeight: 22,
  },
})
