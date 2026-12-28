import { useState } from 'react'
import { MorphButton, type MorphButtonItem } from 'touchmade/morph-button'
import { TextField } from 'touchmade/text-field'

import copy from '@/copy/morph-button.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function MorphButtonPreview() {
  const [name, setName] = useState(copy.renameValue)

  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.menuApi} name={copy.menuName} span="half">
          <MorphButton
            align="center"
            icon="plus"
            items={NEW_ITEMS}
            label={copy.newLabel}
            size="lg"
          />
        </SampleCase>

        <SampleCase api={copy.formApi} name={copy.formName} span="half">
          <MorphButton
            align="center"
            confirmDisabled={name.trim() == ''}
            confirmLabel={copy.save}
            label={copy.rename}
            size="lg"
            variant="secondary"
          >
            <TextField
              entrance="none"
              label={copy.renameField}
              onChangeText={setName}
              placeholder={copy.renamePlaceholder}
              value={name}
            />
          </MorphButton>
        </SampleCase>

        <SampleCase api={copy.questionApi} name={copy.questionName} span="half">
          <MorphButton
            align="center"
            confirmLabel={copy.deleteConfirm}
            description={copy.deleteLine}
            label={copy.delete}
            size="lg"
            variant="destructive"
          />
        </SampleCase>

        <SampleCase api={copy.iconApi} name={copy.iconName} span="half">
          <MorphButton
            align="center"
            icon="ellipsis"
            items={MORE_ITEMS}
            label={copy.moreLabel}
            layout="icon"
            size="lg"
            variant="outline"
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const NEW_ITEMS: MorphButtonItem[] = [
  { id: 'note', label: copy.note, icon: 'file-text' },
  { id: 'photo', label: copy.photo, icon: 'camera' },
  { id: 'recording', label: copy.recording, icon: 'microphone' },
  { id: 'folder', label: copy.folder, icon: 'folder' },
]

const MORE_ITEMS: MorphButtonItem[] = [
  { id: 'share', label: copy.share, icon: 'share' },
  { id: 'link', label: copy.copyLink, icon: 'link' },
  { id: 'pin', label: copy.pinToTop, icon: 'bookmark' },
  {
    id: 'remove',
    label: copy.remove,
    icon: 'delete',
    variant: 'destructive',
  },
]
