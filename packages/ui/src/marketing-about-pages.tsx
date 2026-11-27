import type { ReactNode } from 'react'
import { StyleSheet, Text, View } from 'react-native'

import { Button, type ButtonVariant } from './button'
import { Entrance, type EntrancePreset } from './entrance'
import { HeaderNavigation } from './header-navigation'
import { theme } from './theme'

export type MarketingAboutLayout =
  | 'story'
  | 'mission'
  | 'values'
  | 'team'
  | 'timeline'
  | 'impact'
  | 'culture'
  | 'careers'
  | 'partners'
  | 'contact'

export type AboutTone = 'plain' | 'brand' | 'accent'

export type AboutSectionKind =
  | 'narrative'
  | 'values'
  | 'metrics'
  | 'people'
  | 'timeline'
  | 'roles'
  | 'quote'
  | 'plate'
  | 'links'

export type AboutTextKey =
  | 'aboutLink'
  | 'careersBody'
  | 'careersEyebrow'
  | 'careersHeading'
  | 'careersLead'
  | 'careersTitle'
  | 'closeMenuLabel'
  | 'closingLead'
  | 'closingTitle'
  | 'contactBody'
  | 'contactEyebrow'
  | 'contactHeading'
  | 'contactLead'
  | 'contactLink'
  | 'contactTitle'
  | 'cultureBody'
  | 'cultureEyebrow'
  | 'cultureHeading'
  | 'cultureLead'
  | 'cultureTitle'
  | 'currentCaption'
  | 'footerNote'
  | 'impactBody'
  | 'impactEyebrow'
  | 'impactHeading'
  | 'impactLead'
  | 'impactTitle'
  | 'journalLink'
  | 'menuLabel'
  | 'missionBody'
  | 'missionEyebrow'
  | 'missionHeading'
  | 'missionLead'
  | 'missionTitle'
  | 'partnersBody'
  | 'partnersEyebrow'
  | 'partnersHeading'
  | 'partnersLead'
  | 'partnersTitle'
  | 'plateCaption'
  | 'primaryAction'
  | 'productName'
  | 'promiseBody'
  | 'promiseTitle'
  | 'quote'
  | 'quoteName'
  | 'quoteRole'
  | 'secondaryAction'
  | 'storyBody'
  | 'storyEyebrow'
  | 'storyHeading'
  | 'storyLead'
  | 'storyTitle'
  | 'teamBody'
  | 'teamEyebrow'
  | 'teamHeading'
  | 'teamLead'
  | 'teamTitle'
  | 'timelineBody'
  | 'timelineEyebrow'
  | 'timelineHeading'
  | 'timelineLead'
  | 'timelineTitle'
  | 'valuesBody'
  | 'valuesEyebrow'
  | 'valuesHeading'
  | 'valuesLead'
  | 'valuesTitle'
  | 'workLink'

export interface AboutWords extends Record<AboutTextKey, string> {
  benefitNotes: readonly string[]
  contactLabels: readonly string[]
  contactLines: readonly string[]
  footerLinks: readonly string[]
  metricFigures: readonly string[]
  metricLabels: readonly string[]
  milestoneNotes: readonly string[]
  milestoneYears: readonly string[]
  partnerNames: readonly string[]
  personNames: readonly string[]
  personRoles: readonly string[]
  roleNames: readonly string[]
  roleTeams: readonly string[]
  valueNames: readonly string[]
  valueNotes: readonly string[]
}

export interface AboutHero {
  eyebrow: string
  heading: string
  lead: string
}

export interface AboutPair {
  caption: string
  note: string
}

export interface AboutRecipeSection {
  body: string
  kind: AboutSectionKind
  title: string
}

export interface AboutRecipe {
  hero: AboutHero
  sections: readonly AboutRecipeSection[]
  tone: AboutTone
}

export interface AboutPageProps {
  layout: MarketingAboutLayout
  words: AboutWords
  entrance?: EntrancePreset
}

