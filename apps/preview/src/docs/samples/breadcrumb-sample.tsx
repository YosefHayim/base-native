import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from 'base-native/breadcrumb'

import copy from '@/copy/breadcrumb.json'

import { FittedSample } from './sample-frame'

interface TrailStep {
  isLast: boolean
  label: string
  stepKey: string
}

export function BreadcrumbSample() {
  return (
    <FittedSample
      sampleHeight={breadcrumbSampleHeight}
      sampleWidth={breadcrumbSampleWidth}
    >
      <Breadcrumb entrance="none">
        <BreadcrumbList>{trailSteps.map(showTrailStep)}</BreadcrumbList>
      </Breadcrumb>
    </FittedSample>
  )
}

// Home, Components, and Breadcrumb, with two chevrons and the list gaps.
const breadcrumbSampleWidth = 240
const breadcrumbSampleHeight = 22

function showTrailStep(step: TrailStep) {
  const isLast = step.isLast

  if (isLast) {
    return (
      <BreadcrumbItem key={step.stepKey}>
        <BreadcrumbPage>{step.label}</BreadcrumbPage>
      </BreadcrumbItem>
    )
  }

  return (
    <BreadcrumbItem key={step.stepKey}>
      <BreadcrumbLink>{step.label}</BreadcrumbLink>
      <BreadcrumbSeparator />
    </BreadcrumbItem>
  )
}

const trailSteps: readonly TrailStep[] = [
  { isLast: false, label: copy.home, stepKey: 'home' },
  { isLast: false, label: copy.components, stepKey: 'components' },
  { isLast: true, label: copy.current, stepKey: 'current' },
]
