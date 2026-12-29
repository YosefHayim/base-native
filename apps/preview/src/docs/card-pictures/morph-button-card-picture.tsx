import { MorphButton } from 'touchmade/morph-button'

import copy from '@/copy/morph-button.json'

export function MorphButtonCardPicture() {
  return (
    <MorphButton
      align="center"
      entrance="none"
      icon="plus"
      items={[
        { id: 'note', label: copy.note, icon: 'file-text' },
        { id: 'photo', label: copy.photo, icon: 'camera' },
        { id: 'recording', label: copy.recording, icon: 'microphone' },
      ]}
      label={copy.newLabel}
      panelWidth={180}
      size="lg"
    />
  )
}
