import type { ReactNode } from 'react'
import {
  type StyleProp,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native'

import { Avatar, AvatarFallback } from './avatar'
import { Badge } from './badge'
import { Button, type ButtonVariant } from './button'
import { theme } from './theme'

export type MarketingTeamPage =
  | 'simpleGrid'
  | 'directoryRows'
  | 'profileCards'
  | 'glassCards'
  | 'imageCollage'
  | 'splitStory'
  | 'spotlight'
  | 'hiringBoard'
  | 'compactStrip'
  | 'brandShowcase'

export type TeamLayout =
  | 'simple'
  | 'directory'
  | 'cards'
  | 'glass'
  | 'collage'
  | 'story'
  | 'spotlight'
  | 'hiring'
  | 'strip'
  | 'showcase'

export interface TeamMember {
  id: string
  name: string
  role: string
  initials: string
  location: string
  bio: string
  focus: string
}

export interface TeamStat {
  id: string
  value: string
  label: string
}

export interface TeamValue {
  id: string
  title: string
  body: string
}

export interface TeamRole {
  id: string
  title: string
  location: string
  action: string
}

export interface TeamHeroCopy {
  eyebrow: string
  title: string
  body: string
  primaryAction: string
  secondaryAction: string
}

export interface TeamCtaCopy {
  eyebrow: string
  title: string
  body: string
  action: string
}

export interface TeamFooterCopy {
  line: string
  links: readonly string[]
  rights: string
}

export interface MarketingTeamCopy {
  brand: string
  navLinks: readonly string[]
  navAction: string
  heroes: Record<MarketingTeamPage, TeamHeroCopy>
  sectionEyebrow: string
  sectionTitle: string
  sectionBody: string
  members: readonly TeamMember[]
  featured: TeamMember
  values: readonly TeamValue[]
  stats: readonly TeamStat[]
  rolesTitle: string
  rolesBody: string
  rolesAction: string
  roles: readonly TeamRole[]
  quote: string
  quoteAttribution: string
  cta: TeamCtaCopy
  footer: TeamFooterCopy
}

export interface TeamPagePlan {
  align: 'center' | 'left'
  branded: boolean
  layout: TeamLayout
  showRoles: boolean
}

interface MarketingTeamScreenProps {
  copy: MarketingTeamCopy
  page: MarketingTeamPage
}

interface HeaderProps {
  copy: MarketingTeamCopy
  isBranded: boolean
}

interface HeroProps {
  copy: MarketingTeamCopy
  page: MarketingTeamPage
  plan: TeamPagePlan
}

interface SectionIntroProps {
  copy: MarketingTeamCopy
  plan: TeamPagePlan
}

interface PageShellProps {
  copy: MarketingTeamCopy
  page: MarketingTeamPage
  children: ReactNode
}

interface PortraitProps {
  member: TeamMember
  large?: boolean
  glass?: boolean
}

interface TeamBodyProps {
  copy: MarketingTeamCopy
  page: MarketingTeamPage
}

interface OpenRolesProps {
  copy: MarketingTeamCopy
}

interface CallToActionProps {
  copy: MarketingTeamCopy
  plan: TeamPagePlan
}

function showNavLink(link: string) {
  return (
    <Text key={link} style={looks.navLink}>
      {link}
    </Text>
  )
}

function showFooterLink(link: string) {
  return (
    <Text key={link} style={looks.footerLink}>
      {link}
    </Text>
  )
}

function showValue(value: TeamValue) {
  return (
    <View key={value.id} style={looks.valueRow}>
      <Text style={looks.valueTitle}>{value.title}</Text>
      <Text style={looks.valueBody}>{value.body}</Text>
    </View>
  )
}

function showStat(stat: TeamStat) {
  return (
    <View key={stat.id} style={looks.statCell}>
      <Text style={looks.statValue}>{stat.value}</Text>
      <Text style={looks.statLabel}>{stat.label}</Text>
    </View>
  )
}

function showRole(role: TeamRole) {
  return (
    <View key={role.id} style={looks.roleRow}>
      <View style={looks.roleIdentity}>
        <Text style={looks.roleTitle}>{role.title}</Text>
        <Text style={looks.roleMeta}>{role.location}</Text>
      </View>
      <Button entrance="none" label={role.action} size="small" variant="link" />
    </View>
  )
}

function SiteHeader({ copy, isBranded }: HeaderProps) {
  const headerLook = isBranded
    ? [looks.header, looks.headerBrand]
    : looks.header

  return (
    <View style={headerLook}>
      <Text accessibilityRole="header" style={looks.brand}>
        {copy.brand}
      </Text>

      <View style={looks.navRow}>
        {copy.navLinks.map(showNavLink)}
        <Button
          entrance="none"
          label={copy.navAction}
          size="small"
          variant="outline"
        />
      </View>
    </View>
  )
}

function PageHero({ copy, page, plan }: HeroProps) {
  const hero = copy.heroes[page]
  const heroLook = pickHeroLook(plan)
  const innerLook =
    plan.align == 'center' ? looks.heroInnerCenter : looks.heroInner
  const textLook =
    plan.align == 'center' ? looks.heroTextCenter : looks.heroText
  const primaryVariant = pickHeroActionVariant(plan.branded, true)
  const secondaryVariant = pickHeroActionVariant(plan.branded, false)

  return (
    <View style={heroLook}>
      <View style={innerLook}>
        <View style={textLook}>
          <Text style={pickEyebrowLook(plan.branded)}>{hero.eyebrow}</Text>
          <Text
            accessibilityRole="header"
            style={pickHeroTitleLook(plan.branded)}
          >
            {hero.title}
          </Text>
          <Text style={pickHeroBodyLook(plan.branded)}>{hero.body}</Text>
        </View>

        <View style={looks.heroActions}>
          <Button
            entrance="none"
            label={hero.primaryAction}
            variant={primaryVariant}
          />
          <Button
            entrance="none"
            label={hero.secondaryAction}
            variant={secondaryVariant}
          />
        </View>
      </View>
    </View>
  )
}

function SectionIntro({ copy, plan }: SectionIntroProps) {
  const introLook = plan.align == 'center' ? looks.introCenter : looks.intro

  return (
    <View style={introLook}>
      <Text style={looks.sectionEyebrow}>{copy.sectionEyebrow}</Text>
      <Text accessibilityRole="header" style={looks.sectionTitle}>
        {copy.sectionTitle}
      </Text>
      <Text style={looks.sectionBody}>{copy.sectionBody}</Text>
    </View>
  )
}

function PortraitPlate({
  member,
  large = false,
  glass = false,
}: PortraitProps) {
  return (
    <View
      accessibilityLabel={member.name}
      style={pickPortraitLook(large, glass)}
    >
      <Text style={pickPortraitInitialsLook(glass)}>{member.initials}</Text>
    </View>
  )
}

function SimpleMember({ member }: { member: TeamMember }) {
  return (
    <View style={looks.simpleMember}>
      <Avatar entrance="none">
        <AvatarFallback>{member.initials}</AvatarFallback>
      </Avatar>
      <Text style={looks.memberName}>{member.name}</Text>
      <Text style={looks.memberRole}>{member.role}</Text>
      <Text style={looks.memberMeta}>{member.location}</Text>
    </View>
  )
}

function MemberRow({ member }: { member: TeamMember }) {
  return (
    <View style={looks.memberRow}>
      <Avatar entrance="none">
        <AvatarFallback>{member.initials}</AvatarFallback>
      </Avatar>
      <View style={looks.rowIdentity}>
        <Text style={looks.memberName}>{member.name}</Text>
        <Text style={looks.memberRole}>{member.role}</Text>
      </View>
      <Text style={looks.rowMeta}>{member.location}</Text>
      <Badge entrance="none" variant="outline">
        {member.focus}
      </Badge>
    </View>
  )
}

function MemberCard({ member }: { member: TeamMember }) {
  return (
    <View style={looks.memberCard}>
      <PortraitPlate member={member} />
      <Text style={looks.memberName}>{member.name}</Text>
      <Text style={looks.memberRole}>{member.role}</Text>
      <Text style={looks.memberBody}>{member.bio}</Text>
      <Badge entrance="none" variant="secondary">
        {member.focus}
      </Badge>
    </View>
  )
}

function GlassMemberCard({ member }: { member: TeamMember }) {
  return (
    <View style={looks.glassCard}>
      <PortraitPlate glass member={member} />
      <Text style={looks.glassName}>{member.name}</Text>
      <Text style={looks.glassRole}>{member.role}</Text>
      <Text style={looks.glassBody}>{member.bio}</Text>
    </View>
  )
}

function showCollageTile(member: TeamMember, index: number) {
  return (
    <View key={member.id} style={pickCollageLook(index)}>
      <PortraitPlate large member={member} />
      <Text style={looks.collageName}>{member.name}</Text>
      <Text style={looks.collageRole}>{member.role}</Text>
    </View>
  )
}

function CompactChip({ member }: { member: TeamMember }) {
  return (
    <View style={looks.compactChip}>
      <Avatar entrance="none" size="sm">
        <AvatarFallback>{member.initials}</AvatarFallback>
      </Avatar>
      <View style={looks.chipIdentity}>
        <Text style={looks.chipName}>{member.name}</Text>
        <Text style={looks.chipRole}>{member.role}</Text>
      </View>
    </View>
  )
}

function OpenRoles({ copy }: OpenRolesProps) {
  return (
    <View style={looks.roles}>
      <Text accessibilityRole="header" style={looks.rolesTitle}>
        {copy.rolesTitle}
      </Text>
      <Text style={looks.rolesBody}>{copy.rolesBody}</Text>
      <View style={looks.roleList}>{copy.roles.map(showRole)}</View>
      <Button entrance="none" label={copy.rolesAction} variant="outline" />
    </View>
  )
}

function CallToAction({ copy, plan }: CallToActionProps) {
  const ctaLook = plan.branded ? [looks.cta, looks.ctaBrand] : looks.cta
  const textLook = plan.branded ? looks.ctaTextBrand : looks.ctaText
  const titleLook = plan.branded ? looks.ctaTitleBrand : looks.ctaTitle
  const actionVariant = plan.branded ? 'secondary' : 'primary'

  return (
    <View style={ctaLook}>
      <View style={looks.ctaInner}>
        <Text style={textLook}>{copy.cta.eyebrow}</Text>
        <Text accessibilityRole="header" style={titleLook}>
          {copy.cta.title}
        </Text>
        <Text style={textLook}>{copy.cta.body}</Text>
        <Button
          entrance="none"
          label={copy.cta.action}
          variant={actionVariant}
        />
      </View>
    </View>
  )
}

function SiteFooter({ copy }: { copy: MarketingTeamCopy }) {
  return (
    <View style={looks.footer}>
      <Text style={looks.footerLine}>{copy.footer.line}</Text>
      <View style={looks.footerLinks}>
        {copy.footer.links.map(showFooterLink)}
      </View>
      <Text style={looks.footerRights}>{copy.footer.rights}</Text>
    </View>
  )
}

function TeamBody({ copy, page }: TeamBodyProps) {
  const members = pickVisibleMembers(copy.members, page)

  switch (page) {
    case 'simpleGrid':
      return <View style={looks.grid}>{members.map(showSimpleMember)}</View>

    case 'directoryRows':
      return <View style={looks.rowList}>{members.map(showMemberRow)}</View>

    case 'profileCards':
      return <View style={looks.grid}>{members.map(showMemberCard)}</View>

    case 'glassCards':
      return (
        <View style={looks.glassGrid}>{members.map(showGlassMemberCard)}</View>
      )

    case 'imageCollage':
      return <View style={looks.collage}>{members.map(showCollageTile)}</View>

    case 'splitStory':
      return (
        <View style={looks.split}>
          <PortraitPlate large member={copy.featured} />
          <View style={looks.splitValues}>
            <Text style={looks.quote}>{copy.quote}</Text>
            <Text style={looks.quoteAttribution}>{copy.quoteAttribution}</Text>
            <View style={looks.valueList}>{copy.values.map(showValue)}</View>
          </View>
        </View>
      )

    case 'spotlight':
      return (
        <View style={looks.spotlight}>
          <PortraitPlate large member={copy.featured} />
          <View style={looks.spotlightBody}>
            <Text style={looks.spotlightName}>{copy.featured.name}</Text>
            <Text style={looks.spotlightRole}>{copy.featured.role}</Text>
            <Text style={looks.spotlightBio}>{copy.featured.bio}</Text>
            <Text style={looks.quote}>{copy.quote}</Text>
            <Text style={looks.quoteAttribution}>{copy.quoteAttribution}</Text>
            <View style={looks.statsRow}>{copy.stats.map(showStat)}</View>
          </View>
        </View>
      )

    case 'hiringBoard':
      return (
        <View style={looks.hiring}>
          <View style={looks.hiringSummary}>
            <Text style={looks.quote}>{copy.quote}</Text>
            <Text style={looks.quoteAttribution}>{copy.quoteAttribution}</Text>
            <View style={looks.statsRow}>{copy.stats.map(showStat)}</View>
          </View>
          <View style={looks.chipRow}>{members.map(showCompactChip)}</View>
        </View>
      )

    case 'compactStrip':
      return <View style={looks.chipRow}>{members.map(showCompactChip)}</View>

    case 'brandShowcase':
      return (
        <View style={looks.showcase}>
          <View style={looks.showcaseGrid}>
            {members.map(showGlassMemberCard)}
          </View>
          <View style={looks.valueList}>{copy.values.map(showValue)}</View>
          <View style={looks.statsRow}>{copy.stats.map(showStat)}</View>
        </View>
      )
  }
}

function PageShell({ copy, page, children }: PageShellProps) {
  const plan = planTeamPage(page)

  return (
    <View style={looks.screen}>
      <SiteHeader copy={copy} isBranded={plan.branded} />
      <PageHero copy={copy} page={page} plan={plan} />

      <View style={looks.content}>
        <SectionIntro copy={copy} plan={plan} />
        {children}
        {plan.showRoles == false ? null : <OpenRoles copy={copy} />}
        <CallToAction copy={copy} plan={plan} />
      </View>

      <SiteFooter copy={copy} />
    </View>
  )
}

export function MarketingTeamScreen({ copy, page }: MarketingTeamScreenProps) {
  return (
    <PageShell copy={copy} page={page}>
      <TeamBody copy={copy} page={page} />
    </PageShell>
  )
}

const pageMaxWidth = 880
const heroVerticalPadding = 48
const portraitMinHeight = 140
const portraitLargeMinHeight = 220
const collageTileMinHeight = 260
const sectionVerticalPadding = 32

const looks = StyleSheet.create({
  screen: {
    width: '100%',
    alignSelf: 'stretch',
    backgroundColor: theme.background,
  },
  header: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.dialogGap,
    paddingHorizontal: theme.dialogPadding,
    paddingVertical: theme.buttonPaddingSmall,
    borderBottomWidth: 1,
    borderColor: theme.border,
  },
  headerBrand: {
    borderColor: theme.primary,
  },
  brand: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '700',
  },
  navRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: theme.actionGap,
  },
  navLink: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  hero: {
    width: '100%',
    paddingHorizontal: theme.dialogPadding,
    paddingVertical: heroVerticalPadding,
  },
  heroBrand: {
    backgroundColor: theme.secondary,
  },
  heroInner: {
    width: '100%',
    maxWidth: pageMaxWidth,
    alignSelf: 'center',
    gap: theme.dialogGap,
  },
  heroInnerCenter: {
    width: '100%',
    maxWidth: pageMaxWidth,
    alignSelf: 'center',
    alignItems: 'center',
    gap: theme.dialogGap,
  },
  heroText: {
    width: '100%',
    gap: theme.captionGap,
  },
  heroTextCenter: {
    width: '100%',
    alignItems: 'center',
    gap: theme.captionGap,
  },
  eyebrow: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    fontWeight: '600',
  },
  heroTitle: {
    color: theme.foreground,
    fontSize: theme.pageTitleSize,
    fontWeight: '700',
    lineHeight: 38,
  },
  heroBody: {
    color: theme.mutedForeground,
    fontSize: theme.bodySize,
    lineHeight: 24,
  },
  heroEyebrowBrand: {
    color: theme.secondaryForeground,
  },
  heroTitleBrand: {
    color: theme.secondaryForeground,
  },
  heroBodyBrand: {
    color: theme.secondaryForeground,
  },
  heroActions: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.actionGap,
    marginTop: theme.actionGap,
  },
  content: {
    width: '100%',
    maxWidth: pageMaxWidth,
    alignSelf: 'center',
    gap: sectionVerticalPadding,
    paddingHorizontal: theme.dialogPadding,
    paddingVertical: sectionVerticalPadding,
  },
  intro: {
    width: '100%',
    gap: theme.captionGap,
  },
  introCenter: {
    width: '100%',
    alignItems: 'center',
    gap: theme.captionGap,
  },
  sectionEyebrow: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    fontWeight: '600',
  },
  sectionTitle: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '600',
  },
  sectionBody: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    lineHeight: 20,
  },
  grid: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.dialogGap,
  },
  simpleMember: {
    flexGrow: 1,
    flexBasis: 160,
    gap: theme.switchInset,
    alignItems: 'center',
    paddingVertical: theme.buttonPaddingSmall,
  },
  memberName: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '600',
    textAlign: 'center',
  },
  memberRole: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    textAlign: 'center',
  },
  memberMeta: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    textAlign: 'center',
  },
  memberBody: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    lineHeight: 20,
  },
  rowList: {
    width: '100%',
    gap: theme.buttonPaddingSmall,
  },
  memberRow: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: theme.actionGap,
    paddingVertical: theme.buttonPaddingSmall,
    borderBottomWidth: 1,
    borderColor: theme.border,
  },
  rowIdentity: {
    flexGrow: 1,
    gap: theme.switchInset,
  },
  rowMeta: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  memberCard: {
    flexGrow: 1,
    flexBasis: 200,
    gap: theme.captionGap,
    padding: theme.buttonPaddingHorizontal,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.card,
  },
  portraitPlate: {
    width: '100%',
    minHeight: portraitMinHeight,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.secondary,
  },
  portraitLarge: {
    minHeight: portraitLargeMinHeight,
  },
  portraitGlass: {
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: theme.accent,
  },
  portraitInitials: {
    color: theme.foreground,
    fontSize: theme.pageTitleSize,
    fontWeight: '700',
  },
  portraitInitialsGlass: {
    color: theme.mutedForeground,
  },
  glassGrid: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.actionGap,
    padding: theme.buttonPaddingHorizontal,
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.secondary,
  },
  glassCard: {
    flexGrow: 1,
    flexBasis: 180,
    gap: theme.captionGap,
    padding: theme.buttonPaddingSmall,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.card,
  },
  glassName: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '600',
  },
  glassRole: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  glassBody: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    lineHeight: 20,
  },
  collage: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.actionGap,
  },
  collageTile: {
    flexGrow: 1,
    flexBasis: 160,
    gap: theme.switchInset,
    minHeight: collageTileMinHeight,
  },
  collageTileWide: {
    flexBasis: 260,
  },
  collageName: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '600',
  },
  collageRole: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  split: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.dialogGap,
  },
  splitValues: {
    flexGrow: 1,
    flexBasis: 240,
    gap: theme.actionGap,
  },
  valueList: {
    width: '100%',
    gap: theme.buttonPaddingSmall,
  },
  valueRow: {
    width: '100%',
    gap: theme.switchInset,
    paddingBottom: theme.buttonPaddingSmall,
    borderBottomWidth: 1,
    borderColor: theme.border,
  },
  valueTitle: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '600',
  },
  valueBody: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    lineHeight: 20,
  },
  quote: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontStyle: 'italic',
    lineHeight: 26,
  },
  quoteAttribution: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  spotlight: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.dialogGap,
    padding: theme.buttonPaddingHorizontal,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radiusLarge,
  },
  spotlightBody: {
    flexGrow: 1,
    flexBasis: 240,
    gap: theme.captionGap,
  },
  spotlightName: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '600',
  },
  spotlightRole: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  spotlightBio: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    lineHeight: 20,
  },
  statsRow: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.actionGap,
  },
  statCell: {
    flexGrow: 1,
    flexBasis: 100,
    gap: theme.switchInset,
    padding: theme.buttonPaddingSmall,
    borderRadius: theme.radiusMedium,
    backgroundColor: theme.secondary,
  },
  statValue: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '700',
  },
  statLabel: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  hiring: {
    width: '100%',
    gap: theme.dialogGap,
  },
  hiringSummary: {
    width: '100%',
    gap: theme.captionGap,
    padding: theme.buttonPaddingHorizontal,
    borderRadius: theme.radiusLarge,
    backgroundColor: theme.secondary,
  },
  chipRow: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.actionGap,
  },
  compactChip: {
    flexGrow: 1,
    flexBasis: 140,
    flexDirection: 'row',
    alignItems: 'center',
    gap: theme.actionGap,
    padding: theme.buttonPaddingSmall,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radiusMedium,
  },
  chipIdentity: {
    flexGrow: 1,
    gap: theme.switchInset,
  },
  chipName: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '600',
  },
  chipRole: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  showcase: {
    width: '100%',
    gap: theme.dialogGap,
  },
  showcaseGrid: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.actionGap,
  },
  roles: {
    width: '100%',
    gap: theme.actionGap,
    paddingVertical: theme.buttonPaddingHorizontal,
    borderTopWidth: 1,
    borderColor: theme.border,
  },
  rolesTitle: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '600',
  },
  rolesBody: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
    lineHeight: 20,
  },
  roleList: {
    width: '100%',
    gap: theme.switchInset,
  },
  roleRow: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.actionGap,
    paddingVertical: theme.buttonPaddingSmall,
    borderBottomWidth: 1,
    borderColor: theme.border,
  },
  roleIdentity: {
    flexGrow: 1,
    gap: theme.switchInset,
  },
  roleTitle: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '600',
  },
  roleMeta: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  cta: {
    width: '100%',
    paddingHorizontal: theme.dialogPadding,
    paddingVertical: sectionVerticalPadding,
    borderWidth: 1,
    borderColor: theme.border,
    borderRadius: theme.radiusLarge,
  },
  ctaBrand: {
    borderColor: theme.primary,
    backgroundColor: theme.secondary,
  },
  ctaInner: {
    width: '100%',
    alignItems: 'center',
    gap: theme.captionGap,
  },
  ctaText: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    textAlign: 'center',
  },
  ctaTitle: {
    color: theme.foreground,
    fontSize: theme.titleSize,
    fontWeight: '600',
    textAlign: 'center',
  },
  ctaTextBrand: {
    color: theme.secondaryForeground,
    fontSize: theme.labelSize,
    textAlign: 'center',
  },
  ctaTitleBrand: {
    color: theme.secondaryForeground,
    fontSize: theme.titleSize,
    fontWeight: '600',
    textAlign: 'center',
  },
  footer: {
    width: '100%',
    alignItems: 'center',
    gap: theme.captionGap,
    paddingHorizontal: theme.dialogPadding,
    paddingVertical: theme.dialogPadding,
    borderTopWidth: 1,
    borderColor: theme.border,
  },
  footerLine: {
    color: theme.foreground,
    fontSize: theme.labelSize,
    fontWeight: '600',
    textAlign: 'center',
  },
  footerLinks: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: theme.actionGap,
  },
  footerLink: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
  footerRights: {
    color: theme.mutedForeground,
    fontSize: theme.labelSize,
  },
})

