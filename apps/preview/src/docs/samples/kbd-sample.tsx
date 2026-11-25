import { Kbd, KbdGroup } from 'base-native/kbd'

import copy from '@/copy/kbd.json'

export function KbdSample() {
  return <KbdGroup>{shortcutMarks.map(showShortcutMark)}</KbdGroup>
}

function showShortcutMark(mark: string) {
  return (
    <Kbd entrance="none" key={mark}>
      {mark}
    </Kbd>
  )
}

const shortcutMarks = [copy.modifier, copy.letter]
