import { HeatMap } from 'touchmade/heat-map'

import copy from '@/copy/heat-map.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const ONE_MILLION = 1_000_000

export function HeatMapExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.casesNote} title={copy.casesTitle}>
        <ExampleCase line={copy.budgetLine} name={copy.budgetName} span="half">
          <HeatMap
            columns={copy.budgetColumns}
            entrance="none"
            label={copy.budgetLabel}
            rows={copy.budgetRows}
            values={copy.budgetValues}
          />
        </ExampleCase>

        <ExampleCase api={copy.roomsApi} name={copy.roomsName} span="half">
          <HeatMap
            columns={copy.roomsColumns}
            entrance="none"
            formatValue={writeDegrees}
            label={copy.roomsLabel}
            max={26}
            min={16}
            rows={copy.roomsRows}
            values={copy.roomsValues}
          />
        </ExampleCase>

        <ExampleCase api={copy.listensApi} name={copy.listensName} span="half">
          <HeatMap
            columns={copy.listensColumns}
            entrance="none"
            formatValue={writeMillions}
            label={copy.listensLabel}
            rows={copy.listensRows}
            values={copy.listensValues}
          />
        </ExampleCase>

        <ExampleCase line={copy.quietLine} name={copy.quietName} span="half">
          <HeatMap
            columns={copy.quietColumns}
            entrance="none"
            label={copy.quietLabel}
            rows={copy.quietRows}
            values={copy.quietValues}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function writeDegrees(amount: number) {
  return copy.degrees.replace('{amount}', String(amount))
}

function writeMillions(amount: number) {
  return copy.millions.replace('{amount}', String(amount / ONE_MILLION))
}
