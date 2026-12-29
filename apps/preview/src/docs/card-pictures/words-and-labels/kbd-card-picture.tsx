import { Kbd, KbdGroup } from 'touchmade/kbd'

import copy from '@/copy/kbd.json'

export function KbdCardPicture() {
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
