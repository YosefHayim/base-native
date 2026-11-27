import { useState } from 'react'
import {
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  Text,
  View,
} from 'react-native'

import { Button } from './button'
import { Entrance, type EntrancePreset } from './entrance'
import { theme } from './theme'

export type LegalPage =
  | 'privacy'
  | 'terms'
  | 'cookies'
  | 'refunds'
  | 'accessibility'

export type LegalLayout =
  | 'indexed'
  | 'plain'
  | 'cards'
  | 'split'
  | 'banded'

export interface LegalSection {
  id: string
  title: string
  paragraphs: readonly string[]
  bullets: readonly string[]
}

export interface LegalDocument {
  badge: string
  title: string
  lead: string
  updatedLine: string
  indexTitle: string
  contactTitle: string
  contactLead: string
  contactAction: string
  sections: readonly LegalSection[]
}

export interface LegalCopy {
  brand: string
  navLinks: readonly string[]
  headerAction: string
  footerNote: string
  privacy: LegalDocument
  terms: LegalDocument
  cookies: LegalDocument
  refunds: LegalDocument
  accessibility: LegalDocument
}

export interface LegalScreenProps {
  copy: LegalCopy
  page: LegalPage
  entrance?: EntrancePreset
}

interface LegalNavProps {
  action: string
  brand: string
  entrance: EntrancePreset
  links: readonly string[]
}

interface LegalHeroProps {
  document: LegalDocument
  layout: LegalLayout
}

interface LegalIndexProps {
  currentSectionId: string
  document: LegalDocument
  layout: LegalLayout
  onPick(sectionId: string): void
}

interface LegalSectionProps {
  isActive: boolean
  layout: LegalLayout
  onPick(sectionId: string): void
  section: LegalSection
}

interface LegalContactProps {
  document: LegalDocument
  entrance: EntrancePreset
}

interface LegalFooterProps {
  note: string
}

function showParagraph(paragraph: string) {
  return (
    <Text key={paragraph} style={looks.paragraph}>
      {paragraph}
    </Text>
  )
}

function showBullet(bullet: string) {
  return (
    <View key={bullet} style={looks.bulletRow}>
      <View style={looks.bullet} />
      <Text style={looks.bulletText}>{bullet}</Text>
    </View>
  )
}

function LegalNav({ action, brand, entrance, links }: LegalNavProps) {
  function showLink(link: string) {
    return (
      <Text key={link} style={looks.navLink}>
        {link}
      </Text>
    )
  }

  return (
    <View style={looks.nav}>
      <Text style={looks.brand}>{brand}</Text>

      <View style={looks.navLinks}>{links.map(showLink)}</View>

      <Button
        entrance={entrance}
        label={action}
        size="small"
        variant="outline"
      />
    </View>
  )
}

function LegalHero({ document, layout }: LegalHeroProps) {
  const heroLook = pickHeroLook(layout)

  return (
    <View style={heroLook}>
      <Text style={looks.badge}>{document.badge}</Text>

      <Text accessibilityRole="header" style={looks.heroTitle}>
        {document.title}
      </Text>

      <Text style={looks.heroLead}>{document.lead}</Text>

      <Text style={looks.updatedLine}>{document.updatedLine}</Text>
    </View>
  )
}

function LegalIndex({
  currentSectionId,
  document,
  layout,
  onPick,
}: LegalIndexProps) {
  function showEntry(section: LegalSection) {
    const isActive = section.id == currentSectionId

    function handlePick() {
      onPick(section.id)
    }

    function pickFaceLook({ pressed }: PressableStateCallbackType) {
      return pickIndexEntryLook(isActive, pressed)
    }

    return (
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected: isActive }}
        key={section.id}
        onPress={handlePick}
        style={pickFaceLook}
      >
        <Text style={pickIndexLabelLook(isActive)}>{section.title}</Text>
      </Pressable>
    )
  }

  return (
    <View style={pickIndexLook(layout)}>
      <Text style={looks.indexTitle}>{document.indexTitle}</Text>

      {document.sections.map(showEntry)}
    </View>
  )
}

