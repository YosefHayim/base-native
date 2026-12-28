import { StudioDashboard } from '@/pages/dashboard-screen-studio'

import { RowPhone } from './row-phone'

export function DashboardPhone() {
  return (
    <RowPhone device="android">
      <StudioDashboard lead="money" />
    </RowPhone>
  )
}
