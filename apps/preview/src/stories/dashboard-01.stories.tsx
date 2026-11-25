import type { Meta, StoryObj } from '@storybook/react-native'
import { expect } from 'storybook/test'

import copy from '@/copy/dashboard-01.json'
import {
  AnalyticsDashboard,
  AnalyticsFourDashboard,
  AnalyticsThreeDashboard,
  AnalyticsTwoDashboard,
  BankDashboard,
  CardsDashboard,
  CardsTwoDashboard,
  CustomerDashboard,
  CustomerTwoDashboard,
  FinanceDashboard,
  FintechDashboard,
  OrganizationDashboard,
  OverviewDashboard,
  ProfileDashboard,
  SalesDashboard,
  SalesTwoDashboard,
  ShopDashboard,
  TrafficDashboard,
  VendorDashboard,
  WebsiteDashboard,
} from '@/pages/dashboard-01-preview'

const meta = {
  title: 'Morning desk',
  component: AnalyticsDashboard,
} satisfies Meta<typeof AnalyticsDashboard>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function pressTheSecondPage({ canvas, userEvent }: PlayStep) {
  const currentPage = canvas.getByLabelText(copy.titleCaption)

  await expect(currentPage).toHaveTextContent(copy.homePage)

  const reportsPage = canvas.getByRole('button', { name: copy.reportsPage })

  await userEvent.click(reportsPage)

  await expect(currentPage).toHaveTextContent(copy.reportsPage)
}

export const Analytics: Story = {
  play: pressTheSecondPage,
}

export const AnalyticsTwo: Story = {
  render: AnalyticsTwoDashboard,
}

export const AnalyticsThree: Story = {
  render: AnalyticsThreeDashboard,
}

export const AnalyticsFour: Story = {
  render: AnalyticsFourDashboard,
}

export const Traffic: Story = {
  render: TrafficDashboard,
}

export const Shop: Story = {
  render: ShopDashboard,
}

export const Customer: Story = {
  render: CustomerDashboard,
}

export const CustomerTwo: Story = {
  render: CustomerTwoDashboard,
}

export const Organization: Story = {
  render: OrganizationDashboard,
}

export const Vendor: Story = {
  render: VendorDashboard,
}

export const Sales: Story = {
  render: SalesDashboard,
}

export const SalesTwo: Story = {
  render: SalesTwoDashboard,
}

export const Finance: Story = {
  render: FinanceDashboard,
}

export const Bank: Story = {
  render: BankDashboard,
}

export const Cards: Story = {
  render: CardsDashboard,
}

export const CardsTwo: Story = {
  render: CardsTwoDashboard,
}

export const Fintech: Story = {
  render: FintechDashboard,
}

export const Website: Story = {
  render: WebsiteDashboard,
}

export const Overview: Story = {
  render: OverviewDashboard,
}

export const Profile: Story = {
  render: ProfileDashboard,
}
