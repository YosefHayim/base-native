import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import { PaginationNumbered } from 'touchmade/pagination'

import copy from '@/copy/pagination.json'
import { ShowcaseTitle } from '@/docs/component-page/showcase-title'
import { docsColors } from '@/docs/theme/docs-colors'
import { useWidthOfWindow } from '@/docs/window/width-of-window'

interface Order {
  name: string
  date: string
  amount: string
}

const ORDERS_PER_PAGE = 3

export function PaginationShowcase() {
  const [currentPage, setCurrentPage] = useState('1')
  const firstPosition = (Number(currentPage) - 1) * ORDERS_PER_PAGE
  const shownOrders = copy.showcaseOrders.slice(
    firstPosition,
    firstPosition + ORDERS_PER_PAGE,
  )

  const windowWidth = useWidthOfWindow()
  let pagerLook = styles.pager

  // Narrow screens show arrows only, which sit less far in than the words.
  if (windowWidth < 480) {
    pagerLook = styles.pagerNarrow
  }

  return (
    <View style={styles.sheet}>
      <ShowcaseTitle>{copy.showcaseTitle}</ShowcaseTitle>

      <View style={styles.orders}>{shownOrders.map(showOrder)}</View>

      <View style={pagerLook}>
        <PaginationNumbered
          currentLabel={currentPage}
          framed={false}
          nextLabel={copy.next}
          onPageChange={setCurrentPage}
          pageLabels={copy.showcasePages}
          previousLabel={copy.previous}
          showBreak={false}
        />
      </View>
    </View>
  )
}

function showOrder(order: Order) {
  return (
    <View key={order.name} style={styles.order}>
      <View style={styles.words}>
        <Text numberOfLines={1} style={styles.name}>
          {order.name}
        </Text>
        <Text style={styles.date}>{order.date}</Text>
      </View>

      <Text style={styles.name}>{order.amount}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  sheet: {
    width: '100%',
    maxWidth: 460,
    gap: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 24,
    borderCurve: 'continuous',
    backgroundColor: design.background,
    boxShadow: docsColors.sheetShadow,
  },
  pager: {
    marginHorizontal: -13,
  },
  pagerNarrow: {
    marginHorizontal: -15,
  },
  orders: {
    minHeight: 171,
  },
  order: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    height: 57,
    borderBottomWidth: 1,
    borderBottomColor: design.border,
  },
  words: {
    flex: 1,
    gap: 2,
  },
  name: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '500',
  },
  date: {
    color: design.mutedForeground,
    fontSize: 13,
  },
})