function pickHeroLook(plan: TeamPagePlan): StyleProp<ViewStyle> {
  if (plan.branded) {
    return [looks.hero, looks.heroBrand]
  }

  return looks.hero
}

function pickHeroActionVariant(
  isBranded: boolean,
  isPrimary: boolean,
): ButtonVariant {
  if (isBranded) {
    return isPrimary ? 'secondary' : 'outline'
  }

  return isPrimary ? 'primary' : 'outline'
}

function pickEyebrowLook(isBranded: boolean) {
  return isBranded ? [looks.eyebrow, looks.heroEyebrowBrand] : looks.eyebrow
}

function pickHeroTitleLook(isBranded: boolean) {
  return isBranded ? [looks.heroTitle, looks.heroTitleBrand] : looks.heroTitle
}

function pickHeroBodyLook(isBranded: boolean) {
  return isBranded ? [looks.heroBody, looks.heroBodyBrand] : looks.heroBody
}

function pickPortraitLook(
  large: boolean,
  glass: boolean,
): StyleProp<ViewStyle> {
  if (glass) {
    return large
      ? [looks.portraitPlate, looks.portraitLarge, looks.portraitGlass]
      : [looks.portraitPlate, looks.portraitGlass]
  }

  if (large) {
    return [looks.portraitPlate, looks.portraitLarge]
  }

  return looks.portraitPlate
}