function LegalSectionBlock({
  isActive,
  layout,
  onPick,
  section,
}: LegalSectionProps) {
  const sectionLook = pickSectionLook(layout, isActive)

  function handlePick() {
    onPick(section.id)
  }

  function pickTitleLook({ pressed }: PressableStateCallbackType) {
    return pickSectionTitleLook(isActive, pressed)
  }

  return (
    <View style={sectionLook}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected: isActive }}
        onPress={handlePick}
        style={looks.sectionHead}
      >
        <Text style={pickTitleLook}>{section.title}</Text>
      </Pressable>

      {section.paragraphs.map(showParagraph)}
      {section.bullets.map(showBullet)}
    </View>
  )
}

function LegalContact({ document, entrance }: LegalContactProps) {
  return (
    <View style={looks.contact}>
      <Text accessibilityRole="header" style={looks.contactTitle}>
        {document.contactTitle}
      </Text>

      <Text style={looks.contactLead}>{document.contactLead}</Text>

      <Button
        entrance={entrance}
        label={document.contactAction}
        size="small"
      />
    </View>
  )
}

function LegalFooter({ note }: LegalFooterProps) {
  return (
    <View style={looks.footer}>
      <Text style={looks.footerLine}>{note}</Text>
    </View>
  )
}

export function LegalScreen({
  copy,
  page,
  entrance = 'rise',
}: LegalScreenProps) {
  const document = readLegalDocument(copy, page)
  const layout = pickLegalLayout(page)
  const [pickedSectionId, setPickedSectionId] = useState('')
  const currentSectionId = readCurrentLegalSectionId(
    document.sections,
    pickedSectionId,
  )

  function handlePickSection(sectionId: string) {
    setPickedSectionId(sectionId)
  }

  function showSection(section: LegalSection) {
    const isActive = section.id == currentSectionId

    return (
      <LegalSectionBlock
        isActive={isActive}
        key={section.id}
        layout={layout}
        onPick={handlePickSection}
        section={section}
      />
    )
  }

  return (
    <Entrance preset={entrance} style={looks.screen}>
      <View style={looks.page}>
        <LegalNav
          action={copy.headerAction}
          brand={copy.brand}
          entrance={entrance}
          links={copy.navLinks}
        />

        <LegalHero document={document} layout={layout} />

        <View style={pickBodyLook(layout)}>
          {layoutShowsIndex(layout) && (
            <LegalIndex
              currentSectionId={currentSectionId}
              document={document}
              layout={layout}
              onPick={handlePickSection}
            />
          )}

          <View style={pickSectionsLook(layout)}>
            {document.sections.map(showSection)}
          </View>
        </View>

        <LegalContact document={document} entrance={entrance} />

        <LegalFooter note={copy.footerNote} />
      </View>
    </Entrance>
  )
}

