import { useSyncExternalStore } from 'react'
import { StyleSheet, View } from 'react-native'
import { Avatar, type PlanLook, type PlanState } from 'touchmade/avatar'
import { createDesign } from 'touchmade/design'
import { DesignProvider } from 'touchmade/design-provider'
import { banknotePlans } from 'touchmade/plan-banknote'
import { bezelPlans } from 'touchmade/plan-bezel'
import { eclipsePlans } from 'touchmade/plan-eclipse'
import { labelPlans } from 'touchmade/plan-label'
import { markPlans } from 'touchmade/plan-mark'
import { ringPlans } from 'touchmade/plan-ring'

import copy from '@/copy/avatar.json'
import { ExampleCase, ExampleGroup } from '@/docs/component-page/example-case'
import {
  readBuiltPageTheme,
  readThemeMode,
  subscribeToTheme,
} from '@/docs/theme/theme-document'

interface PayingPerson {
  name: string
  plan: string
}

const PAYING_PEOPLE: readonly PayingPerson[] = [
  { name: 'Maya Levin', plan: 'Plus' },
  { name: 'Omar Haddad', plan: 'Pro' },
  { name: 'Elena Rossi', plan: 'Team' },
  { name: 'Noa Kim', plan: 'Business' },
]

const PLAN_NAMES = PAYING_PEOPLE.map(function readPlan({ plan }) {
  return plan
})

interface PlanLookExample {
  look: PlanLook
  // As it stands in the code.
  written: string
  name: string
}

const PLAN_LOOKS: readonly PlanLookExample[] = [
  { look: eclipsePlans, written: 'eclipsePlans', name: copy.eclipseName },
  { look: bezelPlans, written: 'bezelPlans', name: copy.bezelName },
  { look: banknotePlans, written: 'banknotePlans', name: copy.banknoteName },
  { look: markPlans, written: 'markPlans', name: copy.markName },
  { look: ringPlans, written: 'ringPlans', name: copy.ringName },
  { look: labelPlans, written: 'labelPlans', name: copy.labelName },
]

const AVATAR_SIZES = ['sm', 'md', 'lg', 'xl'] as const
const OWN_PLAN_STATES: readonly PlanState[] = [
  'team',
  'trial',
  'paymentFailed',
  'ended',
]

function showPayingPerson({ name, plan }: PayingPerson) {
  return <Avatar entrance="none" key={plan} name={name} plan={plan} size="xl" />
}

interface PeopleWithPlansProps {
  look: PlanLook
}

// The outermost design colors the whole web page. This one repeats the docs' own
// colors, so the look stays inside its example.
function PeopleWithPlans({ look }: PeopleWithPlansProps) {
  const docsMode = useSyncExternalStore(
    subscribeToTheme,
    readThemeMode,
    readBuiltPageTheme,
  )
  const design = createDesign({ plans: { look, names: PLAN_NAMES } })

  return (
    <DesignProvider colorMode="system">
      <DesignProvider colorMode={docsMode} design={design}>
        <View style={styles.people}>{PAYING_PEOPLE.map(showPayingPerson)}</View>
      </DesignProvider>
    </DesignProvider>
  )
}

function showPlanLook({ look, written, name }: PlanLookExample) {
  return (
    <ExampleCase
      api={`plans: { look: ${written} }`}
      key={written}
      name={name}
      span="half"
    >
      <PeopleWithPlans look={look} />
    </ExampleCase>
  )
}

function showPlanSize(size: (typeof AVATAR_SIZES)[number]) {
  return (
    <Avatar
      entrance="none"
      key={size}
      name={copy.badgePerson}
      plan={copy.plan}
      planLook={eclipsePlans}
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
      planLook={eclipsePlans}
      planState={planState}
      size="xl"
    />
  )
}

export function AvatarPlanExamples() {
  return (
    <ExampleGroup note={copy.planNote} title={copy.planTitle}>
      {PLAN_LOOKS.map(showPlanLook)}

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
  // Room for what stands out of the circle.
  people: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 28,
  },
})