function pickPortraitInitialsLook(glass: boolean) {
  return glass
    ? [looks.portraitInitials, looks.portraitInitialsGlass]
    : looks.portraitInitials
}

function pickCollageLook(index: number): StyleProp<ViewStyle> {
  const isWide = index % 3 == 0

  if (isWide) {
    return [looks.collageTile, looks.collageTileWide]
  }

  return looks.collageTile
}

function showSimpleMember(member: TeamMember) {
  return <SimpleMember key={member.id} member={member} />
}

function showMemberRow(member: TeamMember) {
  return <MemberRow key={member.id} member={member} />
}

function showMemberCard(member: TeamMember) {
  return <MemberCard key={member.id} member={member} />
}

function showGlassMemberCard(member: TeamMember) {
  return <GlassMemberCard key={member.id} member={member} />
}

function showCompactChip(member: TeamMember) {
  return <CompactChip key={member.id} member={member} />
}

export function planTeamPage(page: MarketingTeamPage): TeamPagePlan {
  switch (page) {
    case 'simpleGrid':
      return {
        align: 'center',
        branded: false,
        layout: 'simple',
        showRoles: false,
      }
    case 'directoryRows':
      return {
        align: 'left',
        branded: false,
        layout: 'directory',
        showRoles: true,
      }
    case 'profileCards':
      return {
        align: 'center',
        branded: false,
        layout: 'cards',
        showRoles: false,
      }
    case 'glassCards':
      return { align: 'left', branded: true, layout: 'glass', showRoles: false }
    case 'imageCollage':
      return {
        align: 'center',
        branded: false,
        layout: 'collage',
        showRoles: false,
      }
    case 'splitStory':
      return {
        align: 'left',
        branded: false,
        layout: 'story',
        showRoles: false,
      }
    case 'spotlight':
      return {
        align: 'center',
        branded: false,
        layout: 'spotlight',
        showRoles: false,
      }
    case 'hiringBoard':
      return { align: 'left', branded: true, layout: 'hiring', showRoles: true }
    case 'compactStrip':
      return {
        align: 'center',
        branded: false,
        layout: 'strip',
        showRoles: false,
      }
    case 'brandShowcase':
      return {
        align: 'left',
        branded: true,
        layout: 'showcase',
        showRoles: true,
      }
  }
}

export function pickVisibleMembers(
  members: readonly TeamMember[],
  page: MarketingTeamPage,
): readonly TeamMember[] {
  switch (page) {
    case 'compactStrip':
      return members.slice(0, 4)
    case 'imageCollage':
      return members.slice(0, 5)
    case 'glassCards':
      return members.slice(0, 4)
    case 'splitStory':
      return members.slice(0, 2)
    case 'spotlight':
      return members.slice(0, 1)
    case 'brandShowcase':
      return members.slice(0, 3)
    case 'simpleGrid':
    case 'directoryRows':
    case 'profileCards':
    case 'hiringBoard':
      return members
  }
}