const looks = StyleSheet.create({
  screen: {
    alignSelf: 'stretch',
    backgroundColor: theme.background,
    width: '100%',
  },
  page: {
    alignSelf: 'stretch',
    gap: 28,
    padding: theme.dialogPadding,
    width: '100%',
  },
  nav: {
    alignItems: 'center',
    borderBottomColor: theme.border,
    borderBottomWidth: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.actionGap,
    justifyContent: 'space-between',
    paddingBottom: theme.actionGap,
  },
  brand: {
    color: theme.foreground,
    fontSize: theme.bodySize,
    fontWeight: '600',
  },
  navLinks: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.dialogGap,
  },
  navLink: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  heroIndexed: {
    gap: theme.captionGap,
    paddingVertical: theme.dialogGap,
  },
  heroPlain: {
    gap: theme.captionGap,
    paddingTop: theme.actionGap,
  },
  heroCards: {
    gap: theme.captionGap,
    paddingVertical: theme.dialogGap,
  },
  heroSplit: {
    gap: theme.captionGap,
    paddingVertical: theme.dialogGap,
  },
  heroBanded: {
    backgroundColor: theme.secondary,
    borderRadius: theme.radiusLarge,
    gap: theme.captionGap,
    padding: theme.dialogPadding,
  },
  badge: {
    alignSelf: 'flex-start',
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    fontWeight: '600',
    letterSpacing: 0.4,
  },
  heroTitle: {
    color: theme.foreground,
    fontSize: theme.pageTitleSize,
    fontWeight: '600',
  },
  heroLead: {
    color: theme.mutedForeground,
    fontSize: theme.bodySize,
    lineHeight: 24,
  },
  updatedLine: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  bodyStack: {
    alignSelf: 'stretch',
    flexDirection: 'column',
    gap: theme.dialogGap,
    width: '100%',
  },
  bodyPlain: {
    alignSelf: 'stretch',
    flexDirection: 'column',
    gap: theme.captionGap,
    maxWidth: 640,
    width: '100%',
  },
  bodyCards: {
    alignSelf: 'stretch',
    flexDirection: 'column',
    gap: theme.actionGap,
    width: '100%',
  },
  bodySplit: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.dialogGap,
    width: '100%',
  },
  bodyBanded: {
    alignSelf: 'stretch',
    flexDirection: 'column',
    gap: theme.actionGap,
    width: '100%',
  },
  sectionsColumn: {
    flexGrow: 1,
    flexShrink: 1,
    gap: theme.dialogGap,
  },
  sectionsCards: {
    flexGrow: 1,
    flexShrink: 1,
    gap: theme.actionGap,
  },
  sectionsSplit: {
    flexGrow: 1,
    flexShrink: 1,
    gap: theme.actionGap,
    minWidth: 280,
  },
  sectionsBanded: {
    flexGrow: 1,
    flexShrink: 1,
    gap: theme.actionGap,
  },
  indexPanel: {
    backgroundColor: theme.secondary,
    borderRadius: theme.radiusLarge,
    gap: theme.actionGap,
    padding: theme.dialogPadding,
    width: '100%',
  },
  indexRail: {
    backgroundColor: theme.secondary,
    borderRadius: theme.radiusLarge,
    gap: theme.actionGap,
    maxWidth: 220,
    padding: theme.dialogPadding,
    width: '100%',
  },
  indexStrip: {
    backgroundColor: theme.secondary,
    borderRadius: theme.radiusLarge,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.actionGap,
    padding: theme.actionGap,
    width: '100%',
  },
  indexEntry: {
    borderRadius: theme.radiusMedium,
    paddingHorizontal: theme.actionGap,
    paddingVertical: theme.captionGap,
  },
  indexEntryActive: {
    backgroundColor: theme.background,
  },
  indexEntryPressed: {
    backgroundColor: theme.accent,
  },
  indexTitle: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '600',
  },
  indexLabel: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  indexLabelActive: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '600',
  },
  section: {
    gap: theme.actionGap,
    paddingVertical: theme.actionGap,
  },
  sectionIndexed: {
    borderBottomColor: theme.border,
    borderBottomWidth: 1,
  },
  sectionPlain: {
    borderBottomColor: theme.border,
    borderBottomWidth: 1,
  },
  sectionCard: {
    backgroundColor: theme.card,
    borderColor: theme.border,
    borderRadius: theme.radiusLarge,
    borderWidth: 1,
    padding: theme.dialogPadding,
  },
  sectionSplit: {
    borderBottomColor: theme.border,
    borderBottomWidth: 1,
  },
  sectionBand: {
    backgroundColor: theme.secondary,
    borderRadius: theme.radiusLarge,
    padding: theme.dialogPadding,
  },
  sectionActive: {
    borderLeftColor: theme.primary,
    borderLeftWidth: 3,
    paddingLeft: theme.actionGap,
  },
  sectionHead: {
    alignItems: 'flex-start',
  },
  sectionTitle: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '600',
  },
  sectionTitleActive: {
    color: theme.primary,
  },
  sectionTitlePressed: {
    opacity: theme.disabledOpacity,
  },
  paragraph: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    lineHeight: 20,
  },
  bulletRow: {
    flexDirection: 'row',
    gap: theme.actionGap,
  },
  bullet: {
    backgroundColor: theme.ring,
    borderRadius: 3,
    height: 6,
    marginTop: 7,
    width: 6,
  },
  bulletText: {
    color: theme.mutedForeground,
    flexShrink: 1,
    fontSize: theme.labelSize,
    lineHeight: 20,
  },
  contact: {
    backgroundColor: theme.secondary,
    borderRadius: theme.radiusLarge,
    gap: theme.actionGap,
    padding: theme.dialogPadding,
  },
  contactTitle: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '600',
  },
  contactLead: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    lineHeight: 20,
  },
  footer: {
    borderTopColor: theme.border,
    borderTopWidth: 1,
    paddingTop: theme.actionGap,
  },
  footerLine: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})

