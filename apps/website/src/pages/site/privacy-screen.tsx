import { StyleSheet } from 'react-native'
import { design } from 'touchmade/design'

import { isAssistantReady } from '@/assistant/settings'
import { CookieSettingsLink } from '@/consent/cookie-settings-link'
import { docsColors } from '@/docs/theme/docs-colors'
import { LegalLinks } from '@/legal/links'
import { LegalPage } from '@/legal/page'
import { LegalPoints, type NamedText } from '@/legal/points'
import { LegalSection } from '@/legal/section'
import { Seller } from '@/legal/seller'
import { isOnSale } from '@/sale/checkout-link'
import { buyingPrivacy, readPrivacyCopy } from '@/sale/legal-copy'
import { SUPPORT_PAGE } from '@/support/support-page'

import {
  assistantLinks,
  buyingLinks,
  countingLinks,
  hostingLinks,
  pageTotalsLinks,
  pictureLinks,
  rightsLinks,
} from './privacy-links'

const copy = readPrivacyCopy(isOnSale)

// Says only what the website really does. Whoever adds something that keeps or
// sends data changes privacy.json in the same step.
export function PrivacyScreen() {
  const { responsible, counting, pageTotals, keeping, waitingList } = copy
  const { assistant, hosting, pictures, rights } = copy

  return (
    <LegalPage copy={copy}>
      <LegalSection line={responsible.line} title={responsible.title}>
        <Seller />
      </LegalSection>

      <LegalSection line={counting.line} title={counting.title}>
        <CookieSettingsLink
          hoveredStyle={styles.hovered}
          labelStyle={styles.settingsLabel}
          style={styles.settings}
        />
        <LegalPoints points={counting.points} />
        <LegalLinks links={countingLinks} />
      </LegalSection>

      <LegalSection line={pageTotals.line} title={pageTotals.title}>
        <LegalPoints points={pageTotals.points} />
        <LegalLinks links={pageTotalsLinks} />
      </LegalSection>

      <LegalSection line={keeping.line} title={keeping.title}>
        <LegalPoints points={listNotesInBrowser()} />
      </LegalSection>

      <LegalSection line={waitingList.line} title={waitingList.title}>
        <LegalPoints points={waitingList.points} />
      </LegalSection>

      {isOnSale && (
        <LegalSection line={buyingPrivacy.line} title={buyingPrivacy.title}>
          <LegalPoints points={buyingPrivacy.points} />
          <LegalLinks links={buyingLinks} />
        </LegalSection>
      )}

      {isAssistantReady && (
        <LegalSection line={assistant.line} title={assistant.title}>
          <LegalPoints points={assistant.points} />
          <LegalLinks links={assistantLinks} />
        </LegalSection>
      )}

      <LegalSection line={hosting.line} title={hosting.title}>
        <LegalPoints points={hosting.points} />
        <LegalLinks links={hostingLinks} />
      </LegalSection>

      <LegalSection line={pictures.line} title={pictures.title}>
        <LegalLinks links={pictureLinks} />
      </LegalSection>

      <LegalSection line={rights.line} title={rights.title}>
        <LegalPoints points={rights.points} />
        <LegalLinks links={rightsLinks} />
      </LegalSection>
    </LegalPage>
  )
}

// Without a page for support nobody is asked, so there is no note about it.
function listNotesInBrowser(): readonly NamedText[] {
  if (SUPPORT_PAGE == '') {
    return copy.keeping.points
  }

  return [...copy.keeping.points, copy.keeping.supportPoint]
}

const styles = StyleSheet.create({
  settings: {
    height: 44,
    alignSelf: 'flex-start',
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 12,
    borderCurve: 'continuous',
  },
  settingsLabel: {
    color: design.foreground,
    fontSize: 15,
    fontWeight: '500',
    lineHeight: 20,
  },
  hovered: {
    opacity: 0.6,
  },
})