export interface AboutScreenProps {
  children: ReactNode
}

export interface AboutHeroProps {
  hero: AboutHero
  tone: AboutTone
  words: AboutWords
}

export interface AboutBodyProps {
  body: string
  title: string
}

export interface AboutWordsProps {
  words: AboutWords
}

export interface AboutListProps extends AboutBodyProps {
  words: AboutWords
}

export interface AboutSectionProps {
  plan: AboutRecipeSection
  words: AboutWords
}

export interface AboutClosingProps {
  tone: AboutTone
  words: AboutWords
}

interface AboutNavLink {
  name: string
  sublinks: readonly string[]
}

interface AboutActionPair {
  primary: ButtonVariant
  secondary: ButtonVariant
}

interface AboutSectionPlan {
  body: AboutTextKey
  kind: AboutSectionKind
  title: AboutTextKey
}

interface AboutRecipePlan {
  sections: readonly AboutSectionPlan[]
  tone: AboutTone
}

interface AboutHeroKeys {
  eyebrow: AboutTextKey
  heading: AboutTextKey
  lead: AboutTextKey
}

export function AboutScreen({ children }: AboutScreenProps) {
  return <View style={looks.screen}>{children}</View>
}

function AboutNavigation({ words }: AboutWordsProps) {
  const links = readNavLinks(words)

  return (
    <HeaderNavigation
      closeMenuLabel={words.closeMenuLabel}
      currentCaption={words.currentCaption}
      entrance="none"
      links={links}
      menuLabel={words.menuLabel}
      primaryAction={words.primaryAction}
      productName={words.productName}
      secondaryAction={words.secondaryAction}
      tier="simple"
    />
  )
}

export function AboutHero({ hero, tone, words }: AboutHeroProps) {
  const tones = pickToneLooks(tone)
  const actions = pickActionVariants(tone)

  return (
    <View style={[looks.hero, tones.surface]}>
      <Text style={[looks.eyebrow, tones.body]}>{hero.eyebrow}</Text>
      <Text style={[looks.heroHeading, tones.heading]}>{hero.heading}</Text>
      <Text style={[looks.heroLead, tones.body]}>{hero.lead}</Text>

      <View style={looks.actions}>
        <Button
          entrance="none"
          label={words.primaryAction}
          variant={actions.primary}
        />
        <Button
          entrance="none"
          label={words.secondaryAction}
          variant={actions.secondary}
        />
      </View>

      <View style={[looks.heroPlate, tones.surface, looks.outlinedPlate]}>
        <Text style={[looks.plateCaption, tones.body]}>
          {words.plateCaption}
        </Text>
      </View>
    </View>
  )
}

function AboutSectionHeading({ body, title }: AboutBodyProps) {
  return (
    <View style={looks.sectionHeading}>
      <Text style={looks.sectionTitle}>{title}</Text>
      <Text style={looks.sectionBody}>{body}</Text>
    </View>
  )
}

function AboutNarrative({ body, title }: AboutBodyProps) {
  return (
    <View style={looks.section}>
      <AboutSectionHeading body={body} title={title} />
    </View>
  )
}

function AboutValues({ body, title, words }: AboutListProps) {
  const values = readAboutPairs(words.valueNames, words.valueNotes)

  return (
    <View style={looks.section}>
      <AboutSectionHeading body={body} title={title} />

      <View style={looks.grid}>
        {values.map(function showValue(value) {
          return (
            <View key={value.caption} style={looks.card}>
              <Text style={looks.cardTitle}>{value.caption}</Text>
              <Text style={looks.cardBody}>{value.note}</Text>
            </View>
          )
        })}
      </View>
    </View>
  )
}

