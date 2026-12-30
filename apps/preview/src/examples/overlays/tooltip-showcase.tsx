import { StyleSheet, Text, View } from 'react-native'
import { design } from 'touchmade/design'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from 'touchmade/tooltip'

import copy from '@/copy/tooltip.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

interface Figure {
  term: string
  amount: string
  meaning: string
}

function showFigure(figure: Figure) {
  return (
    <View key={figure.term} style={styles.row}>
      <Tooltip entrance="none">
        <TooltipTrigger>
          <Text style={styles.term}>{figure.term}</Text>
        </TooltipTrigger>

        <TooltipContent side="right">{figure.meaning}</TooltipContent>
      </Tooltip>

      <Text style={styles.amount}>{figure.amount}</Text>
    </View>
  )
}

export function TooltipShowcase() {
  return (
    <ShowcaseSheet>
      <Text style={styles.title}>{copy.showcase.month}</Text>

      <TooltipProvider>{copy.showcase.figures.map(showFigure)}</TooltipProvider>
    </ShowcaseSheet>
  )
}

const styles = StyleSheet.create({
  title: {
    color: design.foreground,
    fontSize: 17,
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  term: {
    color: design.foreground,
    fontSize: 15,
    textDecorationLine: 'underline',
    textDecorationStyle: 'dotted',
  },
  amount: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '600',
    fontVariant: ['tabular-nums'],
  },
})
