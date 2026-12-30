import { type ReactNode, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { design } from 'touchmade/design'
import {
  SectionFooter,
  type SectionFooterChange,
} from 'touchmade/section-footer'
import { Stepper } from 'touchmade/stepper'
import { Switch } from 'touchmade/switch'
import { Text } from 'touchmade/text'

import copy from '@/copy/section-footer.json'
import { ShowcaseSheet } from '@/docs/component-page/showcase-sheet'

interface BakePlan {
  country: number
  rye: number
  hasPreorders: boolean
}

const planBefore: BakePlan = { country: 24, rye: 12, hasPreorders: true }

export function SectionFooterShowcase() {
  const [savedPlan, setSavedPlan] = useState(planBefore)
  const [plan, setPlan] = useState(planBefore)
  const [note, setNote] = useState(copy.savedBefore)

  function changeCountry(country: number) {
    setPlan({ ...plan, country })
  }

  function changeRye(rye: number) {
    setPlan({ ...plan, rye })
  }

  function changePreorders(hasPreorders: boolean) {
    setPlan({ ...plan, hasPreorders })
  }

  function undoChanges(changeIds: readonly string[]) {
    const nextPlan = { ...plan }

    if (changeIds.includes('country')) {
      nextPlan.country = savedPlan.country
    }

    if (changeIds.includes('rye')) {
      nextPlan.rye = savedPlan.rye
    }

    if (changeIds.includes('preorders')) {
      nextPlan.hasPreorders = savedPlan.hasPreorders
    }

    setPlan(nextPlan)
  }

  async function savePlan() {
    await waitForServer()
    setSavedPlan(plan)
    setNote(copy.savedNow)
  }

  return (
    <ShowcaseSheet>
      <View style={styles.heading}>
        <Text accessibilityRole="header" style={styles.title}>
          {copy.bakeTitle}
        </Text>
        <Text style={styles.quiet}>{copy.bakeNote}</Text>
      </View>

      <View>
        <FormRow label={copy.country}>
          <Stepper
            entrance="none"
            max={60}
            onValueChange={changeCountry}
            value={plan.country}
          />
        </FormRow>

        <FormRow label={copy.rye}>
          <Stepper
            entrance="none"
            max={60}
            onValueChange={changeRye}
            value={plan.rye}
          />
        </FormRow>

        <FormRow label={copy.preorders}>
          <Switch
            checked={plan.hasPreorders}
            entrance="none"
            label={copy.preorders}
            onCheckedChange={changePreorders}
          />
        </FormRow>
      </View>

      <View style={styles.footerPlace}>
        <SectionFooter
          changes={listPlanChanges(savedPlan, plan)}
          entrance="none"
          note={note}
          onSave={savePlan}
          onUndo={undoChanges}
        />
      </View>
    </ShowcaseSheet>
  )
}

function FormRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      {children}
    </View>
  )
}

export function waitForServer() {
  return new Promise<void>(function answerSoon(resolve) {
    setTimeout(resolve, serverMilliseconds)
  })
}

function listPlanChanges(before: BakePlan, now: BakePlan) {
  const changes: SectionFooterChange[] = []

  if (now.country != before.country) {
    changes.push({
      id: 'country',
      label: copy.country,
      from: `${before.country}`,
      to: `${now.country}`,
    })
  }

  if (now.rye != before.rye) {
    changes.push({
      id: 'rye',
      label: copy.rye,
      from: `${before.rye}`,
      to: `${now.rye}`,
    })
  }

  if (now.hasPreorders != before.hasPreorders) {
    changes.push({
      id: 'preorders',
      label: copy.preorders,
      from: namePreorders(before.hasPreorders),
      to: namePreorders(now.hasPreorders),
    })
  }

  return changes
}

function namePreorders(hasPreorders: boolean) {
  if (hasPreorders) {
    return copy.open
  }

  return copy.closed
}

const serverMilliseconds = 900

const styles = StyleSheet.create({
  heading: {
    gap: 2,
  },
  title: {
    color: design.foreground,
    fontSize: 20,
    fontWeight: '600',
    letterSpacing: -0.4,
    lineHeight: 26,
  },
  quiet: {
    color: design.mutedForeground,
    fontSize: 14,
    lineHeight: 20,
  },
  row: {
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: design.border,
  },
  label: {
    flexShrink: 1,
    color: design.foreground,
    fontSize: 15,
  },
  // Room for the bar, so the sheet around it stands still.
  footerPlace: {
    height: 60,
    justifyContent: 'flex-end',
  },
})