function AboutMetrics({ body, title, words }: AboutListProps) {
  const metrics = readAboutPairs(words.metricFigures, words.metricLabels)

  return (
    <View style={looks.section}>
      <AboutSectionHeading body={body} title={title} />

      <View style={looks.grid}>
        {metrics.map(function showMetric(metric) {
          return (
            <View key={metric.note} style={looks.card}>
              <Text style={looks.metricFigure}>{metric.caption}</Text>
              <Text style={looks.cardBody}>{metric.note}</Text>
            </View>
          )
        })}
      </View>
    </View>
  )
}

function AboutPeople({ body, title, words }: AboutListProps) {
  const people = readAboutPairs(words.personNames, words.personRoles)

  return (
    <View style={looks.section}>
      <AboutSectionHeading body={body} title={title} />

      <View style={looks.grid}>
        {people.map(function showPerson(person) {
          return (
            <View key={person.caption} style={looks.card}>
              <View style={looks.personRow}>
                <View style={looks.personPlate} />
                <View style={looks.personWords}>
                  <Text style={looks.cardTitle}>{person.caption}</Text>
                  <Text style={looks.cardBody}>{person.note}</Text>
                </View>
              </View>
            </View>
          )
        })}
      </View>
    </View>
  )
}

function AboutTimeline({ body, title, words }: AboutListProps) {
  const milestones = readAboutPairs(words.milestoneYears, words.milestoneNotes)

  return (
    <View style={looks.section}>
      <AboutSectionHeading body={body} title={title} />

      <View style={looks.rows}>
        {milestones.map(function showMilestone(milestone) {
          return (
            <View key={milestone.caption} style={looks.timeRow}>
              <Text style={looks.timeYear}>{milestone.caption}</Text>
              <Text style={looks.timeNote}>{milestone.note}</Text>
            </View>
          )
        })}
      </View>
    </View>
  )
}

function AboutRoles({ body, title, words }: AboutListProps) {
  const roles = readAboutPairs(words.roleNames, words.roleTeams)

  return (
    <View style={looks.section}>
      <AboutSectionHeading body={body} title={title} />

      <View style={looks.rows}>
        {roles.map(function showRole(role) {
          return (
            <View key={role.caption} style={looks.timeRow}>
              <Text style={looks.roleLine}>{role.caption}</Text>
              <Text style={looks.roleTeam}>{role.note}</Text>
            </View>
          )
        })}
      </View>

      <View style={looks.grid}>
        {words.benefitNotes.map(function showBenefit(note) {
          return (
            <View key={note} style={looks.card}>
              <Text style={looks.cardBody}>{note}</Text>
            </View>
          )
        })}
      </View>
    </View>
  )
}

function AboutQuote({ words }: AboutWordsProps) {
  return (
    <View style={looks.quotePlate}>
      <Text style={looks.quoteText}>{words.quote}</Text>
      <Text style={looks.quoteName}>{words.quoteName}</Text>
      <Text style={looks.quoteRole}>{words.quoteRole}</Text>
    </View>
  )
}

function AboutPlate({ words }: AboutWordsProps) {
  return (
    <View style={looks.section}>
      <View style={looks.widePlate}>
        <Text style={looks.plateCaption}>{words.plateCaption}</Text>
      </View>

      <View style={looks.partnerRow}>
        {words.partnerNames.map(function showPartner(name) {
          return (
            <View key={name} style={looks.partnerChip}>
              <Text style={looks.partnerName}>{name}</Text>
            </View>
          )
        })}
      </View>
    </View>
  )
}

function AboutLinks({ body, title, words }: AboutListProps) {
  const links = readAboutPairs(words.contactLabels, words.contactLines)

  return (
    <View style={looks.section}>
      <AboutSectionHeading body={body} title={title} />

      <View style={looks.rows}>
        {links.map(function showLink(link) {
          return (
            <View key={link.caption} style={looks.linkRow}>
              <Text style={looks.linkLabel}>{link.caption}</Text>
              <Text style={looks.linkLine}>{link.note}</Text>
            </View>
          )
        })}
      </View>
    </View>
  )
}

