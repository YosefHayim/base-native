import { useEffect, useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { Button } from 'touchmade/button'
import { ConfirmSlider } from 'touchmade/confirm-slider'
import { design } from 'touchmade/design'

import copy from '@/copy/confirm-slider.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

type BillStatus = 'open' | 'paying' | 'paid'

export function ConfirmSliderShowcase() {
  const [billStatus, setBillStatus] = useState<BillStatus>('open')

  useEffect(
    function waitForBank() {
      if (billStatus != 'paying') {
        return
      }

      const bankAnswer = setTimeout(function markPaid() {
        setBillStatus('paid')
      }, BANK_MILLISECONDS)

      return function stopWaiting() {
        clearTimeout(bankAnswer)
      }
    },
    [billStatus],
  )

  function pay() {
    setBillStatus('paying')
  }

  function openAgain() {
    setBillStatus('open')
  }

  return (
    <ShowcaseSheet>
      <View style={looks.heading}>
        <Text style={looks.place}>{copy.showcase.place}</Text>
        <Text style={looks.quiet}>{copy.showcase.table}</Text>
      </View>

      <View style={looks.bill}>
        {copy.showcase.dishes.map(function showDish(dish) {
          return (
            <View key={dish.name} style={looks.row}>
              <Text style={looks.dish}>{dish.name}</Text>
              <Text style={looks.price}>{dish.price}</Text>
            </View>
          )
        })}

        <View style={[looks.row, looks.totalRow]}>
          <Text style={looks.total}>{copy.showcase.total}</Text>
          <Text style={looks.total}>{copy.showcase.totalPrice}</Text>
        </View>
      </View>

      <ConfirmSlider
        busy={billStatus == 'paying'}
        busyLabel={copy.showcase.paying}
        confirmed={billStatus == 'paid'}
        confirmedLabel={copy.showcase.paid}
        entrance="none"
        label={copy.showcase.pay}
        onConfirm={pay}
      />

      <View style={looks.footer}>
        {billStatus == 'paid' && (
          <Button
            entrance="none"
            label={copy.showcase.again}
            onPress={openAgain}
            size="sm"
            variant="ghost"
          />
        )}

        {billStatus != 'paid' && (
          <Text style={looks.quiet}>{copy.showcase.secure}</Text>
        )}
      </View>
    </ShowcaseSheet>
  )
}

const BANK_MILLISECONDS = 1600

const looks = StyleSheet.create({
  heading: {
    gap: 2,
  },
  place: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
  quiet: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
  },
  bill: {
    gap: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
  },
  dish: {
    flexShrink: 1,
    color: design.foreground,
    fontSize: 15,
  },
  price: {
    color: design.foreground,
    fontSize: 15,
    fontVariant: ['tabular-nums'],
  },
  totalRow: {
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: design.border,
  },
  total: {
    color: design.foreground,
    fontSize: 17,
    fontVariant: ['tabular-nums'],
    fontWeight: '600',
  },
  footer: {
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -8,
  },
})
