import { StyleSheet, View } from 'react-native'
import {
  Avatar,
  type PlanForm,
  type PlanShape,
  type PlanState,
} from 'touchmade/avatar'

import copy from '@/copy/avatar.json'
import { ExampleCase, ExampleGroup } from '@/docs/component-page/example-case'

interface PayingPerson {
  name: string
  plan: string
  planShape: PlanShape
}

const PAYING_PEOPLE: readonly PayingPerson[] = [
  { name: 'Maya Levin', plan: 'Pro', planShape: 'gem' },
  { name: 'Omar Haddad', plan: 'Team', planShape: 'star' },
  { name: 'Elena Rossi', plan: 'Business', planShape: 'crown' },
  { name: 'Noa Kim', plan: 'Plus', planShape: 'bolt' },
]

const PLAN_FORMS: readonly PlanForm[] = ['mark', 'ring', 'label']
const AVATAR_SIZES = ['sm', 'md', 'lg', 'xl'] as const
const OWN_PLAN_STATES: readonly PlanState[] = [
  'team',
  'trial',
  'paymentFailed',
  'ended',
]

function showPlanForm(planForm: PlanForm) {
  return (
    <Avatar
      entrance="none"
      key={planForm}
      name="Maya Levin"
      plan={copy.plan}
      planForm={planForm}
      size="xl"
    />
  )
}

function showPlanShape({ name, plan, planShape }: PayingPerson) {
  return (
    <Avatar
      entrance="none"
      key={planShape}
      name={name}
      plan={plan}
      planShape={planShape}
      size="lg"
    />
  )
}

function showPlanSize(size: (typeof AVATAR_SIZES)[number]) {
  return (
    <Avatar
      entrance="none"
      key={size}
      name={copy.badgePerson}
      plan={copy.plan}
      planShape="star"
      presence="online"
      size={size}
    />
  )
}

function showOwnPlanState(planState: PlanState) {
  return (
    <Avatar
      entrance="none"
      key={planState}
      name="Noa Kim"
      ownPicture
      plan={copy.plan}
      planState={planState}
      size="lg"
    />
  )
}

export function AvatarPlanExamples() {
  return (
    <ExampleGroup note={copy.planNote} title={copy.planTitle}>
      <ExampleCase
        api={copy.planFormsApi}
        name={copy.planFormsName}
        span="half"
      >
        <View style={styles.people}>{PLAN_FORMS.map(showPlanForm)}</View>
      </ExampleCase>

      <ExampleCase
        api={copy.planShapesApi}
        name={copy.planShapesName}
        span="half"
      >
        <View style={styles.people}>{PAYING_PEOPLE.map(showPlanShape)}</View>
      </ExampleCase>

      <ExampleCase
        api={copy.planSizesApi}
        name={copy.planSizesName}
        span="half"
      >
        <View style={styles.people}>{AVATAR_SIZES.map(showPlanSize)}</View>
      </ExampleCase>

      <ExampleCase
        api={copy.planStatesApi}
        name={copy.planStatesName}
        span="half"
      >
        <View style={styles.people}>
          {OWN_PLAN_STATES.map(showOwnPlanState)}
        </View>
      </ExampleCase>
    </ExampleGroup>
  )
}

const styles = StyleSheet.create({
  // Room for a mark or a label that stands out of the circle.
  people: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
})
