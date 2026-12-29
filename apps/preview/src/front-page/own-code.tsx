import { useState } from 'react'
import { design } from 'touchmade/design'
import { Slider } from 'touchmade/slider'
import componentFacts from '@/docs/catalogue/component-facts.json'
import {
  type CodePiece,
  type CodeTone,
  readCodePieces,
} from '@/docs/component-page/code-pieces'
import { docsColors } from '@/docs/theme/docs-colors'
import { CopyCommand } from '@/home/copy-command'
import { OwnSwitch } from '@/home/own-switch'

import {
  CHANGED_LINE_NUMBER,
  FIRST_LINE_NUMBER,
  FIRST_TRACK_WIDTH,
  writeTrackLines,
} from './track-lines'
import words from './words.json'

const { code } = words

// Counted from the kit by built-site/component-facts.mjs, never typed in.
const facts = componentFacts.byInstallCommand['npx touchmade add switch']

const codeColors: Record<CodeTone, string> = {
  plain: design.foreground,
  keyword: docsColors.faint,
  string: docsColors.codeText,
  component: docsColors.codeName,
  name: docsColors.codeName,
}

const OPEN_FILE = 'switch.tsx'
const NARROWEST_TRACK = 28
const WIDEST_TRACK = 60

export function OwnCode() {
  const [trackWidth, setTrackWidth] = useState(FIRST_TRACK_WIDTH)
  const [isOn, setIsOn] = useState(true)

  function changeTrackWidth([nextWidth]: readonly number[]) {
    if (nextWidth != null) {
      setTrackWidth(nextWidth)
    }
  }

  const openPath = `${code.folder}/${facts.sourceFile}`
  const folderLine = code.facts
    .replace('{folder}', code.folder)
    .replace('{files}', String(facts.files))
    .replace('{kilobytes}', String(facts.kilobytes))

  return (
    <section className="rows-section" id="rows-code">
      <div id="rows-code-words">
        <h2>
          {code.title}
          <span>{code.titleEnd}</span>
        </h2>
        <p>{code.line}</p>
        <CopyCommand command={code.command} />
      </div>

      <div id="rows-code-files">
        <p>{folderLine}</p>
        <ul>
          {componentFacts.switchFiles.map(function showFile(fileName) {
            return (
              <li key={fileName} data-open={fileName == OPEN_FILE}>
                {fileName}
              </li>
            )
          })}
        </ul>
      </div>

      <div id="rows-code-lines">
        <p>{openPath}</p>
        <pre>
          {writeTrackLines(trackWidth).map(function showLine(line, place) {
            const lineNumber = FIRST_LINE_NUMBER + place

            return (
              <div
                key={lineNumber}
                data-changed={lineNumber == CHANGED_LINE_NUMBER}
              >
                <i aria-hidden>{lineNumber}</i>
                <code>{readCodePieces(line).map(showCodePiece)}</code>
              </div>
            )
          })}
        </pre>
      </div>

      <div id="rows-code-switch">
        <div id="rows-code-large" data-testid="rows-inverse">
          <OwnSwitch
            checked={isOn}
            label={code.switchLabel}
            trackWidth={trackWidth}
            onCheckedChange={setIsOn}
          />
        </div>
        <div id="rows-code-slider">
          <p>
            <span>{code.changeLabel}</span>
            <b>{trackWidth}</b>
          </p>
          <Slider
            entrance="none"
            label={code.changeLabel}
            max={WIDEST_TRACK}
            min={NARROWEST_TRACK}
            step={1}
            value={[trackWidth]}
            onValueChange={changeTrackWidth}
          />
        </div>
      </div>
    </section>
  )
}

function showCodePiece(piece: CodePiece) {
  return (
    <span key={piece.start} style={{ color: codeColors[piece.tone] }}>
      {piece.letters}
    </span>
  )
}
