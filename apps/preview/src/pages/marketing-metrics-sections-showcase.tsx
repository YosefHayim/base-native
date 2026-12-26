import { MarketingMetricsSection } from 'base-native/marketing-metrics-sections'
import { useState } from 'react'

import copy from '@/copy/marketing-metrics-sections.json'
import { MarketingSheet, useSectionLooks } from '@/docs/marketing-sheet'

export function MarketingMetricsSectionsShowcase() {
  const [isLastQuarter, setIsLastQuarter] = useState(false)
  const sectionLooks = useSectionLooks()

  function showLastQuarter() {
    setIsLastQuarter(true)
  }

  function showThisQuarter() {
    setIsLastQuarter(false)
  }

  let quarter = copy.showcase.secondQuarter

  if (isLastQuarter) {
    quarter = copy.showcase.firstQuarter
  }

  return (
    <MarketingSheet isFlush>
      <MarketingMetricsSection
        copy={quarter}
        entrance="none"
        onPrimaryPress={showLastQuarter}
        onSecondaryPress={showThisQuarter}
        style={sectionLooks.section}
        variant="accentLine"
      />
    </MarketingSheet>
  )
}
