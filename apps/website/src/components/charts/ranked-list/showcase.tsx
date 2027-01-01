import { useState } from 'react'
import { RankedList } from 'touchmade/ranked-list'
import { ChartHeading } from '@/components/charts/chart/heading'
import { writeDollars } from '@/components/charts/money-flow/showcase'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'
import copy from './words.json'

const weeks = copy.showcaseWeeks

export function RankedListShowcase() {
  const [weekName, setWeekName] = useState(copy.showcaseStart)
  const shownWeek = weeks.find(function isShown({ name }) {
    return name == weekName
  })

  return (
    <ShowcaseSheet>
      <ChartHeading
        choices={weeks.map(function readName({ name }) {
          return name
        })}
        chosen={weekName}
        line={copy.showcaseLine}
        onChoose={setWeekName}
        title={copy.showcaseTitle}
      />

      <RankedList
        entrance="none"
        formatValue={writeDollars}
        label={copy.showcaseLabel}
        rows={shownWeek?.rows ?? []}
      />
    </ShowcaseSheet>
  )
}
