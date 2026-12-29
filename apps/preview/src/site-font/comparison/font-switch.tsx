import { useEffect } from 'react'

import {
  createRememberedChoice,
  useRememberedChoice,
} from '@/docs/remembered-choice'

import { comparedFonts } from './compared-fonts'
import { SAVED_FONT_KEY } from './page-font'

const fontIds = comparedFonts.map(function readId({ font }) {
  return font.id
})

const rememberedFont = createRememberedChoice({
  key: SAVED_FONT_KEY,
  choices: fontIds,
})

// Only for choosing a font together. The published website never has it: see
// pickFontSwitch in the root layout.
export function FontSwitch() {
  const shownFontId = useRememberedChoice(rememberedFont) ?? 'phone'

  const shownFont = comparedFonts.find(function isShown({ font }) {
    return font.id == shownFontId
  })

  useEffect(
    function showFont() {
      document.documentElement.setAttribute('data-site-font', shownFontId)
    },
    [shownFontId],
  )

  return (
    <details id="font-switch">
      <style>{switchStyleSheet}</style>
      <summary aria-label="Font of the website">{shownFont?.font.name}</summary>

      <fieldset aria-label="Font of the website">
        {comparedFonts.map(function renderFont({ font, weight }) {
          return (
            <label key={font.id}>
              <input
                checked={font.id == shownFontId}
                name="site-font"
                onChange={function handleChange() {
                  chooseFont(font.id)
                }}
                type="radio"
                value={font.id}
              />
              <span>{font.name}</span>
              <small>{weight}</small>
            </label>
          )
        })}
      </fieldset>
    </details>
  )
}

// The page changes once the letters are there, so it changes only once.
async function chooseFont(fontId: string) {
  await document.fonts.load(`16px "${fontId}"`)

  rememberedFont.saveChoice(fontId)
}

const switchStyleSheet = [
  '#font-switch{position:fixed;z-index:90;bottom:12px;right:12px;color:var(--tm-foreground);font:13px/20px var(--site-font)}',
  ':root[data-inside-page] #font-switch{display:none}',
  // On a phone the lower edge belongs to the controls of the front page.
  '@media (width < 640px){#font-switch{bottom:84px}}',
  '#font-switch[open]{padding:12px;border-radius:16px;background:var(--tm-background);box-shadow:0 0 0 1px var(--docs-hairline),0 16px 40px rgba(0,0,0,.18)}',
  '#font-switch summary{width:max-content;padding:5px 12px;border-radius:999px;background:var(--tm-background);box-shadow:0 0 0 1px var(--docs-hairline);cursor:pointer;list-style:none}',
  '#font-switch fieldset{display:grid;gap:2px;margin:10px 0 0;padding:0;border:0}',
  '#font-switch label{display:grid;grid-template-columns:16px 120px 190px;align-items:center;gap:8px;min-height:32px;cursor:pointer}',
  '#font-switch input{margin:0;accent-color:var(--tm-foreground)}',
  '#font-switch small{color:var(--tm-mutedForeground);font-size:12px}',
].join('')