function readLegalDocument(copy: LegalCopy, page: LegalPage): LegalDocument {
  switch (page) {
    case 'privacy':
      return copy.privacy

    case 'terms':
      return copy.terms

    case 'cookies':
      return copy.cookies

    case 'refunds':
      return copy.refunds

    case 'accessibility':
      return copy.accessibility
  }
}

export function pickLegalLayout(page: LegalPage): LegalLayout {
  switch (page) {
    case 'privacy':
      return 'indexed'

    case 'terms':
      return 'plain'

    case 'cookies':
      return 'cards'

    case 'refunds':
      return 'split'

    case 'accessibility':
      return 'banded'
  }
}

function readSectionId(section: LegalSection): string {
  return section.id
}

export function listLegalSectionIds(
  sections: readonly LegalSection[],
): readonly string[] {
  return sections.map(readSectionId)
}

export function readCurrentLegalSectionId(
  sections: readonly LegalSection[],
  activeSectionId: string,
): string {
  const sectionIds = listLegalSectionIds(sections)
  const firstSectionId = sectionIds[0]

  if (firstSectionId == null) {
    throw new Error('Legal page needs at least one section')
  }

  const isActivePresent = sectionIds.includes(activeSectionId)

  if (isActivePresent) {
    return activeSectionId
  }

  return firstSectionId
}

function layoutShowsIndex(layout: LegalLayout): boolean {
  switch (layout) {
    case 'indexed':
    case 'split':
    case 'banded':
      return true

    case 'plain':
    case 'cards':
      return false
  }
}

function pickHeroLook(layout: LegalLayout) {
  switch (layout) {
    case 'indexed':
      return looks.heroIndexed

    case 'plain':
      return looks.heroPlain

    case 'cards':
      return looks.heroCards

    case 'split':
      return looks.heroSplit

    case 'banded':
      return looks.heroBanded
  }
}

function pickBodyLook(layout: LegalLayout) {
  switch (layout) {
    case 'indexed':
      return looks.bodyStack

    case 'plain':
      return looks.bodyPlain

    case 'cards':
      return looks.bodyCards

    case 'split':
      return looks.bodySplit

    case 'banded':
      return looks.bodyBanded
  }
}

function pickSectionsLook(layout: LegalLayout) {
  switch (layout) {
    case 'indexed':
    case 'split':
      return looks.sectionsColumn

    case 'plain':
      return looks.sectionsSplit

    case 'cards':
      return looks.sectionsCards

    case 'banded':
      return looks.sectionsBanded
  }
}

function pickIndexLook(layout: LegalLayout) {
  switch (layout) {
    case 'indexed':
      return looks.indexPanel

    case 'split':
      return looks.indexRail

    case 'banded':
      return looks.indexStrip

    case 'plain':
    case 'cards':
      return looks.indexPanel
  }
}

function pickIndexEntryLook(isActive: boolean, pressed: boolean) {
  if (isActive) {
    return [looks.indexEntry, looks.indexEntryActive]
  }

  if (pressed) {
    return [looks.indexEntry, looks.indexEntryPressed]
  }

  return looks.indexEntry
}

function pickIndexLabelLook(isActive: boolean) {
  if (isActive) {
    return looks.indexLabelActive
  }

  return looks.indexLabel
}

function pickSectionLook(layout: LegalLayout, isActive: boolean) {
  const baseLook = pickBaseSectionLook(layout)

  if (isActive) {
    return [baseLook, looks.sectionActive]
  }

  return baseLook
}

function pickBaseSectionLook(layout: LegalLayout) {
  switch (layout) {
    case 'indexed':
      return looks.sectionIndexed

    case 'plain':
      return looks.sectionPlain

    case 'cards':
      return looks.sectionCard

    case 'split':
      return looks.sectionSplit

    case 'banded':
      return looks.sectionBand
  }
}

function pickSectionTitleLook(isActive: boolean, pressed: boolean) {
  if (isActive) {
    return looks.sectionTitleActive
  }

  if (pressed) {
    return looks.sectionTitlePressed
  }

  return looks.sectionTitle
}
