import { Kbd, KbdGroup } from 'touchmade/kbd'

import copy from '@/copy/kbd.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

const SHORTCUT_KEYS: readonly string[] = [copy.modifier, copy.letter]

function showShortcutKey(shortcutKey: string) {
  return (
    <Kbd entrance="none" key={shortcutKey}>
      {shortcutKey}
    </Kbd>
  )
}

export function KbdExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.shortcutNote} title={copy.shortcutTitle}>
        <ExampleCase
          api={copy.shortcutApi}
          name={copy.shortcutName}
          span="third"
        >
          <KbdGroup>{SHORTCUT_KEYS.map(showShortcutKey)}</KbdGroup>
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
