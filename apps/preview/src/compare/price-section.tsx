import { writeWithNumbers } from './comparison'
import { PRICES_ID, priceList } from './price-list'
import { PriceTable } from './price-table'
import words from './price-words.json'

const { free, answers } = words

// What every compared library costs: the paid ones as a table, then the free ones.
export function PriceSection() {
  return (
    <section id={PRICES_ID}>
      <h2>{words.title}</h2>
      <PriceTable hasTemplates />

      <div id="compare-free">
        <h3>{free.title}</h3>
        <p>{writeWithNumbers(free.line)}</p>
        <ul>
          {priceList.freeLibraries.map(function showFree(library) {
            return (
              <li key={library.name}>
                <a href={library.source}>{library.name}</a>
                {library.note != null && <small>{library.note}</small>}
              </li>
            )
          })}
        </ul>
      </div>

      <div id="compare-price-answers">
        {answers.map(function showAnswer({ title, text }) {
          return (
            <div key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          )
        })}
      </div>
    </section>
  )
}