export function AboutSection({ plan, words }: AboutSectionProps) {
  switch (plan.kind) {
    case 'narrative':
      return <AboutNarrative body={plan.body} title={plan.title} />

    case 'values':
      return <AboutValues body={plan.body} title={plan.title} words={words} />

    case 'metrics':
      return <AboutMetrics body={plan.body} title={plan.title} words={words} />

    case 'people':
      return <AboutPeople body={plan.body} title={plan.title} words={words} />

    case 'timeline':
      return <AboutTimeline body={plan.body} title={plan.title} words={words} />

    case 'roles':
      return <AboutRoles body={plan.body} title={plan.title} words={words} />

    case 'quote':
      return <AboutQuote words={words} />

    case 'plate':
      return <AboutPlate words={words} />

    case 'links':
      return <AboutLinks body={plan.body} title={plan.title} words={words} />
  }
}

export function AboutClosing({ tone, words }: AboutClosingProps) {
  const tones = pickToneLooks(tone)
  const actions = pickActionVariants(tone)

  return (
    <View style={[looks.closing, tones.surface]}>
      <Text style={[looks.closingTitle, tones.heading]}>
        {words.closingTitle}
      </Text>
      <Text style={[looks.closingLead, tones.body]}>{words.closingLead}</Text>

      <View style={looks.actions}>
        <Button
          entrance="none"
          label={words.primaryAction}
          variant={actions.primary}
        />
        <Button
          entrance="none"
          label={words.secondaryAction}
          variant={actions.secondary}
        />
      </View>
    </View>
  )
}

export function AboutFooter({ words }: AboutWordsProps) {
  return (
    <View style={looks.footer}>
      <Text style={looks.footerBrand}>{words.productName}</Text>
      <Text style={looks.footerNote}>{words.footerNote}</Text>

      <View style={looks.footerLinks}>
        {words.footerLinks.map(function showFooterLink(link) {
          return (
            <Text key={link} style={looks.footerLink}>
              {link}
            </Text>
          )
        })}
      </View>
    </View>
  )
}

export function MarketingAboutPage({
  layout,
  words,
  entrance = 'rise',
}: AboutPageProps) {
  const recipe = readAboutRecipe(layout, words)

  return (
    <Entrance preset={entrance}>
      <View style={looks.page}>
        <AboutScreen>
          <AboutNavigation words={words} />

          <AboutHero hero={recipe.hero} tone={recipe.tone} words={words} />

          {recipe.sections.map(function showSection(section) {
            return (
              <AboutSection key={section.title} plan={section} words={words} />
            )
          })}

          <AboutClosing tone={recipe.tone} words={words} />
          <AboutFooter words={words} />
        </AboutScreen>
      </View>
    </Entrance>
  )
}

const pageMaxWidth = 960
const sectionPadding = 24
const heroPlateHeight = 180
const widePlateHeight = 260
const personPlateSize = 44
const hairline = 1

