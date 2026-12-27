import { writeControlMetadata } from '@/docs/page-metadata'
import { StepperPage } from '@/pages/stepper-page'

export function generateMetadata() {
  return writeControlMetadata('Stepper', '/components/stepper')
}

export default function StepperRoute() {
  return <StepperPage />
}
