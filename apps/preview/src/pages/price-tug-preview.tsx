import { PriceTug } from 'base-native/price-tug'

import copy from '@/copy/price-tug.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function PriceTugPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.likelyNote} title={copy.likelyTitle}>
        <SampleCase api={copy.insideApi} name={copy.insideName} span="half">
          <PriceTug
            currency="€"
            defaultValue={390}
            label={copy.insideName}
            likelyFrom={375}
            likelyTo={395}
            theirPrice={420}
            yourPrice={340}
          />
        </SampleCase>

        <SampleCase api={copy.outsideApi} name={copy.outsideName} span="half">
          <PriceTug
            currency="€"
            defaultValue={350}
            label={copy.outsideName}
            likelyFrom={375}
            likelyTo={395}
            theirPrice={420}
            yourPrice={340}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.sidesNote} title={copy.sidesTitle}>
        <SampleCase api={copy.sellerApi} name={copy.sellerName} span="half">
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
        </SampleCase>

        <SampleCase api={copy.formatApi} name={copy.formatName} span="half">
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
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

function writeRate(rate: number) {
  return `${rate.toFixed(1)} %`
}
