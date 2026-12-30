import {
  FlatList,
  type ListRenderItemInfo,
  StyleSheet,
  Text,
  View,
} from 'react-native'
import { design } from 'touchmade/design'
import {
  PageHeader,
  PageHeaderTop,
  usePageHeaderScroll,
} from 'touchmade/page-header'

import copy from '@/copy/page-header.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

import { MadeiraPicture } from '@/examples/overlays/expanding-card-pictures'

export function PageHeaderExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.scrollingNote} title={copy.scrollingTitle}>
        <ExampleCase api={copy.plainApi} name={copy.plainName} span="half">
          <View style={styles.screen}>
            <PageHeader
              crumbs={copy.expensesCrumbs}
              description={copy.expensesLine}
              entrance="none"
              primaryLabel={copy.addExpense}
              title={copy.expensesTitle}
            >
              <View style={styles.page}>
                {copy.expenses.map(function showExpense(expense) {
                  return <ListRow key={expense.label} {...expense} />
                })}
              </View>
            </PageHeader>
          </View>
        </ExampleCase>

        <ExampleCase api={copy.listApi} name={copy.listName} span="half">
          <PhotoPage />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.stillNote} title={copy.stillTitle}>
        <ExampleCase api={copy.stillApi} name={copy.stillName} span="full">
          <PageHeader
            crumbs={copy.headlandCrumbs}
            description={copy.headlandLine}
            entrance="none"
            picture={
              <View
                accessibilityLabel={copy.headlandLabel}
                accessibilityRole="image"
                style={styles.picture}
              >
                <MadeiraPicture place="headland" />
              </View>
            }
            primaryLabel={copy.join}
            secondaryLabel={copy.share}
            title={copy.headlandTitle}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const PHOTO_COUNT = 240

function PhotoPage() {
  const scroll = usePageHeaderScroll()
  const photoNumbers = Array.from({ length: PHOTO_COUNT }, countFromOne)

  return (
    <View style={styles.screen}>
      <PageHeader
        description={copy.listLine}
        entrance="none"
        picture={
          <View
            accessibilityLabel={copy.photosPictureLabel}
            accessibilityRole="image"
            style={styles.picture}
          >
            <MadeiraPicture place="peaks" />
          </View>
        }
        scroll={scroll}
        title={copy.listTitle}
      >
        <FlatList
          data={photoNumbers}
          keyExtractor={String}
          ListHeaderComponent={PageHeaderTop}
          onScroll={scroll.onScroll}
          renderItem={showPhotoRow}
          scrollEventThrottle={16}
        />
      </PageHeader>
    </View>
  )
}

function countFromOne(_: unknown, position: number): number {
  return position + 1
}

const PHOTOS_A_DAY = 27
const FIRST_DAY = 14

function showPhotoRow({ item: photoNumber }: ListRenderItemInfo<number>) {
  const day = FIRST_DAY + Math.floor(photoNumber / PHOTOS_A_DAY)

  return (
    <View style={styles.photoRow}>
      <ListRow
        detail={`${day} July`}
        label={`${copy.listRow} ${photoNumber}`}
      />
    </View>
  )
}

interface ListRowProps {
  label: string
  detail: string
}

function ListRow({ label, detail }: ListRowProps) {
  return (
    <View style={styles.row}>
      <Text style={styles.words}>{label}</Text>
      <Text style={styles.detail}>{detail}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: {
    width: '100%',
    maxWidth: 360,
    height: 400,
    alignSelf: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: 14,
    borderCurve: 'continuous',
  },
  picture: {
    flex: 1,
  },
  page: {
    paddingHorizontal: 20,
    paddingBottom: 32,
  },
  photoRow: {
    paddingHorizontal: 20,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 13,
    borderTopWidth: 1,
    borderTopColor: design.border,
  },
  words: {
    flexShrink: 1,
    color: design.foreground,
    fontSize: 15,
  },
  detail: {
    color: design.mutedForeground,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
  },
})
