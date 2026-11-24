import type { Meta, StoryObj } from '@storybook/react-native'
import { HeaderDashboard } from 'base-native/dashboard-02'
import { expect } from 'storybook/test'

import copy from '@/copy/dashboard-02.json'
import {
  analyticsBoard,
  analyticsFourBoard,
  analyticsThreeBoard,
  analyticsTwoBoard,
  bankBoard,
  cardsBoard,
  cardsTwoBoard,
  customerBoard,
  customerTwoBoard,
  financeBoard,
  fintechBoard,
  organizationBoard,
  overviewBoard,
  profileBoard,
  salesBoard,
  salesTwoBoard,
  shopBoard,
  trafficBoard,
  vendorBoard,
  websiteBoard,
} from '@/pages/dashboard-02-preview'

function AnalyticsStory() {
  return <HeaderDashboard {...analyticsBoard} />
}

function AnalyticsTwoStory() {
  return <HeaderDashboard {...analyticsTwoBoard} />
}

function AnalyticsThreeStory() {
  return <HeaderDashboard {...analyticsThreeBoard} />
}

function AnalyticsFourStory() {
  return <HeaderDashboard {...analyticsFourBoard} />
}

function TrafficStory() {
  return <HeaderDashboard {...trafficBoard} />
}

function ShopStory() {
  return <HeaderDashboard {...shopBoard} />
}

function CustomerStory() {
  return <HeaderDashboard {...customerBoard} />
}

function CustomerTwoStory() {
  return <HeaderDashboard {...customerTwoBoard} />
}

function OrganizationStory() {
  return <HeaderDashboard {...organizationBoard} />
}

function VendorStory() {
  return <HeaderDashboard {...vendorBoard} />
}

function SalesStory() {
  return <HeaderDashboard {...salesBoard} />
}

function SalesTwoStory() {
  return <HeaderDashboard {...salesTwoBoard} />
}

function FinanceStory() {
  return <HeaderDashboard {...financeBoard} />
}

function BankStory() {
  return <HeaderDashboard {...bankBoard} />
}

function CardsStory() {
  return <HeaderDashboard {...cardsBoard} />
}

function CardsTwoStory() {
  return <HeaderDashboard {...cardsTwoBoard} />
}

function FintechStory() {
  return <HeaderDashboard {...fintechBoard} />
}

function WebsiteStory() {
  return <HeaderDashboard {...websiteBoard} />
}

function OverviewStory() {
  return <HeaderDashboard {...overviewBoard} />
}

function ProfileStory() {
  return <HeaderDashboard {...profileBoard} />
}

const meta = {
  title: 'Header dashboards',
  component: AnalyticsStory,
} satisfies Meta<typeof AnalyticsStory>

export default meta

type Story = StoryObj<typeof meta>

type PlayStep = Parameters<NonNullable<Story['play']>>[0]

async function pressTheSecondPage({ canvas, userEvent }: PlayStep) {
  const mainTitle = canvas.getByLabelText(copy.mainTitle)

  await expect(mainTitle).toHaveTextContent(copy.analyticsPage)

  const pathsLink = canvas.getByRole('link', { name: copy.trafficPage })

  await userEvent.click(pathsLink)

  await expect(mainTitle).toHaveTextContent(copy.trafficPage)
}

export const Analytics: Story = {
  play: pressTheSecondPage,
}

export const AnalyticsTwo: Story = {
  render: AnalyticsTwoStory,
}

export const AnalyticsThree: Story = {
  render: AnalyticsThreeStory,
}

export const AnalyticsFour: Story = {
  render: AnalyticsFourStory,
}

export const Traffic: Story = {
  render: TrafficStory,
}

export const Shop: Story = {
  render: ShopStory,
}

export const Customer: Story = {
  render: CustomerStory,
}

export const CustomerTwo: Story = {
  render: CustomerTwoStory,
}

export const Organization: Story = {
  render: OrganizationStory,
}

export const Vendor: Story = {
  render: VendorStory,
}

export const Sales: Story = {
  render: SalesStory,
}

export const SalesTwo: Story = {
  render: SalesTwoStory,
}

export const Finance: Story = {
  render: FinanceStory,
}

export const Bank: Story = {
  render: BankStory,
}

export const Cards: Story = {
  render: CardsStory,
}

export const CardsTwo: Story = {
  render: CardsTwoStory,
}

export const Fintech: Story = {
  render: FintechStory,
}

export const Website: Story = {
  render: WebsiteStory,
}

export const Overview: Story = {
  render: OverviewStory,
}

export const Profile: Story = {
  render: ProfileStory,
}
