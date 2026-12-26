import { MarketingContentSection } from 'base-native/marketing-content-rich-text-sections'
import { useState } from 'react'

import copy from '@/copy/marketing-content-rich-text-sections.json'
import { flushSectionLook, MarketingSheet } from '@/docs/marketing-sheet'

export function MarketingContentRichTextSectionsShowcase() {
  const [isWeekViewOpened, setIsWeekViewOpened] = useState(false)

  function handlePrimaryPress() {
    setIsWeekViewOpened(isWeekViewOpened == false)
  }

  let primaryActionLabel = copy.showcase.primaryActionLabel

  if (isWeekViewOpened) {
    primaryActionLabel = copy.showcase.primaryActionPressed
  }

  const content = { ...copy.showcase, primaryActionLabel }

  return (
    <MarketingSheet>
      <MarketingContentSection
        content={content}
        entrance="none"
        onPrimaryPress={handlePrimaryPress}
        style={flushSectionLook}
        variant="simple05"
      />
    </MarketingSheet>
  )
}
