import { useState } from 'react'
import { RankedList } from 'touchmade/ranked-list'

import copy from '@/copy/ranked-list.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

import { ChartHeading } from './chart-heading'
import { writeDollars } from './money-flow-showcase'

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
