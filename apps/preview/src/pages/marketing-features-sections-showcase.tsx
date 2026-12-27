import { CrossFade } from 'base-native/cross-fade'
import { MarketingFeaturesSection } from 'base-native/marketing-features-sections'
import { useState } from 'react'

import copy from '@/copy/marketing-features-sections.json'
import { MarketingSheet, useSectionLooks } from '@/docs/marketing-sheet'

export function MarketingFeaturesSectionsShowcase() {
  const [isTrialStarted, setIsTrialStarted] = useState(false)
  const [isShowingAll, setIsShowingAll] = useState(false)
  const sectionLooks = useSectionLooks()

  function handlePrimaryPress() {
    setIsTrialStarted(isTrialStarted == false)
  }

  function handleSecondaryPress() {
    setIsShowingAll(isShowingAll == false)
  }

  let items = copy.showcase.items.slice(0, 4)
  let secondaryLabel = copy.showcase.showAll

  if (isShowingAll) {
    items = copy.showcase.items
    secondaryLabel = copy.showcase.showFewer
  }

  let primaryLabel = copy.showcase.startTrial

  if (isTrialStarted) {
    primaryLabel = copy.showcase.trialStarted
  }

  return (
    <MarketingSheet isFlush>
      <CrossFade name={String(isShowingAll)}>
        <MarketingFeaturesSection
          layout="simpleIcons01"
          entrance="none"
          eyebrow={copy.showcase.eyebrow}
          imageLabel=""
          integrationLabel=""
          integrations={null}
          items={items}
          mockupLabel=""
          onPrimaryPress={handlePrimaryPress}
          onSecondaryPress={handleSecondaryPress}
          primaryLabel={primaryLabel}
          secondaryLabel={secondaryLabel}
          style={sectionLooks.section}
          description={copy.showcase.description}
          tabs={null}
          title={copy.showcase.title}
        />
      </CrossFade>
    </MarketingSheet>
  )
}
