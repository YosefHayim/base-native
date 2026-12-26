import { MarketingHeaderNavigation } from 'base-native/marketing-header-navigations'
import { useState } from 'react'

import copy from '@/copy/marketing-header-navigations.json'
import { MarketingSheet, useSectionLooks } from '@/docs/marketing-sheet'

export function MarketingHeaderNavigationsShowcase() {
  const [isTrialStarted, setIsTrialStarted] = useState(false)
  const [isSignedIn, setIsSignedIn] = useState(false)

  const sectionLooks = useSectionLooks()

  function handlePrimaryPress() {
    setIsTrialStarted(isTrialStarted == false)
  }

  function handleSecondaryPress() {
    setIsSignedIn(isSignedIn == false)
  }

  let primaryAction = copy.showcase.primaryAction

  if (isTrialStarted) {
    primaryAction = copy.showcase.trialStarted
  }

  let secondaryAction = copy.showcase.secondaryAction

  if (isSignedIn) {
    secondaryAction = copy.showcase.signedIn
  }

  return (
    <MarketingSheet isFlush>
      <MarketingHeaderNavigation
        style={sectionLooks.bar}
        brand={copy.showcase.brand}
        design="twoColumn"
        entrance="none"
        groups={copy.showcase.groups}
        links={copy.showcase.links}
        onPrimaryPress={handlePrimaryPress}
        onSecondaryPress={handleSecondaryPress}
        primaryAction={primaryAction}
        secondaryAction={secondaryAction}
      />
    </MarketingSheet>
  )
}
