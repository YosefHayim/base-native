import { useState } from 'react'

import { comparison, writeWithNumbers } from './comparison'
import type { LibraryStack } from './numbers'
import words from './words.json'

const OUR_NAME = 'Touchmade'

// Every package as a parcel, in stacks of the same width, so the height shows
// the number.
export function Packages() {
  const [chosenName, setChosenName] = useState(OUR_NAME)

  return (
    <section>
      <h2>{writeWithNumbers(words.packages.title)}</h2>
      <p className="compare-line">{writeWithNumbers(words.packages.line)}</p>

      <div id="compare-stacks">
        {comparison.stacks.map(function showStack(library) {
          return (
            <Stack
              isChosen={library.name == chosenName}
              key={library.name}
              library={library}
              onChoose={setChosenName}
            />
          )
        })}
      </div>

      {comparison.stacks.map(function showChosenNames(library) {
        return (
          library.name == chosenName && (
            <PackageNames key={library.name} library={library} />
          )
        )
      })}
    </section>
  )
}

interface StackProps {
  library: LibraryStack
  isChosen: boolean
  onChoose: (libraryName: string) => void
}

function Stack({ library, isChosen, onChoose }: StackProps) {
  const { name, components, packages, packageNames } = library

  return (
    <button
      aria-pressed={isChosen}
      className="compare-stack"
      data-ours={name == OUR_NAME}
      onClick={function choose() {
        onChoose(name)
      }}
      type="button"
    >
      <span aria-hidden="true" className="compare-parcels">
        {packageNames.map(function showParcel(packageName) {
          return <i key={packageName} />
        })}
      </span>
      <strong>{name}</strong>
      <span className="compare-stack-packages">
        {words.packages.packages.replace('{count}', String(packages))}
      </span>
      <span className="compare-stack-components">
        {words.packages.components.replace('{count}', String(components))}
      </span>
    </button>
  )
}

function PackageNames({ library }: { library: LibraryStack }) {
  const title = words.packages.brings
    .replace('{library}', library.name)
    .replace('{count}', String(library.packages))

  return (
    // biome-ignore lint/a11y/noNoninteractiveTabindex: a long list scrolls inside, also with the arrow keys.
    <section aria-label={title} id="compare-package-names" tabIndex={0}>
      <strong>{title}</strong>
      <ul>
        {library.packageNames.map(function showName(packageName) {
          return <li key={packageName}>{packageName}</li>
        })}
      </ul>
    </section>
  )
}
