import { useEffect, useState } from 'react'
import { FlatList, StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { design } from 'touchmade/design'
import {
  ListFooter,
  type ListFooterStatus,
  useNextPage,
} from 'touchmade/list-footer'

import copy from '@/copy/list-footer.json'
import { docsColors } from '@/docs/docs-colors'

interface Order {
  name: string
  date: string
  amount: string
}

interface OrderRow {
  item: Order
}

const ORDERS_PER_PAGE = 5
const LOADING_MILLISECONDS = 1100

// Short, so a visitor of this small list still sees it load.
const DISTANCE_BEFORE_THE_END = 40

export function ListFooterShowcase() {
  const [runNumber, setRunNumber] = useState(1)

  function handleStartAgain() {
    setRunNumber(runNumber + 1)
  }

  return (
    <View style={looks.sheet}>
      <View style={looks.heading}>
        <View style={looks.words}>
          <Text style={looks.title}>{copy.showcaseTitle}</Text>
          <Text style={looks.line}>{copy.showcaseHint}</Text>
        </View>

        <Button
          entrance="none"
          label={copy.showcaseAgain}
          size="sm"
          variant="ghost"
          onPress={handleStartAgain}
        />
      </View>

      <OrderList key={runNumber} />
    </View>
  )
}

function OrderList() {
  const [shownCount, setShownCount] = useState(ORDERS_PER_PAGE)
  const [status, setStatus] = useState<ListFooterStatus>('idle')
  const [hasFailedOnce, setHasFailedOnce] = useState(false)
  const nextCount = shownCount + ORDERS_PER_PAGE
  const isLastPage = nextCount >= copy.orders.length

  useEffect(
    function answerAfterAWhile() {
      if (status != 'loading') {
        return
      }

      function answer() {
        if (isLastPage && hasFailedOnce == false) {
          setHasFailedOnce(true)
          setStatus('error')
          return
        }

        setShownCount(nextCount)
        setStatus(readStatusAfterPage(isLastPage))
      }

      const answerTimer = setTimeout(answer, LOADING_MILLISECONDS)

      return function stopWaiting() {
        clearTimeout(answerTimer)
      }
    },
    [hasFailedOnce, isLastPage, nextCount, status],
  )

  function loadMore() {
    setStatus('loading')
  }

  const nextPage = useNextPage({
    status,
    onLoadMore: loadMore,
    distance: DISTANCE_BEFORE_THE_END,
  })

  return (
    <FlatList
      {...nextPage}
      data={copy.orders.slice(0, shownCount)}
      keyExtractor={readOrderKey}
      ListFooterComponent={
        <ListFooter
          automatic={true}
          words={{
            endReached: copy.showcaseEnd,
            loadingFailed: copy.showcaseError,
            loadingMore: copy.showcaseLoading,
          }}
          entrance="none"
          status={status}
          style={looks.footer}
          onLoadMore={loadMore}
        />
      }
      renderItem={showOrder}
      style={looks.orders}
    />
  )
}

function readStatusAfterPage(isLastPage: boolean): ListFooterStatus {
  if (isLastPage) {
    return 'end'
  }

  return 'idle'
}

function readOrderKey(order: Order): string {
  return order.name
}

function showOrder({ item: order }: OrderRow) {
  return (
    <View style={looks.order}>
      <View style={looks.words}>
        <Text numberOfLines={1} style={looks.name}>
          {order.name}
        </Text>
        <Text style={looks.line}>{order.date}</Text>
      </View>

      <Text style={looks.name}>{order.amount}</Text>
    </View>
  )
}

const looks = StyleSheet.create({
  sheet: {
    width: '100%',
    maxWidth: 420,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 24,
    borderCurve: 'continuous',
    backgroundColor: design.background,
    boxShadow: docsColors.sheetShadow,
  },
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingStart: 24,
    paddingEnd: 12,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: design.border,
  },
  words: {
    flex: 1,
    gap: 2,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  orders: {
    height: 278,
  },
  footer: {
    paddingHorizontal: 24,
  },
  order: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    height: 61,
    marginHorizontal: 24,
    borderBottomWidth: 1,
    borderBottomColor: design.border,
  },
  name: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '500',
  },
  line: {
    color: design.mutedForeground,
    fontSize: 13,
  },
})
