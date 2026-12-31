import { Children, isValidElement, type ReactNode, useState } from 'react'
import { type StyleProp, View, type ViewStyle } from 'react-native'

import { keepLeavingRows } from './gliding-list-places'
import { GlidingListRow } from './gliding-list-row'

const GLIDE_MILLISECONDS = 260
const FADE_MILLISECONDS = 180

interface GlidingListProps {
  // The rows. Give each one a key of its own, as in any list.
  children: ReactNode
  // How the rows are laid out: a gap, or a row that wraps for tags.
  style?: StyleProp<ViewStyle>
}

// Put it around rows that come, go or change places, and they glide there.
export function GlidingList({ children, style }: GlidingListProps) {
  const [kept, setKept] = useState(function keepFirstRows() {
    const rows = keepLeavingRows([], readRows(children))
    const firstKeys = new Set(
      rows.map(function readKey(row) {
        return row.key
      }),
    )

    return { children, rows, firstKeys }
  })

  // React's way to change state when a prop changes, before anything is drawn.
  if (kept.children != children) {
    const newRows = readRows(children)
    const rows = keepLeavingRows(kept.rows, newRows)

    setKept({ children, rows, firstKeys: kept.firstKeys })
  }

  function handleGone(goneKey: string) {
    setKept(function forgetRow(current) {
      const rows = current.rows.filter(function isStillHere(row) {
        return row.key != goneKey
      })
      const firstKeys = new Set(current.firstKeys)

      // The same key may come back later, and then it is a new row.
      firstKeys.delete(goneKey)

      return { children: current.children, rows, firstKeys }
    })
  }

  return (
    <View style={style}>
      {kept.rows.map(function showRow(row) {
        return (
          <GlidingListRow
            fadeMilliseconds={FADE_MILLISECONDS}
            glideMilliseconds={GLIDE_MILLISECONDS}
            isLeaving={row.isLeaving}
            isNew={kept.firstKeys.has(row.key) == false}
            key={row.key}
            rowKey={row.key}
            onGone={handleGone}
          >
            {row.content}
          </GlidingListRow>
        )
      })}
    </View>
  )
}

// toArray leaves out empty places and gives every element a lasting key.
function readRows(children: ReactNode) {
  const elements = Children.toArray(children).filter(isValidElement)

  return elements.map(function toRow(element) {
    return { key: String(element.key), content: element }
  })
}
