import { ChoiceCardGroup } from 'base-native/choice-card'
import { Icon } from 'base-native/icon'
import { StyleSheet } from 'react-native'

import copy from '@/copy/choice-card.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

export const deliveryChoices = [
  {
    id: 'courier',
    title: copy.courierTitle,
    detail: copy.courierDetail,
    media: <Icon name="car" />,
  },
  {
    id: 'pickup',
    title: copy.pickupTitle,
    detail: copy.pickupDetail,
    media: <Icon name="bag" />,
  },
]

const reminderChoices = [
  { id: 'email', title: copy.emailTitle, description: copy.emailDescription },
  { id: 'text', title: copy.textTitle, description: copy.textDescription },
]

const roomChoices = [
  {
    id: 'garden',
    title: copy.gardenTitle,
    description: copy.gardenDescription,
  },
  {
    id: 'attic',
    title: copy.atticTitle,
    description: copy.atticDescription,
    disabled: true,
    disabledReason: copy.atticReason,
  },
]

export function ChoiceCardPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <SampleCase api={copy.gridApi} name={copy.gridName} span="third">
          <ChoiceCardGroup
            choices={deliveryChoices}
            defaultValue="courier"
            label={copy.gridLabel}
            layout="grid"
            style={looks.group}
          />
        </SampleCase>
        <SampleCase api={copy.manyApi} name={copy.manyName} span="third">
          <ChoiceCardGroup
            choices={reminderChoices}
            defaultValue={['email', 'text']}
            label={copy.manyLabel}
            style={looks.group}
            type="multiple"
          />
        </SampleCase>
        <SampleCase api={copy.blockedApi} name={copy.blockedName} span="third">
          <ChoiceCardGroup
            choices={roomChoices}
            defaultValue="garden"
            label={copy.blockedLabel}
            style={looks.group}
          />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  group: {
    width: '100%',
    maxWidth: 280,
  },
})
