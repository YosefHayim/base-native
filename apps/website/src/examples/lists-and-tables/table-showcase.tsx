import { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from 'touchmade/table'

import copy from '@/copy/table.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

interface Sack {
  name: string
  price: number
}

const SACKS: readonly Sack[] = [
  { name: copy.showcaseBread, price: 24 },
  { name: copy.showcaseRye, price: 31 },
  { name: copy.showcaseSpelt, price: 38 },
]

const FIRST_COUNTS: Record<string, number> = {
  [copy.showcaseBread]: 6,
  [copy.showcaseRye]: 2,
  [copy.showcaseSpelt]: 1,
}

interface SackRowProps {
  sack: Sack
  count: number
  onCountChange: (sackName: string, count: number) => void
}

export function TableShowcase() {
  const [counts, setCounts] = useState(FIRST_COUNTS)

  function changeCount(sackName: string, count: number) {
    setCounts({ ...counts, [sackName]: count })
  }

  let total = 0

  for (const sack of SACKS) {
    total += sack.price * readCount(counts, sack.name)
  }

  const totalCost = `€${total}`

  function showSack(sack: Sack) {
    const count = readCount(counts, sack.name)

    return (
      <SackRow
        count={count}
        key={sack.name}
        onCountChange={changeCount}
        sack={sack}
      />
    )
  }

  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <Text style={styles.title}>{copy.showcaseTitle}</Text>
        <Text style={styles.note}>{copy.showcaseSupplier}</Text>
      </View>

      <Table entrance="none" size="sm">
        <TableHeader>
          <TableRow>
            <TableHead style={styles.nameColumn}>{copy.showcaseItem}</TableHead>
            <TableHead style={styles.countColumn}>
              {copy.showcaseCount}
            </TableHead>
            <TableHead style={styles.costColumn}>{copy.showcaseCost}</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>{SACKS.map(showSack)}</TableBody>

        <TableFooter>
          <TableRow style={styles.row}>
            <TableCell style={styles.nameColumn}>
              {copy.showcaseTotal}
            </TableCell>
            <TableCell style={styles.costColumn}>{totalCost}</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </ShowcaseSheet>
  )
}

function SackRow({ sack, count, onCountChange }: SackRowProps) {
  const fewer = Math.max(count - 1, 0)
  const more = count + 1
  const cost = `€${sack.price * count}`

  function handleRemove() {
    onCountChange(sack.name, fewer)
  }

  function handleAdd() {
    onCountChange(sack.name, more)
  }

  return (
    <TableRow style={styles.row}>
      <TableCell style={styles.nameColumn}>{sack.name}</TableCell>

      <TableCell style={styles.countColumn}>
        <View style={styles.stepper}>
          <Pressable
            accessibilityLabel={`${copy.showcaseRemove}, ${sack.name}`}
            accessibilityRole="button"
            onPress={handleRemove}
            style={pickStepLook}
          >
            <Text style={styles.stepSign}>{copy.showcaseFewer}</Text>
          </Pressable>

          <Text style={styles.count}>{count}</Text>

          <Pressable
            accessibilityLabel={`${copy.showcaseAdd}, ${sack.name}`}
            accessibilityRole="button"
            onPress={handleAdd}
            style={pickStepLook}
          >
            <Text style={styles.stepSign}>{copy.showcaseMore}</Text>
          </Pressable>
        </View>
      </TableCell>

      <TableCell style={styles.costColumn}>{cost}</TableCell>
    </TableRow>
  )
}

const stepSide = 28

const styles = StyleSheet.create({
  heading: {
    gap: 4,
    paddingHorizontal: design.captionGap,
  },
  title: {
    color: design.foreground,
    fontSize: design.titleSize,
    fontWeight: '600',
  },
  note: {
    color: design.mutedForeground,
    fontSize: design.labelSize,
  },
  row: {
    minHeight: design.controlHeightLarge,
  },
  nameColumn: {
    flex: 1,
    minWidth: 76,
  },
  countColumn: {
    width: 104,
  },
  costColumn: {
    width: 64,
    alignItems: 'flex-end',
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: design.captionGap,
  },
  step: {
    width: stepSide,
    height: stepSide,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: design.radiusMedium,
    backgroundColor: design.secondary,
  },
  stepPressed: {
    backgroundColor: design.secondaryPressed,
  },
  stepSign: {
    color: design.foreground,
    fontSize: design.bodySize,
  },
  count: {
    minWidth: 24,
    textAlign: 'center',
    color: design.foreground,
    fontSize: design.labelSize,
    fontVariant: ['tabular-nums'],
  },
})

function readCount(counts: Record<string, number>, sackName: string): number {
  const count = counts[sackName]

  if (count == null) {
    return 0
  }

  return count
}

function pickStepLook({ pressed }: { pressed: boolean }) {
  if (pressed) {
    return [styles.step, styles.stepPressed]
  }

  return styles.step
}
