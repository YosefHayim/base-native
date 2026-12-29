import { MoonDial } from 'touchmade/moon-dial'

import copy from '@/copy/moon-dial.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function MoonDialPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.phasesNote} title={copy.phasesTitle}>
        <SampleCase api={copy.newApi} name={copy.newName} span="half">
          <MoonDial defaultValue={eclipseDay} label={copy.newName} size="sm" />
        </SampleCase>

        <SampleCase api={copy.halfApi} name={copy.halfName} span="half">
          <MoonDial
            defaultValue={halfMoonDay}
            label={copy.halfName}
            size="sm"
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.earthNote} title={copy.earthTitle}>
        <SampleCase api={copy.northApi} name={copy.northName} span="half">
          <MoonDial
            defaultValue={growingMoonDay}
            hemisphere="north"
            label={copy.northName}
            size="sm"
          />
        </SampleCase>

        <SampleCase api={copy.southApi} name={copy.southName} span="half">
          <MoonDial
            defaultValue={growingMoonDay}
            hemisphere="south"
            label={copy.southName}
            size="sm"
          />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.restNote} title={copy.restTitle}>
        <SampleCase api={copy.germanApi} name={copy.germanName} span="half">
          <MoonDial
            defaultValue={fullMoonDay}
            label={copy.germanName}
            locale="de-DE"
            size="sm"
          />
        </SampleCase>

        <SampleCase api={copy.disabledApi} name={copy.disabledName} span="half">
          <MoonDial
            defaultValue={fullMoonDay}
            disabled
            label={copy.disabledName}
            size="sm"
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const eclipseDay = new Date(2026, 7, 12, 20)
const halfMoonDay = new Date(2026, 4, 23, 12)
const growingMoonDay = new Date(2026, 8, 15, 20)
const fullMoonDay = new Date(2026, 7, 28, 6)
