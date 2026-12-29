import { StudioDashboard } from '@/examples/screens/dashboard-screen-studio'

import { RowPhone } from './row-phone'

export function DashboardPhone() {
  return (
    <RowPhone device="android">
      <StudioDashboard lead="money" />
    </RowPhone>
  )
}
