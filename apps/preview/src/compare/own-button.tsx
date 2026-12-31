import { useEffect, useRef, useState } from 'react'
import { Button } from 'touchmade/button'
import type { PressMovement } from 'touchmade/parts/press-movement'
import { Ink } from 'touchmade/press-movements/ink'
import { Jelly } from 'touchmade/press-movements/jelly'
import { Key } from 'touchmade/press-movements/key'
import { Liquid } from 'touchmade/press-movements/liquid'
import { Magnet } from 'touchmade/press-movements/magnet'

import { Choices } from './choices'
import copiedButton from './copied-button.json'
import words from './words.json'

const { ownCode } = words

// How a button moves when it is pressed. This is the word in the copied file
// that a visitor changes.
const FIRST_MOVEMENT = 'Liquid'

const movements: Record<string, PressMovement> = {
  Liquid,
  Jelly,
  Magnet,
  Key,
  Ink,
}

const movementChoices = Object.keys(movements).map(function nameChoice(name) {
  return { id: name, title: name }
})

const fileLines = copiedButton.code
  .split('\n')
  .map(function numberLine(text, index) {
    return { place: index + 1, text }
  })

// The file that the command copies into an app, beside the buttons it draws.
export function OwnButton() {
  const [chosenName, setChosenName] = useState(FIRST_MOVEMENT)
  const movement = movements[chosenName] ?? Liquid

  return (
    <div id="compare-own-code">
      <div id="compare-file">
        <div id="compare-file-name">{copiedButton.file}</div>
        <ButtonFile movementName={chosenName} />
      </div>

      <div id="compare-try">
        <div id="compare-buttons" key={chosenName}>
          <Button label={ownCode.book} movement={movement} size="lg" />
          <Button
            label={ownCode.ask}
            movement={movement}
            size="lg"
            variant="outline"
          />
          <Button
            label={ownCode.cancel}
            movement={movement}
            size="lg"
            variant="destructive"
          />
        </div>

        <Choices
          choices={movementChoices}
          chosenId={chosenName}
          label={ownCode.movements}
          onChoose={setChosenName}
        />
      </div>
    </div>
  )
}

// The code of the copied file. It opens at the line that a visitor changes.
function ButtonFile({ movementName }: { movementName: string }) {
  const file = useRef<HTMLPreElement>(null)

  useEffect(function startAtTheLineToChange() {
    const linesWithMovement =
      file.current?.querySelectorAll<HTMLElement>('[data-movement=true]') ?? []
    const lineToChange = [...linesWithMovement].at(-1)

    if (file.current == null || lineToChange == null) {
      return
    }

    const middle = file.current.clientHeight / 2

    file.current.scrollTop =
      lineToChange.offsetTop - file.current.offsetTop - middle
  }, [])

  return (
    // biome-ignore lint/a11y/noNoninteractiveTabindex: the file scrolls inside, also with the arrow keys.
    <pre ref={file} tabIndex={0}>
      {fileLines.map(function showLine({ place, text }) {
        const namesMovement = text.includes(FIRST_MOVEMENT)

        return (
          <code
            data-movement={namesMovement}
            data-comment={text.trimStart().startsWith('//')}
            key={place}
          >
            {writeMovementName(text, movementName)}
          </code>
        )
      })}
    </pre>
  )
}

// The import names the movement and its file, such as "liquid".
function writeMovementName(line: string, movementName: string) {
  if (line.includes(FIRST_MOVEMENT) == false) {
    return line
  }

  return line
    .replaceAll(FIRST_MOVEMENT, movementName)
    .replaceAll(FIRST_MOVEMENT.toLowerCase(), movementName.toLowerCase())
}
