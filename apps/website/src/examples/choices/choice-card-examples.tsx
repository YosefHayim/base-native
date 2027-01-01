import { StyleSheet } from 'react-native'
import { ChoiceCardGroup } from 'touchmade/choice-card'
import { Icon } from 'touchmade/icon'

import copy from '@/copy/choice-card.json'
import {
  ExampleBoard,
  ExampleCase,
  ExampleGroup,
} from '@/docs/component-page/example-case'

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

export function ChoiceCardExamples() {
  return (
    <ExampleBoard>
      <ExampleGroup note={copy.exampleNote} title={copy.exampleTitle}>
        <ExampleCase api={copy.gridApi} name={copy.gridName} span="third">
          <ChoiceCardGroup
            choices={deliveryChoices}
            defaultValue="courier"
            label={copy.gridLabel}
            layout="grid"
            style={styles.group}
          />
        </ExampleCase>
        <ExampleCase api={copy.manyApi} name={copy.manyName} span="third">
          <ChoiceCardGroup
            choices={reminderChoices}
            defaultValue={['email', 'text']}
            label={copy.manyLabel}
            style={styles.group}
            type="multiple"
          />
        </ExampleCase>
        <ExampleCase api={copy.blockedApi} name={copy.blockedName} span="third">
          <ChoiceCardGroup
            choices={roomChoices}
            defaultValue="garden"
            label={copy.blockedLabel}
            style={styles.group}
          />
        </ExampleCase>
      </ExampleGroup>
    </ExampleBoard>
  )
}

const styles = StyleSheet.create({
  group: {
    width: '100%',
    maxWidth: 280,
  },
})
