import { TurningMedal } from 'touchmade/turning-medal'

import copy from '@/copy/turning-medal.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function TurningMedalExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.metalsNote} title={copy.metalsTitle}>
        <ExampleCase api={copy.designApi} name={copy.designName} span="half">
          <TurningMedal
            date={copy.swimDate}
            icon="trophy"
            label={copy.swimLabel}
            record={copy.swimRecord}
          />
        </ExampleCase>

        <ExampleCase api={copy.goldApi} name={copy.goldName} span="half">
          <TurningMedal
            date={copy.showcase.date}
            icon="flag"
            label={copy.showcase.heading}
            metal={copy.gold}
            record={copy.showcase.record}
          />
        </ExampleCase>

        <ExampleCase api={copy.silverApi} name={copy.silverName} span="half">
          <TurningMedal
            date={copy.silverDate}
            icon="bike"
            label={copy.silverLabel}
            metal={copy.silver}
            record={copy.silverRecord}
          />
        </ExampleCase>

        <ExampleCase api={copy.bronzeApi} name={copy.bronzeName} span="half">
          <TurningMedal
            date={copy.bronzeDate}
            icon="sun"
            label={copy.bronzeLabel}
            metal={copy.bronze}
            record={copy.bronzeRecord}
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.stateNote} title={copy.stateTitle}>
        <ExampleCase api={copy.backApi} name={copy.backName} span="half">
          <TurningMedal
            date={copy.swimDate}
            defaultSide="back"
            icon="trophy"
            label={copy.swimLabel}
            record={copy.swimRecord}
          />
        </ExampleCase>

        <ExampleCase api={copy.longApi} name={copy.longName} span="half">
          <TurningMedal
            date={copy.longDate}
            defaultSide="back"
            icon="flame"
            label={copy.longLabel}
            metal={copy.gold}
            record={copy.longRecord}
          />
        </ExampleCase>

        <ExampleCase api={copy.smallApi} name={copy.smallName} span="half">
          <TurningMedal
            date={copy.bronzeDate}
            defaultSide="back"
            icon="sun"
            label={copy.bronzeLabel}
            metal={copy.bronze}
            record={copy.bronzeRecord}
            size={96}
          />
        </ExampleCase>

        <ExampleCase
          api={copy.disabledApi}
          name={copy.disabledName}
          span="half"
        >
          <TurningMedal
            date={copy.silverDate}
            disabled
            icon="bike"
            label={copy.silverLabel}
            metal={copy.silver}
            record={copy.silverRecord}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
