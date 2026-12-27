import { writeControlMetadata } from '@/docs/page-metadata'
import { SavingsJarPage } from '@/pages/savings-jar-page'

export function generateMetadata() {
  return writeControlMetadata('Savings jar', '/components/savings-jar')
}

export default function SavingsJarRoute() {
  return <SavingsJarPage />
}
