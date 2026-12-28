import { memo } from 'react'
import type { AppDesign } from 'touchmade/design'
import type { ThemeMode } from 'touchmade/theme-toggle'

import { Devices } from '@/home/devices'

import { Booking } from './booking'
import { bookingServer } from './booking-server'
import { Ending } from './ending'
import { OwnCode } from './own-code'
import { Questions } from './questions'
import { ReadyScreens } from './ready-screens'
import { pickOppositeTheme } from './rows-scene'

interface SectionsBelowProps {
  design: AppDesign
  pageTheme: ThemeMode
}

// Everything under the rows. It isn't drawn again when a part comes forward.
export const SectionsBelow = memo(function SectionsBelow({
  design,
  pageTheme,
}: SectionsBelowProps) {
  return (
    <div id="rows-below">
      <div data-rows-design="" data-theme-scope={pageTheme}>
        <OwnCode />
        <Devices shownDesign={design} />
        <ReadyScreens />
        <Questions />
      </div>
      <div
        data-ground=""
        data-rows-design=""
        data-theme-scope={pickOppositeTheme(pageTheme)}
        id="rows-night"
      >
        <Booking bookingServer={bookingServer} />
      </div>
      <div data-ground="" data-rows-design="" data-theme-scope={pageTheme}>
        <Ending />
      </div>
    </div>
  )
})