const looks = StyleSheet.create({
  page: {
    width: '100%',
    maxWidth: pageMaxWidth,
    alignSelf: 'center',
    backgroundColor: theme.background,
    borderWidth: hairline,
    borderColor: theme.border,
    borderRadius: theme.radiusLarge,
    overflow: 'hidden',
  },
  screen: {
    width: '100%',
  },
  hero: {
    width: '100%',
    gap: theme.actionGap,
    padding: sectionPadding * 2,
  },
  plainSurface: {
    backgroundColor: theme.background,
  },
  brandSurface: {
    backgroundColor: theme.primary,
  },
  accentSurface: {
    backgroundColor: theme.secondary,
  },
  plainHeading: {
    color: theme.foreground,
  },
  brandHeading: {
    color: theme.primaryForeground,
  },
  accentHeading: {
    color: theme.secondaryForeground,
  },
  plainBody: {
    color: theme.mutedForeground,
  },
  brandBody: {
    color: theme.primaryForeground,
  },
  accentBody: {
    color: theme.secondaryForeground,
  },
  eyebrow: {
    fontSize: theme.labelSize,
    fontWeight: '600',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  heroHeading: {
    fontSize: theme.pageTitleSize + 6,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  heroLead: {
    fontSize: theme.bodySize,
    lineHeight: 24,
    maxWidth: 560,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.actionGap,
    marginTop: theme.actionGap,
  },
  heroPlate: {
    width: '100%',
    height: heroPlateHeight,
    justifyContent: 'flex-end',
    padding: theme.dialogPadding,
    borderRadius: theme.radiusMedium,
  },
  outlinedPlate: {
    borderWidth: hairline,
    borderColor: theme.border,
  },
  plateCaption: {
    color: theme.secondaryForeground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
  section: {
    width: '100%',
    gap: theme.dialogGap,
    padding: sectionPadding * 2,
  },
  sectionHeading: {
    gap: theme.captionGap,
  },
  sectionTitle: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '600',
  },
  sectionBody: {
    color: theme.mutedForeground,
    fontSize: theme.bodySize,
    lineHeight: 24,
    maxWidth: 620,
  },
  grid: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.dialogGap,
  },
  card: {
    flexGrow: 1,
    flexBasis: 200,
    minWidth: 180,
    gap: theme.captionGap,
    padding: theme.dialogPadding,
    borderWidth: hairline,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.card,
  },
  cardTitle: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '600',
  },
  cardBody: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    lineHeight: 20,
  },
  metricFigure: {
    color: theme.foreground,
    fontSize: theme.pageTitleSize,
    fontWeight: '700',
  },
  personRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.actionGap,
  },
  personPlate: {
    width: personPlateSize,
    height: personPlateSize,
    borderRadius: personPlateSize / 2,
    backgroundColor: theme.secondary,
  },
  personWords: {
    flexGrow: 1,
    gap: 2,
  },
  rows: {
    width: '100%',
  },
  timeRow: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.actionGap,
    paddingVertical: theme.actionGap,
    borderBottomWidth: hairline,
    borderBottomColor: theme.border,
  },
  timeYear: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '600',
    minWidth: 64,
  },
  timeNote: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    lineHeight: 20,
    flexGrow: 1,
    minWidth: 180,
  },
  roleLine: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '600',
    minWidth: 160,
  },
  roleTeam: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    flexGrow: 1,
    minWidth: 140,
  },
  quotePlate: {
    width: '100%',
    gap: theme.actionGap,
    padding: sectionPadding * 2,
    backgroundColor: theme.secondary,
  },
  quoteText: {
    color: theme.secondaryForeground,
    fontSize: theme.titleSize,
    fontWeight: '500',
    lineHeight: 28,
  },
  quoteName: {
    color: theme.secondaryForeground,
    fontSize: theme.labelSize,
    fontWeight: '600',
  },
  quoteRole: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  widePlate: {
    width: '100%',
    height: widePlateHeight,
    justifyContent: 'flex-end',
    padding: theme.dialogPadding,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.secondary,
  },
  partnerRow: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.actionGap,
  },
  partnerChip: {
    paddingHorizontal: theme.buttonPaddingSmall,
    paddingVertical: theme.captionGap,
    borderWidth: hairline,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
  },
  partnerName: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '500',
  },
  linkRow: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.actionGap,
    paddingVertical: theme.actionGap,
    borderBottomWidth: hairline,
    borderBottomColor: theme.border,
  },
  linkLabel: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '600',
    minWidth: 120,
  },
  linkLine: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    flexGrow: 1,
    minWidth: 160,
  },
  closing: {
    width: '100%',
    gap: theme.actionGap,
    alignItems: 'center',
    padding: sectionPadding * 2,
  },
  closingTitle: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '600',
    textAlign: 'center',
  },
  closingLead: {
    color: theme.mutedForeground,
    fontSize: theme.bodySize,
    lineHeight: 24,
    maxWidth: 560,
    textAlign: 'center',
  },
  footer: {
    width: '100%',
    gap: theme.actionGap,
    padding: sectionPadding * 2,
    borderTopWidth: hairline,
    borderTopColor: theme.border,
  },
  footerBrand: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '600',
  },
  footerNote: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    lineHeight: 20,
  },
  footerLinks: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.dialogGap,
  },
  footerLink: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})

