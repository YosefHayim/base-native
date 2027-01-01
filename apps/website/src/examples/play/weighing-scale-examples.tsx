import { WeighingScale } from 'touchmade/weighing-scale'

import copy from '@/copy/weighing-scale.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'
import {
  evenReasons,
  longReasons,
  phoneReasons,
} from '@/docs/example-apps/weighing-scale-example'

export function WeighingScaleExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.levelNote} title={copy.levelTitle}>
        <ExampleCase api={copy.evenApi} name={copy.evenName} span="half">
          <WeighingScale
            defaultWeights={evenReasons}
            endLabel={copy.evenEnd}
            formatWeight={writeGrams}
            label={copy.evenName}
            startLabel={copy.evenStart}
          />
        </ExampleCase>

        <ExampleCase api={copy.emptyApi} name={copy.emptyName} span="half">
          <WeighingScale
            endLabel={copy.emptyEnd}
            label={copy.emptyName}
            startLabel={copy.emptyStart}
            weights={[]}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.limitsNote} title={copy.limitsTitle}>
        <ExampleCase api={copy.longApi} name={copy.longName} span="half">
          <WeighingScale
            defaultWeights={longReasons}
            endLabel={copy.longEnd}
            label={copy.longName}
            startLabel={copy.longStart}
          />
        </ExampleCase>

        <ExampleCase
          api={copy.disabledApi}
          name={copy.disabledName}
          span="half"
        >
          <WeighingScale
            defaultWeights={phoneReasons}
            disabled
            endLabel={copy.playgroundEnd}
            label={copy.disabledName}
            startLabel={copy.playgroundStart}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function writeGrams(weight: number) {
  return `${weight} g`
}
