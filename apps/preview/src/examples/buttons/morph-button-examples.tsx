import { useState } from 'react'
import { MorphButton, type MorphButtonItem } from 'touchmade/morph-button'
import { TextField } from 'touchmade/text-field'

import copy from '@/copy/morph-button.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function MorphButtonExamples() {
  const [name, setName] = useState(copy.renameValue)

  return (
    <ExampleBoard>
      <ExampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <ExampleCase api={copy.menuApi} name={copy.menuName} span="half">
          <MorphButton
            align="center"
            icon="plus"
            items={NEW_ITEMS}
            label={copy.newLabel}
            size="lg"
          />
        </ExampleCase>

        <ExampleCase api={copy.formApi} name={copy.formName} span="half">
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
        </ExampleCase>

        <ExampleCase
          api={copy.questionApi}
          name={copy.questionName}
          span="half"
        >
          <MorphButton
            align="center"
            confirmLabel={copy.deleteConfirm}
            description={copy.deleteLine}
            label={copy.delete}
            size="lg"
            variant="destructive"
          />
        </ExampleCase>

        <ExampleCase api={copy.iconApi} name={copy.iconName} span="half">
          <MorphButton
            align="center"
            icon="ellipsis"
            items={MORE_ITEMS}
            label={copy.moreLabel}
            layout="icon"
            size="lg"
            variant="outline"
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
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
