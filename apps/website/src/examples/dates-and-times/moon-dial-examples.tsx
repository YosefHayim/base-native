import { MoonDial } from 'touchmade/moon-dial'

import copy from '@/copy/moon-dial.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function MoonDialExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.phasesNote} title={copy.phasesTitle}>
        <ExampleCase api={copy.newApi} name={copy.newName} span="half">
          <MoonDial defaultValue={eclipseDay} label={copy.newName} size="sm" />
        </ExampleCase>

        <ExampleCase api={copy.halfApi} name={copy.halfName} span="half">
          <MoonDial
            defaultValue={halfMoonDay}
            label={copy.halfName}
            size="sm"
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.earthNote} title={copy.earthTitle}>
        <ExampleCase api={copy.northApi} name={copy.northName} span="half">
          <MoonDial
            defaultValue={growingMoonDay}
            hemisphere="north"
            label={copy.northName}
            size="sm"
          />
        </ExampleCase>

        <ExampleCase api={copy.southApi} name={copy.southName} span="half">
          <MoonDial
            defaultValue={growingMoonDay}
            hemisphere="south"
            label={copy.southName}
            size="sm"
          />
        </ExampleCase>
      </ExampleGroup>

      <ExampleGroup note={copy.restNote} title={copy.restTitle}>
        <ExampleCase api={copy.germanApi} name={copy.germanName} span="half">
          <MoonDial
            defaultValue={fullMoonDay}
            label={copy.germanName}
            locale="de-DE"
            size="sm"
          />
        </ExampleCase>

        <ExampleCase
          api={copy.disabledApi}
          name={copy.disabledName}
          span="half"
        >
          <MoonDial
            defaultValue={fullMoonDay}
            disabled
            label={copy.disabledName}
            size="sm"
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const eclipseDay = new Date(2026, 7, 12, 20)
const halfMoonDay = new Date(2026, 4, 23, 12)
const growingMoonDay = new Date(2026, 8, 15, 20)
const fullMoonDay = new Date(2026, 7, 28, 6)
