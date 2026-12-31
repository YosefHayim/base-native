import { useState } from 'react'

import { useOwnValue } from '../../hooks/use-own-value'
import {
  type CartItem,
  changeItem,
  placeRemovedItems,
  removeItem,
} from '../cart-items'
import { type CartWords, useCartWords } from '../cart-screen/words'

export interface CartRowsRequest {
  items?: readonly CartItem[] | undefined
  defaultItems?: readonly CartItem[] | undefined
  onItemsChange?: ((items: CartItem[]) => void) | undefined
  words?: Partial<CartWords> | undefined
  // Called before every change.
  onChange?: (() => void) | undefined
}

export type CartRowsState = ReturnType<typeof useCartRows>

const NO_ITEMS: readonly CartItem[] = []

// What is in the cart, what was just removed and can come back, and what
// happens to a row.
export function useCartRows({
  items: passedItems,
  defaultItems = NO_ITEMS,
  onItemsChange,
  words: passedWords,
  onChange,
}: CartRowsRequest) {
  const words = useCartWords(passedWords)
  const [items, setItems] = useOwnValue(
    passedItems,
    defaultItems,
    onItemsChange,
  )
  const [removedItems, setRemovedItems] = useState<readonly CartItem[]>([])
  const [order, setOrder] = useState<readonly string[]>([])
  const [spokenChange, setSpokenChange] = useState('')

  // What the app still has was not removed. It is shown, and it is paid for.
  const goneItems = removedItems.filter(function isGone(removedItem) {
    return (
      items.some(function isStillThere(item) {
        return item.id == removedItem.id
      }) == false
    )
  })
  const allRows = placeRemovedItems({ items, removedItems: goneItems, order })

  function changeItems(nextItems: CartItem[]) {
    onChange?.()
    setItems(nextItems)
  }

  function changeQuantity(item: CartItem, quantity: number) {
    setSpokenChange(`${item.title}, ${quantity}`)
    changeItems(changeItem({ items, itemId: item.id, change: { quantity } }))
  }

  function remove(item: CartItem) {
    const shownIds = allRows.map(function readId(row) {
      return row.id
    })

    setOrder(shownIds)
    setRemovedItems([...goneItems, item])
    setSpokenChange(words.removed.replace('{title}', item.title))
    changeItems(removeItem(items, item.id))
  }

  function undoRemove(item: CartItem) {
    const itemsWithThing = placeRemovedItems({
      items,
      removedItems: [item],
      order,
    })

    setRemovedItems(removeItem(removedItems, item.id))
    setSpokenChange(item.title)
    changeItems(itemsWithThing)
  }

  function changeSaved(item: CartItem, isSavedForLater: boolean) {
    let spokenWords = words.moveNamed

    if (isSavedForLater) {
      spokenWords = words.saveNamed
    }

    setSpokenChange(spokenWords.replace('{title}', item.title))
    changeItems(
      changeItem({
        items,
        itemId: item.id,
        change: { savedForLater: isSavedForLater },
      }),
    )
  }

  function wasRemoved(item: CartItem) {
    return goneItems.some(function isThisOne(removedItem) {
      return removedItem.id == item.id
    })
  }

  return {
    items,
    allRows,
    spokenChange,
    wasRemoved,
    changeQuantity,
    remove,
    undoRemove,
    changeSaved,
  }
}
