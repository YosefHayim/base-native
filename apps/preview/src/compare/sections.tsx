import { writeWithNumbers } from './comparison'
import { LibraryTable } from './library-table'
import { LivePart } from './live-part'
import { Packages } from './packages'
import { PriceSection } from './price-section'
import { StartButtons } from './start-buttons'
import { TwelveParts } from './twelve-parts'
import words from './words.json'

const { ownCode, devices, end } = words

// Everything below the first window of the page.
export function Sections() {
  return (
    <div id="compare-below">
      <TwelveParts />
      <Packages />

      <section>
        <h2>{ownCode.title}</h2>
        <p className="compare-line">{ownCode.line}</p>
        <LivePart height={480} name="own-button" />
      </section>

      <section>
        <h2>{devices.title}</h2>
        <p className="compare-line">{devices.line}</p>
        <LivePart height={760} name="cart-on-devices" />
      </section>

      <LibraryTable />
      <PriceSection />

      <section id="compare-end">
        <h2>{end.title}</h2>
        <p className="compare-line">{writeWithNumbers(end.line)}</p>
        <StartButtons />
      </section>
    </div>
  )
}