export function readAboutPairs(
  captions: readonly string[],
  notes: readonly string[],
): readonly AboutPair[] {
  return captions.flatMap(function readPair(caption, index) {
    const note = notes[index]

    if (note == null) {
      return []
    }

    return [{ caption, note }]
  })
}

export function readAboutSectionKinds(
  layout: MarketingAboutLayout,
): readonly AboutSectionKind[] {
  const plan = ABOUT_RECIPE_PLANS[layout]

  return plan.sections.map(function readKind(section) {
    return section.kind
  })
}

export function pickAboutTone(layout: MarketingAboutLayout): AboutTone {
  return ABOUT_RECIPE_PLANS[layout].tone
}

export function readAboutRecipe(
  layout: MarketingAboutLayout,
  words: AboutWords,
): AboutRecipe {
  const plan = ABOUT_RECIPE_PLANS[layout]
  const heroKeys = ABOUT_HERO_KEYS[layout]

  const hero: AboutHero = {
    eyebrow: words[heroKeys.eyebrow],
    heading: words[heroKeys.heading],
    lead: words[heroKeys.lead],
  }

  const sections = plan.sections.map(function readSection(sectionPlan) {
    const section: AboutRecipeSection = {
      body: words[sectionPlan.body],
      kind: sectionPlan.kind,
      title: words[sectionPlan.title],
    }

    return section
  })

  return { hero, sections, tone: plan.tone }
}

function readNavLinks(words: AboutWords): readonly AboutNavLink[] {
  return [
    { name: words.aboutLink, sublinks: noSublinks },
    { name: words.workLink, sublinks: noSublinks },
    { name: words.journalLink, sublinks: noSublinks },
    { name: words.contactLink, sublinks: noSublinks },
  ]
}

function pickActionVariants(tone: AboutTone): AboutActionPair {
  switch (tone) {
    case 'brand':
      return { primary: 'secondary', secondary: 'outline' }

    case 'accent':
    case 'plain':
      return { primary: 'primary', secondary: 'outline' }
  }
}

function pickToneLooks(tone: AboutTone) {
  switch (tone) {
    case 'brand':
      return {
        body: looks.brandBody,
        heading: looks.brandHeading,
        surface: looks.brandSurface,
      }

    case 'accent':
      return {
        body: looks.accentBody,
        heading: looks.accentHeading,
        surface: looks.accentSurface,
      }

    case 'plain':
      return {
        body: looks.plainBody,
        heading: looks.plainHeading,
        surface: looks.plainSurface,
      }
  }
}

export const MARKETING_ABOUT_LAYOUTS: readonly MarketingAboutLayout[] = [
  'story',
  'mission',
  'values',
  'team',
  'timeline',
  'impact',
  'culture',
  'careers',
  'partners',
  'contact',
]

const ABOUT_HERO_KEYS: Readonly<Record<MarketingAboutLayout, AboutHeroKeys>> = {
  careers: {
    eyebrow: 'careersEyebrow',
    heading: 'careersHeading',
    lead: 'careersLead',
  },
  contact: {
    eyebrow: 'contactEyebrow',
    heading: 'contactHeading',
    lead: 'contactLead',
  },
  culture: {
    eyebrow: 'cultureEyebrow',
    heading: 'cultureHeading',
    lead: 'cultureLead',
  },
  impact: {
    eyebrow: 'impactEyebrow',
    heading: 'impactHeading',
    lead: 'impactLead',
  },
  mission: {
    eyebrow: 'missionEyebrow',
    heading: 'missionHeading',
    lead: 'missionLead',
  },
  partners: {
    eyebrow: 'partnersEyebrow',
    heading: 'partnersHeading',
    lead: 'partnersLead',
  },
  story: {
    eyebrow: 'storyEyebrow',
    heading: 'storyHeading',
    lead: 'storyLead',
  },
  team: {
    eyebrow: 'teamEyebrow',
    heading: 'teamHeading',
    lead: 'teamLead',
  },
  timeline: {
    eyebrow: 'timelineEyebrow',
    heading: 'timelineHeading',
    lead: 'timelineLead',
  },
  values: {
    eyebrow: 'valuesEyebrow',
    heading: 'valuesHeading',
    lead: 'valuesLead',
  },
}

