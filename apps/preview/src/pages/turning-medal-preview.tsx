import { TurningMedal } from 'touchmade/turning-medal'

import copy from '@/copy/turning-medal.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function TurningMedalPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.metalsNote} title={copy.metalsTitle}>
        <SampleCase api={copy.designApi} name={copy.designName} span="half">
          <TurningMedal
            date={copy.swimDate}
            icon="trophy"
            label={copy.swimLabel}
            record={copy.swimRecord}
          />
        </SampleCase>

        <SampleCase api={copy.goldApi} name={copy.goldName} span="half">
          <TurningMedal
            date={copy.showcase.date}
            icon="flag"
            label={copy.showcase.heading}
            metal={copy.gold}
            record={copy.showcase.record}
          />
        </SampleCase>

        <SampleCase api={copy.silverApi} name={copy.silverName} span="half">
          <TurningMedal
            date={copy.silverDate}
            icon="bike"
            label={copy.silverLabel}
            metal={copy.silver}
            record={copy.silverRecord}
          />
        </SampleCase>

        <SampleCase api={copy.bronzeApi} name={copy.bronzeName} span="half">
          <TurningMedal
            date={copy.bronzeDate}
            icon="sun"
            label={copy.bronzeLabel}
            metal={copy.bronze}
            record={copy.bronzeRecord}
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.stateNote} title={copy.stateTitle}>
        <SampleCase api={copy.backApi} name={copy.backName} span="half">
          <TurningMedal
            date={copy.swimDate}
            defaultSide="back"
            icon="trophy"
            label={copy.swimLabel}
            record={copy.swimRecord}
          />
        </SampleCase>

        <SampleCase api={copy.longApi} name={copy.longName} span="half">
          <TurningMedal
            date={copy.longDate}
            defaultSide="back"
            icon="flame"
            label={copy.longLabel}
            metal={copy.gold}
            record={copy.longRecord}
          />
        </SampleCase>

        <SampleCase api={copy.smallApi} name={copy.smallName} span="half">
          <TurningMedal
            date={copy.bronzeDate}
            defaultSide="back"
            icon="sun"
            label={copy.bronzeLabel}
            metal={copy.bronze}
            record={copy.bronzeRecord}
            size={96}
          />
        </SampleCase>

        <SampleCase api={copy.disabledApi} name={copy.disabledName} span="half">
          <TurningMedal
            date={copy.silverDate}
            disabled
            icon="bike"
            label={copy.silverLabel}
            metal={copy.silver}
            record={copy.silverRecord}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
