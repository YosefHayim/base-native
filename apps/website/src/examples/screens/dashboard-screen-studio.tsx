import type { ComponentProps } from 'react'
import { Pressable, StyleSheet } from 'react-native'
import { type DashboardPart, DashboardScreen } from 'touchmade/dashboard-screen'
import { ScreenPicture } from 'touchmade/parts/screen-picture'
import { ScreenRow } from 'touchmade/screen-row'

import copy from '@/copy/dashboard-screen.json'
import { exampleApp } from '@/docs/example-apps/example-app'
import { facesByName } from '@/docs/example-apps/example-people'

export type StudioLead = 'tasks' | 'money' | 'guests'

type DashboardSettings = ComponentProps<typeof DashboardScreen>

interface StudioDashboardProps extends Partial<DashboardSettings> {
  lead: StudioLead
}

// The morning of a small pottery studio, on Tuesday 12 January 2027.
export function StudioDashboard({
  lead,
  ...ownSettings
}: StudioDashboardProps) {
  return (
    <DashboardScreen
      action={<ProfileButton />}
      greeting={copy.greeting}
      parts={listStudioParts(lead)}
      updatedAt={copy.updatedAt}
      onTaskDone={exampleApp.opensAnotherScreen}
      {...ownSettings}
    />
  )
}

// The same four parts. Their order decides what the screen is about.
export function listStudioParts(lead: StudioLead): DashboardPart[] {
  switch (lead) {
    case 'tasks':
      return [tasks, numbers, sales, classes]

    case 'money':
      return [sales, numbers, tasks]

    case 'guests':
      return [numbers, sales, classes, tasks]
  }
}

const tasks: DashboardPart = {
  kind: 'tasks',
  id: 'tasks',
  title: copy.tasksTitle,
  tasks: copy.tasks.map(function openInTheApp(task) {
    return { ...task, onPress: exampleApp.opensAnotherScreen }
  }),
}

const numbers: DashboardPart = {
  kind: 'numbers',
  id: 'numbers',
  numbers: copy.numbers.map(function showNumber(number) {
    return {
      id: number.id,
      label: number.label,
      amount: number.amount,
      change: { line: number.changeLine, trend: readTrend(number.trend) },
      history: number.history,
    }
  }),
}

export const sales: DashboardPart = {
  kind: 'chart',
  id: 'sales',
  title: copy.salesTitle,
  type: 'line',
  formatValue: writeEuros,
  formatTick: writeShortEuros,
  periods: copy.sales.map(function showPeriod(period) {
    return {
      id: period.id,
      label: period.label,
      title: period.title,
      amount: period.amount,
      change: { line: period.changeLine, trend: readTrend(period.trend) },
      series: period.series,
    }
  }),
}

const classes: DashboardPart = {
  kind: 'own',
  id: 'classes',
  title: copy.classesTitle,
  children: <ClassesToday />,
}

function ClassesToday() {
  return copy.classes.map(function showClass({ id, title, line, value }) {
    return (
      <ScreenRow
        key={id}
        line={line}
        style={styles.studioClass}
        title={title}
        value={value}
        onPress={exampleApp.opensAnotherScreen}
      />
    )
  })
}

function readTrend(trend: string): 'up' | 'down' {
  if (trend == 'down') {
    return 'down'
  }

  return 'up'
}

function writeEuros(amount: number): string {
  return `€${amount.toLocaleString('en-US')}`
}

// 5,700 is €5.7k and 11,400 is €11k, which fit beside a chart on a phone.
function writeShortEuros(amount: number): string {
  if (amount < 1000) {
    return `€${amount}`
  }

  if (amount >= 10_000) {
    return `€${Math.round(amount / 1000)}k`
  }

  const thousands = Math.round(amount / 100) / 10

  return `€${thousands}k`
}

function ProfileButton() {
  return (
    <Pressable
      accessibilityLabel={copy.profile}
      accessibilityRole="button"
      style={styles.profile}
    >
      <ScreenPicture
        name={copy.person}
        person={facesByName[copy.person]}
        side={40}
      />
    </Pressable>
  )
}

const styles = StyleSheet.create({
  profile: {
    width: 44,
    height: 44,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  studioClass: {
    minHeight: 64,
  },
})