const ABOUT_RECIPE_PLANS: Readonly<
  Record<MarketingAboutLayout, AboutRecipePlan>
> = {
  careers: {
    sections: [
      { body: 'careersBody', kind: 'roles', title: 'careersTitle' },
      { body: 'missionBody', kind: 'narrative', title: 'missionTitle' },
      { body: 'contactBody', kind: 'links', title: 'contactTitle' },
    ],
    tone: 'plain',
  },
  contact: {
    sections: [
      { body: 'contactBody', kind: 'links', title: 'contactTitle' },
      { body: 'storyBody', kind: 'narrative', title: 'storyTitle' },
      { body: 'promiseBody', kind: 'quote', title: 'promiseTitle' },
    ],
    tone: 'plain',
  },
  culture: {
    sections: [
      { body: 'cultureBody', kind: 'plate', title: 'cultureTitle' },
      { body: 'promiseBody', kind: 'narrative', title: 'promiseTitle' },
      { body: 'teamBody', kind: 'people', title: 'teamTitle' },
    ],
    tone: 'accent',
  },
  impact: {
    sections: [
      { body: 'impactBody', kind: 'metrics', title: 'impactTitle' },
      { body: 'promiseBody', kind: 'narrative', title: 'promiseTitle' },
      { body: 'quote', kind: 'quote', title: 'quoteName' },
    ],
    tone: 'brand',
  },
  mission: {
    sections: [
      { body: 'missionBody', kind: 'narrative', title: 'missionTitle' },
      { body: 'impactBody', kind: 'metrics', title: 'impactTitle' },
      { body: 'quote', kind: 'quote', title: 'quoteName' },
    ],
    tone: 'brand',
  },
  partners: {
    sections: [
      { body: 'partnersBody', kind: 'plate', title: 'partnersTitle' },
      { body: 'quote', kind: 'quote', title: 'quoteName' },
      { body: 'impactBody', kind: 'metrics', title: 'impactTitle' },
    ],
    tone: 'accent',
  },
  story: {
    sections: [
      { body: 'storyBody', kind: 'narrative', title: 'storyTitle' },
      { body: 'valuesBody', kind: 'values', title: 'valuesTitle' },
      { body: 'quote', kind: 'quote', title: 'quoteName' },
    ],
    tone: 'plain',
  },
  team: {
    sections: [
      { body: 'teamBody', kind: 'people', title: 'teamTitle' },
      { body: 'cultureBody', kind: 'narrative', title: 'cultureTitle' },
      { body: 'quote', kind: 'quote', title: 'quoteName' },
    ],
    tone: 'accent',
  },
  timeline: {
    sections: [
      { body: 'timelineBody', kind: 'timeline', title: 'timelineTitle' },
      { body: 'missionBody', kind: 'narrative', title: 'missionTitle' },
      { body: 'impactBody', kind: 'metrics', title: 'impactTitle' },
    ],
    tone: 'plain',
  },
  values: {
    sections: [
      { body: 'valuesBody', kind: 'values', title: 'valuesTitle' },
      { body: 'promiseBody', kind: 'narrative', title: 'promiseTitle' },
      { body: 'quote', kind: 'quote', title: 'quoteName' },
    ],
    tone: 'plain',
  },
}

const noSublinks: readonly string[] = []
