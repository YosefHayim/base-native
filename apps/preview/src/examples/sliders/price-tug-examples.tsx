import { PriceTug } from 'touchmade/price-tug'

import copy from '@/copy/price-tug.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function PriceTugExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.likelyNote} title={copy.likelyTitle}>
        <ExampleCase api={copy.insideApi} name={copy.insideName} span="half">
          <PriceTug
            currency="€"
            defaultValue={390}
            label={copy.insideName}
            likelyFrom={375}
            likelyTo={395}
            theirPrice={420}
            yourPrice={340}
          />
        </ExampleCase>

        <ExampleCase api={copy.outsideApi} name={copy.outsideName} span="half">
          <PriceTug
            currency="€"
            defaultValue={350}
            label={copy.outsideName}
            likelyFrom={375}
            likelyTo={395}
            theirPrice={420}
            yourPrice={340}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.sidesNote} title={copy.sidesTitle}>
        <ExampleCase api={copy.sellerApi} name={copy.sellerName} span="half">
          <PriceTug
            currency="$"
            defaultValue={1750}
            label={copy.sellerName}
            step={25}
            theirLabel={copy.sellerTheirs}
            theirPrice={1500}
            yourLabel={copy.sellerYours}
            yourPrice={1850}
          />
        </ExampleCase>

        <ExampleCase api={copy.formatApi} name={copy.formatName} span="half">
          <PriceTug
            defaultValue={3.5}
            formatPrice={writeRate}
            label={copy.formatName}
            step={0.5}
            theirLabel={copy.formatTheirs}
            theirPrice={6}
            yourLabel={copy.formatYours}
            yourPrice={2.5}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

function writeRate(rate: number) {
  return `${rate.toFixed(1)} %`
}
