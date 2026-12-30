import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { ToggleGroup, ToggleGroupItem } from 'touchmade/toggle-group'

import copy from '@/copy/dashboard-screen.json'
import { ScreenPhone } from '@/docs/stages/screen-phone'
import {
  StudioDashboard,
  type StudioLead,
} from '@/examples/screens/dashboard-screen-studio'

// The same parts in another order, so the same screen is about something else.
export function DashboardScreenShowcase() {
  const [lead, setLead] = useState<StudioLead>('tasks')

  function chooseLead(nextLead: string) {
    if (nextLead == 'tasks' || nextLead == 'money' || nextLead == 'guests') {
      setLead(nextLead)
    }
  }

  return (
    <View style={styles.place}>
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

const styles = StyleSheet.create({
  place: {
    width: '100%',
    flex: 1,
    minHeight: 0,
    alignItems: 'center',
    gap: 12,
  },
})
