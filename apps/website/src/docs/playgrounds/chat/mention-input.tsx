import { Avatar } from 'touchmade/avatar'
import { MentionInput } from 'touchmade/mention-input'

import copy from '@/copy/mention-input.json'

import { giveFace } from '@/docs/example-apps/example-people'
import { createPlayground } from '@/docs/playground-section/playground'

const fieldWidth = { width: 300 }

export const mentionInputPlayground = createPlayground({
  control: MentionInput,
  apiRows: copy.api,
  otherKitParts: [Avatar],
  importsByPath: { 'touchmade/mention-input': { MentionInput } },
  start: (
    <MentionInput
      label={copy.fieldLabel}
      maxLines={4}
      onSend={ignoreMessage}
      people={[
        { id: 'noa', name: 'Noa Levi', note: 'Design' },
        { id: 'daan', name: 'Daan de Wit', note: 'Site manager' },
        { id: 'jose', name: 'José Prat', note: 'Electrics' },
      ].map(giveFace)}
      placeholder={copy.placeholder}
      side="bottom"
      style={fieldWidth}
    />
  ),
  kinds: { maxLines: { type: 'number', least: 1, most: 8, step: 1 } },
  leavesOut: ['value', 'defaultValue'],
  dataTypes: { people: 'MentionPerson[]' },
})

function ignoreMessage() {}
