import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { ToggleGroup, ToggleGroupItem } from 'touchmade/toggle-group'

import copy from '@/copy/dashboard-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { dashboardScreenPlayground } from '@/docs/playgrounds/dashboard-screen'
import { ScreenPhone } from '@/docs/screen-phone'
import { describeWords } from '@/docs/screen-words'

import { DashboardScreenPreview } from './dashboard-screen-preview'
import { StudioDashboard, type StudioLead } from './dashboard-screen-studio'

export function DashboardScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={dashboardScreenPlayground}
      previewPath="/preview/dashboard-screen"
      reference={{
        apiRows: [...copy.api, ...describeWords('DashboardWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ChooseWhatLeads />}
      title={copy.title}
    >
      <DashboardScreenPreview />
    </ComponentPage>
  )
}

// The same parts in another order, so the same screen is about something else.
function ChooseWhatLeads() {
  const [lead, setLead] = useState<StudioLead>('tasks')

  function chooseLead(nextLead: string) {
    if (nextLead == 'tasks' || nextLead == 'money' || nextLead == 'guests') {
      setLead(nextLead)
    }
  }

  return (
    <View style={looks.place}>
      <View accessibilityLabel={copy.leads} role="group">
        <ToggleGroup
          entrance="none"
          size="sm"
          type="single"
          value={lead}
          variant="outline"
          onValueChange={chooseLead}
        >
          <ToggleGroupItem value="tasks">{copy.leadTasks}</ToggleGroupItem>
          <ToggleGroupItem value="money">{copy.leadMoney}</ToggleGroupItem>
          <ToggleGroupItem value="guests">{copy.leadGuests}</ToggleGroupItem>
        </ToggleGroup>
      </View>

      <ScreenPhone hint={copy.hint}>
        <StudioDashboard lead={lead} />
      </ScreenPhone>
    </View>
  )
}

const looks = StyleSheet.create({
  place: {
    width: '100%',
    flex: 1,
    minHeight: 0,
    alignItems: 'center',
    gap: 12,
  },
})
