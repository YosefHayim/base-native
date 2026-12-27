import { design } from 'base-native/design'
import { PaginationNumbered } from 'base-native/pagination'
import { useState } from 'react'
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native'

import copy from '@/copy/pagination.json'
import { docsColors } from '@/docs/docs-colors'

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

  const viewport = useWindowDimensions()
  let pagerLook = looks.pager
  let previousLabel = copy.previous
  let nextLabel = copy.next

  // Narrow screens show arrows only, which sit less far in than the words.
  if (viewport.width < 480) {
    pagerLook = looks.pagerNarrow
    previousLabel = ''
    nextLabel = ''
  }

  return (
    <View style={looks.sheet}>
      <Text style={looks.title}>{copy.showcaseTitle}</Text>

      <View style={looks.orders}>{shownOrders.map(showOrder)}</View>

      <View style={pagerLook}>
        <PaginationNumbered
          currentLabel={currentPage}
          framed={false}
          nextLabel={nextLabel}
          onPageChange={setCurrentPage}
          pageLabels={copy.showcasePages}
          previousLabel={previousLabel}
          showBreak={false}
        />
      </View>
    </View>
  )
}

function showOrder(order: Order) {
  return (
    <View key={order.name} style={looks.order}>
      <View style={looks.words}>
        <Text numberOfLines={1} style={looks.name}>
          {order.name}
        </Text>
        <Text style={looks.date}>{order.date}</Text>
      </View>

      <Text style={looks.name}>{order.amount}</Text>
    </View>
  )
}

const looks = StyleSheet.create({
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
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  pager: {
    marginHorizontal: -21,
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
