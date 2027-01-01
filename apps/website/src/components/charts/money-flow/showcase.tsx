import { useState } from 'react'
import { MoneyFlow } from 'touchmade/money-flow'
import { ChartHeading } from '@/components/charts/chart/heading'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import copy from './words.json'

const months = copy.showcaseMonths

export function MoneyFlowShowcase() {
  const [monthName, setMonthName] = useState(copy.showcaseStart)
  const shownMonth = months.find(function isShown({ name }) {
    return name == monthName
  })

  return (
    <ShowcaseSheet>
      <ChartHeading
        choices={months.map(function readName({ name }) {
          return name
        })}
        chosen={monthName}
        line={copy.showcaseLine}
        onChoose={setMonthName}
        title={copy.showcaseTitle}
      />

      <MoneyFlow
        entrance="none"
        formatValue={writeDollars}
        label={copy.showcaseLabel}
        sources={shownMonth?.sources ?? []}
        uses={shownMonth?.uses ?? []}
      />
    </ShowcaseSheet>
  )
}

export function writeDollars(amount: number) {
  return amount.toLocaleString('en', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  })
}
