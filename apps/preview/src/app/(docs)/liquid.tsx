import copy from '@/copy/liquid.json'
import { writeTabTitle } from '@/docs/page-metadata'
import { LiquidScreen } from '@/pages/liquid/liquid-screen'

export function generateMetadata() {
  return {
    title: writeTabTitle(copy.title),
    description: copy.description,
  }
}

export default function LiquidRoute() {
  return <LiquidScreen />
}
