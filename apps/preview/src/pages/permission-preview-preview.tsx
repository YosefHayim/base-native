import { PermissionPreview } from 'base-native/permission-preview'

import copy from '@/copy/permission-preview.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export function PermissionPreviewPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.cameraApi} name={copy.cameraName} span="half">
          <PermissionPreview
            kind="camera"
            neverSees={copy.cameraNever}
            sees={copy.cameraSees}
            title={copy.cameraTitle}
          />
        </SampleCase>

        <SampleCase api={copy.contactsApi} name={copy.contactsName} span="half">
          <PermissionPreview
            contacts={copy.contacts}
            kind="contacts"
            neverSees={copy.contactsNever}
            title={copy.contactsTitle}
          />
        </SampleCase>

        <SampleCase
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
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
