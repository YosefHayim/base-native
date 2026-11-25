import { Kbd, KbdGroup } from 'base-native/kbd'

import copy from '@/copy/kbd.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const SHORTCUT_KEYS: readonly string[] = [copy.modifier, copy.letter]

function showShortcutKey(shortcutKey: string) {
  return (
    <Kbd entrance="none" key={shortcutKey}>
      {shortcutKey}
    </Kbd>
  )
}

export function KbdPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.shortcutNote} title={copy.shortcutTitle}>
        <SampleCase
          api={copy.shortcutApi}
          name={copy.shortcutName}
          span="third"
        >
          <KbdGroup>{SHORTCUT_KEYS.map(showShortcutKey)}</KbdGroup>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
