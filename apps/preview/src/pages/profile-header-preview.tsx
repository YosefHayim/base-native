import { Card } from 'touchmade/card'
import {
  ProfileHeader,
  type ProfileHeaderAction,
} from 'touchmade/profile-header'

import copy from '@/copy/profile-header.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

const ovenActions: ProfileHeaderAction[] = [
  { id: 'rename', label: copy.ovenRename, icon: 'edit' },
  {
    id: 'remove',
    label: copy.ovenRemove,
    icon: 'delete',
    variant: 'destructive',
  },
]

export function ProfileHeaderPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.stepsNote} title={copy.stepsTitle}>
        <SampleCase api={copy.firstApi} name={copy.firstName} span="half">
          <Card entrance="none">
            <ProfileHeader
              defaultValue="tasting"
              description={copy.recipeNote}
              entrance="none"
              states={copy.recipeStates}
              title={copy.recipeTitle}
            />
          </Card>
        </SampleCase>

        <SampleCase api={copy.lastApi} name={copy.lastName} span="half">
          <Card entrance="none">
            <ProfileHeader
              defaultValue="online"
              description={copy.recipeNote}
              entrance="none"
              states={copy.recipeStates}
              title={copy.recipeTitle}
            />
          </Card>
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.withoutNote} title={copy.withoutTitle}>
        <SampleCase api={copy.plainApi} name={copy.plainName} span="half">
          <Card entrance="none">
            <ProfileHeader
              actions={ovenActions}
              description={copy.ovenNote}
              entrance="none"
              title={copy.ovenTitle}
            />
          </Card>
        </SampleCase>

        <SampleCase api={copy.detailApi} name={copy.detailName} span="half">
          <Card entrance="none">
            <ProfileHeader
              description={copy.invoiceNote}
              detail={copy.invoiceAmount}
              entrance="none"
              title={copy.invoiceTitle}
            />
          </Card>
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
