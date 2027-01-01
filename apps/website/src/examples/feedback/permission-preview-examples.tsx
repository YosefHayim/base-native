import { PermissionPreview } from 'touchmade/permission-preview'

import copy from '@/copy/permission-preview.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

export function PermissionPreviewExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <ExampleCase api={copy.cameraApi} name={copy.cameraName} span="half">
          <PermissionPreview
            kind="camera"
            neverSees={copy.cameraNever}
            sees={copy.cameraSees}
            title={copy.cameraTitle}
          />
        </ExampleCase>

        <ExampleCase
          api={copy.contactsApi}
          name={copy.contactsName}
          span="half"
        >
          <PermissionPreview
            contacts={copy.contacts}
            kind="contacts"
            neverSees={copy.contactsNever}
            title={copy.contactsTitle}
          />
        </ExampleCase>

        <ExampleCase
          api={copy.notificationsApi}
          name={copy.notificationsName}
          span="half"
        >
          <PermissionPreview
            kind="notifications"
            messages={copy.messages}
            neverSees={copy.notificationsNever}
            title={copy.notificationsTitle}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}
