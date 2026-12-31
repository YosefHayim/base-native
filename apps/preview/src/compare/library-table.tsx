import { useState } from 'react'
import { Icon } from 'touchmade/icon'

import { comparison, writeWithNumbers } from './comparison'
import type { ComparedLibrary } from './numbers'
import words from './words.json'

const { table, how } = words

const ROWS_AT_FIRST = 12

// Without scripts the button can't work, so then every row is there at once.
const rulesWithoutScripts =
  '#compare-table tr{display:table-row!important}#compare-show-all{display:none!important}'

export function LibraryTable() {
  const [showsAll, setShowsAll] = useState(false)

  return (
    <section>
      <h2>{writeWithNumbers(table.title)}</h2>
      <p className="compare-line">{writeWithNumbers(table.line)}</p>

      <noscript>
        <style>{rulesWithoutScripts}</style>
      </noscript>

      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: on a phone the table scrolls sideways, also with the arrow keys. */}
      <section aria-label={table.library} id="compare-table" tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th scope="col">{table.library}</th>
              <th className="compare-number" scope="col">
                {table.components}
              </th>
              <th className="compare-number" scope="col">
                {table.packages}
              </th>
              <th scope="col">{table.code}</th>
              <th scope="col">{table.web}</th>
            </tr>
          </thead>
          <tbody>
            {comparison.libraries.map(function showLibrary(library, index) {
              return (
                <LibraryRow
                  isHidden={showsAll == false && index >= ROWS_AT_FIRST}
                  isOurs={index == 0}
                  key={library.name}
                  library={library}
                />
              )
            })}
          </tbody>
        </table>
      </section>

      {showsAll == false && (
        <button
          id="compare-show-all"
          onClick={function showEveryLibrary() {
            setShowsAll(true)
          }}
          type="button"
        >
          {writeWithNumbers(table.showAll)}
        </button>
      )}

      <div id="compare-how">
        <h3>{how.title}</h3>
        {how.answers.map(function showAnswer({ name, text }) {
          // The name is the first word of the sentence.
          const restOfSentence = ` ${writeWithNumbers(text)}`

          return (
            <p key={name}>
              <strong>{name}</strong>
              {restOfSentence}
            </p>
          )
        })}
      </div>
    </section>
  )
}

interface LibraryRowProps {
  library: ComparedLibrary
  isOurs: boolean
  isHidden: boolean
}

function LibraryRow({ library, isOurs, isHidden }: LibraryRowProps) {
  return (
    <tr data-hidden={isHidden} data-ours={isOurs}>
      <th scope="row">
        <a href={library.website}>{library.name}</a>
        {library.note != null && (
          <small>{writeWithNumbers(library.note)}</small>
        )}
        {library.notice != null && (
          <small>
            <a href={library.notice.source}>{library.notice.text}</a>
          </small>
        )}
      </th>
      <td className="compare-number">
        <a href={library.componentsSource}>{library.components}</a>
      </td>
      <td className="compare-number">
        <a href={library.packagesSource}>{library.packages}</a>
      </td>
      <td>
        <a href={library.codeSource}>{library.code}</a>
      </td>
      <td>
        <a href={library.webSource}>
          <WebAnswer web={library.web} />
        </a>
      </td>
    </tr>
  )
}

function WebAnswer({ web }: { web: string }) {
  if (web == 'yes') {
    return (
      <span aria-label={table.yes} role="img">
        <Icon color="currentColor" height={18} name="check" width={18} />
      </span>
    )
  }

  if (web == 'partly') {
    return table.partly
  }

  return (
    <span aria-label={table.notNamed} role="img">
      {table.noAnswer}
    </span>
  )
}
