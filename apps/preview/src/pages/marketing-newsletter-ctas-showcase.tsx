import { MarketingNewsletterCta } from 'base-native/marketing-newsletter-ctas'
import { View } from 'react-native'

import copy from '@/copy/marketing-newsletter-ctas.json'
import { MarketingSheet, useSectionLooks } from '@/docs/marketing-sheet'

export function MarketingNewsletterCtasShowcase() {
  const sectionLooks = useSectionLooks()

  return (
    <MarketingSheet isFlush>
      <View style={sectionLooks.padded}>
        <MarketingNewsletterCta
          entrance="none"
          layout="simpleCentered"
          words={copy.showcase.words}
        />
      </View>
    </MarketingSheet>
  )
}
