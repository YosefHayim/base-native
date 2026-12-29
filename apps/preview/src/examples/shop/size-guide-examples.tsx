import {
  type BodyMeasure,
  type GuideSize,
  type Measurements,
  SizeGuide,
} from 'touchmade/size-guide'

import copy from '@/copy/size-guide.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

import {
  footMeasure,
  shirtMeasures,
  shirtSizes,
  shirtSizesWithoutM,
  shoeSizes,
} from './size-guide-example'

interface GuideCaseProps {
  name: string
  api: string
  label?: string
  measures?: readonly BodyMeasure[]
  sizes?: readonly GuideSize[]
  measurements: Measurements
}

export function SizeGuideExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.adviceNote} title={copy.adviceTitle}>
        <GuideCase
          api={copy.betweenApi}
          measurements={{ chest: 103 }}
          name={copy.betweenName}
        />
        <GuideCase
          api={copy.mixedApi}
          measurements={{ chest: 92, waist: 95 }}
          name={copy.mixedName}
        />
        <GuideCase
          api={copy.unitApi}
          measurements={{ chest: 40 }}
          name={copy.unitName}
        />
        <GuideCase
          api={copy.outsideApi}
          measurements={{ chest: 128 }}
          name={copy.outsideName}
        />
      </ExampleGroup>

      <ExampleGroup note={copy.tableNote} title={copy.tableTitle}>
        <GuideCase
          api={copy.shoesApi}
          label={copy.shoesLabel}
          measurements={{ foot: 26.6 }}
          measures={footMeasure}
          name={copy.shoesName}
          sizes={shoeSizes}
        />
        <GuideCase
          api={copy.soldOutApi}
          measurements={{ chest: 98 }}
          name={copy.soldOutName}
          sizes={shirtSizesWithoutM}
        />
      </ExampleGroup>
    </ExampleBoard>
  )
}

function GuideCase({
  name,
  api,
  label = copy.tableLabel,
  measures = shirtMeasures,
  sizes = shirtSizes,
  measurements,
}: GuideCaseProps) {
  return (
    <ExampleCase api={api} name={name} span="half">
      <SizeGuide
        defaultMeasurements={measurements}
        entrance="none"
        label={label}
        measures={measures}
        sizes={sizes}
      />
    </ExampleCase>
  )
}
