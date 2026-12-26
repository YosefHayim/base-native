import { MarketingCtaSections } from 'base-native/marketing-cta-sections'
import { useState } from 'react'

import copy from '@/copy/marketing-cta-sections.json'
import { MarketingSheet, useSectionLooks } from '@/docs/marketing-sheet'

export function MarketingCtaSectionsShowcase() {
  const [isWorkspaceCreated, setIsWorkspaceCreated] = useState(false)
  const [isWalkthroughBooked, setIsWalkthroughBooked] = useState(false)
  const sectionLooks = useSectionLooks()

  function handlePrimaryPress() {
    setIsWorkspaceCreated(isWorkspaceCreated == false)
  }

  function handleSecondaryPress() {
    setIsWalkthroughBooked(isWalkthroughBooked == false)
  }

  const content = { ...copy.showcase.content }

  if (isWorkspaceCreated) {
    content.primaryLabel = copy.showcase.workspaceCreated
  }

  if (isWalkthroughBooked) {
    content.secondaryLabel = copy.showcase.walkthroughBooked
  }

  return (
    <MarketingSheet isFlush>
      <MarketingCtaSections
        content={content}
        design="simpleCentered"
        entrance="none"
        onPrimaryPress={handlePrimaryPress}
        onSecondaryPress={handleSecondaryPress}
        style={sectionLooks.section}
      />
    </MarketingSheet>
  )
}
