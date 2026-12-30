import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import { ListFooter } from 'touchmade/list-footer'
import {
  type ListRow,
  type ListSection,
  SectionList,
} from 'touchmade/section-list'

import copy from '@/copy/section-list.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const ARCHIVE_YEARS = [2027, 2026, 2025, 2024, 2023, 2022, 2021, 2020]
const ORDERS_A_MONTH = 105
const ANSWER_MILLISECONDS = 1400

export function SectionListExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.examplesNote} title={copy.examplesTitle}>
        <ExampleCase api={copy.archiveApi} name={copy.archiveName} span="half">
          <SectionList
            entrance="none"
            rowHeight={44}
            sections={archiveMonths}
            style={styles.list}
          />
        </ExampleCase>

        <ExampleCase api={copy.refreshApi} name={copy.refreshName} span="half">
          <TrainList />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function TrainList() {
  const [isRefreshing, setIsRefreshing] = useState(false)

  useEffect(
    function answerAfterAWhile() {
      if (isRefreshing == false) {
        return
      }

      const answerTimer = setTimeout(function showNewTrains() {
        setIsRefreshing(false)
      }, ANSWER_MILLISECONDS)

      return function stopWaiting() {
        clearTimeout(answerTimer)
      }
    },
    [isRefreshing],
  )

  function refresh() {
    setIsRefreshing(true)
  }

  return (
    <SectionList
      entrance="none"
      footer={
        <ListFooter
          words={{ endReached: copy.trainsEnd }}
          entrance="none"
          status="end"
          onLoadMore={refresh}
        />
      }
      header={
        <View style={styles.header}>
          <Text style={styles.words}>{copy.refreshWords}</Text>
          <Button
            entrance="none"
            label={copy.refreshButton}
            size="sm"
            variant="outline"
            onPress={refresh}
          />
        </View>
      }
      refreshing={isRefreshing}
      words={{ refreshing: copy.refreshing }}
      sections={copy.trainSections}
      style={styles.list}
      onRefresh={refresh}
    />
  )
}

function describeArchiveYear(year: number): readonly ListSection[] {
  const newestFirst = copy.months.toReversed()

  return newestFirst.map(function describeMonth(month) {
    return {
      id: `${year}-${month}`,
      title: `${month} ${year}`,
      rows: listOrders(year, month),
    }
  })
}

function listOrders(year: number, month: string): readonly ListRow[] {
  const monthNumber = copy.months.indexOf(month) + 1

  return Array.from({ length: ORDERS_A_MONTH }, function describe(_, place) {
    const orderNumber = `${year % 100}${monthNumber * 1000 + place + 1}`

    return { id: orderNumber, title: `${copy.archiveOrder} ${orderNumber}` }
  })
}

const archiveMonths = ARCHIVE_YEARS.flatMap(describeArchiveYear)

const styles = StyleSheet.create({
  list: {
    width: '100%',
    height: 320,
    borderWidth: 1,
    borderColor: design.border,
    borderRadius: design.radiusLarge,
  },
  header: {
    alignItems: 'flex-start',
    gap: 12,
    padding: 16,
  },
  words: {
    color: design.mutedForeground,
    fontSize: 13,
    lineHeight: 18,
  },
})
