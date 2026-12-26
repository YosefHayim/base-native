import type { ReactElement } from 'react'
import {
  Image,
  type ImageStyle,
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native'

import { Badge } from './badge'
import { Button, type ButtonVariant } from './button'
import { Entrance, type EntrancePreset } from './entrance'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'

export type MarketingTeamVariant =
  | 'simple01'
  | 'simple02'
  | 'simple03'
  | 'simple04'
  | 'imageCard01'
  | 'imageCard02'
  | 'imageCard03'
  | 'imageCard04'
  | 'glass01'
  | 'glass02'
  | 'glass03'
  | 'glass04'
  | 'collage01'
  | 'collage02'

export type TeamLayoutFamily = 'simple' | 'imageCard' | 'glass' | 'collage'

export interface TeamLayout {
  family: TeamLayoutFamily
  columns: 1 | 2 | 3 | 4
}

export interface TeamMember {
  id: string
  name: string
  role: string
  bio: string
  initials: string
  location: string
  imageAddress: string | null
  imageLabel: string
}

export interface MarketingTeamCopy {
  eyebrow: string
  title: string
  supporting: string
  primaryAction: string
  secondaryAction: string
  profileAction: string
  heroImageAddress: string | null
  heroImageLabel: string
  heroInitials: string
  members: readonly TeamMember[]
}

interface MarketingTeamSectionsProps {
  copy: MarketingTeamCopy
  variant: MarketingTeamVariant
  style?: StyleProp<ViewStyle>
  entrance?: EntrancePreset
  onPrimaryPress?: () => void
  onSecondaryPress?: () => void
}

// The handlers travel with the words, so every layout hands them to its actions.
interface TeamContent extends MarketingTeamCopy {
  onPrimaryPress?: (() => void) | undefined
  onSecondaryPress?: (() => void) | undefined
}

type TeamTone = 'default' | 'glass'

type TeamPictureShape =
  'round' | 'square' | 'portrait' | 'wide' | 'hero' | 'fill'

interface TeamPictureProps {
  imageAddress: string | null
  imageLabel: string
  initials: string
  shape: TeamPictureShape
}

interface PictureLooks {
  image: ImageStyle
  plate: ViewStyle
  letters: TextStyle
}

interface TeamHeadingProps {
  align: 'center' | 'left'
  copy: MarketingTeamCopy
  showActions: boolean
  tone: TeamTone
}

interface TeamActionsProps {
  copy: TeamContent
  tone: TeamTone
}

interface NamedMemberProps {
  member: TeamMember
}

interface BioMemberProps {
  actionLabel: string
  member: TeamMember
}

interface OverlayMemberProps {
  member: TeamMember
  tone: TeamTone
}

interface OptionalPictureProps {
  member: TeamMember | undefined
}

function TeamPicture({
  imageAddress,
  imageLabel,
  initials,
  shape,
}: TeamPictureProps) {
  const looks = useLooks(describeLooks)
  const chosen = pickPictureLooks(shape, looks)

  const isPictureMissing = imageAddress == null

  if (isPictureMissing) {
    return (
      <View style={chosen.plate}>
        <Text style={chosen.letters}>{initials}</Text>
      </View>
    )
  }

  const pictureSource = { uri: imageAddress }

  return (
    <Image
      accessibilityLabel={imageLabel}
      resizeMode="cover"
      source={pictureSource}
      style={chosen.image}
    />
  )
}

function TeamActions({ copy, tone }: TeamActionsProps) {
  const looks = useLooks(describeLooks)
  // Glass actions sit on a dark picture in both themes, where a primary button vanishes in light.
  let primaryVariant: ButtonVariant = 'primary'

  if (tone == 'glass') {
    primaryVariant = 'outline'
  }

  function handlePrimaryPress() {
    copy.onPrimaryPress?.()
  }

  function handleSecondaryPress() {
    copy.onSecondaryPress?.()
  }

  return (
    <View style={looks.actions}>
      <Button
        label={copy.primaryAction}
        onPress={handlePrimaryPress}
        size="small"
        variant={primaryVariant}
      />
      <Button
        label={copy.secondaryAction}
        onPress={handleSecondaryPress}
        size="small"
        variant="secondary"
      />
    </View>
  )
}

function TeamHeading({ align, copy, showActions, tone }: TeamHeadingProps) {
  const looks = useLooks(describeLooks)
  const isCentered = align == 'center'
  const alignedLook = isCentered ? looks.headingCenter : looks.headingLeft
  const textAlignLook = isCentered ? looks.textCenter : looks.textLeft
  const isGlass = tone == 'glass'

  const eyebrowLook = isGlass ? looks.eyebrowGlass : looks.eyebrow
  const titleLook = isGlass ? looks.titleGlass : looks.title
  const supportingLook = isGlass ? looks.supportingGlass : looks.supporting

  return (
    <View style={[looks.heading, alignedLook]}>
      <Text style={eyebrowLook}>{copy.eyebrow}</Text>
      <Text accessibilityRole="header" style={[titleLook, textAlignLook]}>
        {copy.title}
      </Text>
      <Text style={[supportingLook, textAlignLook]}>{copy.supporting}</Text>
      {showActions ? <TeamActions copy={copy} tone={tone} /> : null}
    </View>
  )
}

function TeamRoundMember({ member }: NamedMemberProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.centeredColumn}>
      <TeamPicture
        imageAddress={member.imageAddress}
        imageLabel={member.imageLabel}
        initials={member.initials}
        shape="round"
      />
      <Text style={looks.memberName}>{member.name}</Text>
      <Text style={looks.memberRole}>{member.role}</Text>
    </View>
  )
}

function TeamBioMember({ actionLabel, member }: BioMemberProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.card}>
      <TeamPicture
        imageAddress={member.imageAddress}
        imageLabel={member.imageLabel}
        initials={member.initials}
        shape="square"
      />
      <Text style={looks.memberName}>{member.name}</Text>
      <Badge entrance="none" variant="secondary">
        {member.role}
      </Badge>
      <Text style={looks.memberBio}>{member.bio}</Text>
      <Text style={looks.link}>{actionLabel}</Text>
    </View>
  )
}

function TeamPanelMember({ member }: NamedMemberProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.panel}>
      <TeamPicture
        imageAddress={member.imageAddress}
        imageLabel={member.imageLabel}
        initials={member.initials}
        shape="square"
      />
      <View style={looks.grow}>
        <Text style={looks.memberName}>{member.name}</Text>
        <Text style={looks.memberRole}>{member.role}</Text>
        <Text style={looks.memberBio}>{member.bio}</Text>
        <Text style={looks.memberLocation}>{member.location}</Text>
      </View>
    </View>
  )
}

function TeamRowMember({ actionLabel, member }: BioMemberProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.rowMember}>
      <TeamPicture
        imageAddress={member.imageAddress}
        imageLabel={member.imageLabel}
        initials={member.initials}
        shape="square"
      />
      <View style={looks.grow}>
        <Text style={looks.memberName}>{member.name}</Text>
        <Text style={looks.memberRole}>{member.role}</Text>
      </View>
      <Text style={looks.memberLocation}>{member.location}</Text>
      <Text style={looks.link}>{actionLabel}</Text>
    </View>
  )
}

function TeamOverlayMember({ member, tone }: OverlayMemberProps) {
  const looks = useLooks(describeLooks)
  const isGlass = tone == 'glass'
  const plateLook = isGlass ? looks.glassOverlay : looks.darkOverlay

  return (
    <View style={looks.overlayCard}>
      <TeamPicture
        imageAddress={member.imageAddress}
        imageLabel={member.imageLabel}
        initials={member.initials}
        shape="portrait"
      />
      <View style={plateLook}>
        <Text style={looks.overlayName}>{member.name}</Text>
        <Text style={looks.overlayRole}>{member.role}</Text>
      </View>
    </View>
  )
}

function TeamWideMember({ member }: NamedMemberProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.wideCard}>
      <TeamPicture
        imageAddress={member.imageAddress}
        imageLabel={member.imageLabel}
        initials={member.initials}
        shape="wide"
      />
      <View style={looks.grow}>
        <Text style={looks.memberName}>{member.name}</Text>
        <Text style={looks.memberRole}>{member.role}</Text>
        <Text style={looks.memberBio}>{member.bio}</Text>
      </View>
    </View>
  )
}

function TeamCompactMember({ member }: NamedMemberProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.compactRow}>
      <TeamPicture
        imageAddress={member.imageAddress}
        imageLabel={member.imageLabel}
        initials={member.initials}
        shape="square"
      />
      <View style={looks.grow}>
        <Text style={looks.memberName}>{member.name}</Text>
        <Text style={looks.memberRole}>{member.role}</Text>
      </View>
    </View>
  )
}

function TeamBadgeMember({ member }: NamedMemberProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.centeredColumn}>
      <TeamPicture
        imageAddress={member.imageAddress}
        imageLabel={member.imageLabel}
        initials={member.initials}
        shape="portrait"
      />
      <Text style={looks.memberName}>{member.name}</Text>
      <Badge entrance="none" variant="outline">
        {member.role}
      </Badge>
    </View>
  )
}

function TeamGlassMember({ member }: NamedMemberProps) {
  const looks = useLooks(describeLooks)

  return (
    <View style={looks.glassCard}>
      <TeamPicture
        imageAddress={member.imageAddress}
        imageLabel={member.imageLabel}
        initials={member.initials}
        shape="square"
      />
      <Text style={looks.glassName}>{member.name}</Text>
      <Text style={looks.glassRole}>{member.role}</Text>
    </View>
  )
}

function showCollagePicture({ member }: OptionalPictureProps) {
  const isMemberMissing = member == null

  if (isMemberMissing) {
    return null
  }

  return (
    <TeamPicture
      imageAddress={member.imageAddress}
      imageLabel={member.imageLabel}
      initials={member.initials}
      shape="fill"
    />
  )
}

function showSimple01(copy: MarketingTeamCopy, tone: TeamTone, looks: Looks) {
  function showCell(member: TeamMember) {
    return (
      <View key={member.id} style={looks.cellThree}>
        <TeamRoundMember member={member} />
      </View>
    )
  }

  return (
    <View style={looks.section}>
      <TeamHeading align="center" copy={copy} showActions tone={tone} />
      <View style={looks.grid}>{copy.members.slice(0, 3).map(showCell)}</View>
    </View>
  )
}

function showSimple02(copy: MarketingTeamCopy, tone: TeamTone, looks: Looks) {
  function showCell(member: TeamMember) {
    return (
      <View key={member.id} style={looks.cellTwo}>
        <TeamBioMember actionLabel={copy.profileAction} member={member} />
      </View>
    )
  }

  return (
    <View style={looks.section}>
      <TeamHeading align="left" copy={copy} showActions={false} tone={tone} />
      <View style={looks.grid}>{copy.members.slice(0, 4).map(showCell)}</View>
      <TeamActions copy={copy} tone={tone} />
    </View>
  )
}

function showSimple03(copy: MarketingTeamCopy, tone: TeamTone, looks: Looks) {
  function showRow(member: TeamMember) {
    return (
      <TeamRowMember
        actionLabel={copy.profileAction}
        key={member.id}
        member={member}
      />
    )
  }

  return (
    <View style={looks.section}>
      <TeamHeading align="left" copy={copy} showActions={false} tone={tone} />
      <View style={looks.list}>{copy.members.map(showRow)}</View>
      <TeamActions copy={copy} tone={tone} />
    </View>
  )
}

function showSimple04(copy: MarketingTeamCopy, tone: TeamTone, looks: Looks) {
  function showCell(member: TeamMember) {
    return (
      <View key={member.id} style={looks.cellTwo}>
        <TeamPanelMember member={member} />
      </View>
    )
  }

  return (
    <View style={looks.section}>
      <TeamHeading align="center" copy={copy} showActions tone={tone} />
      <View style={looks.grid}>{copy.members.slice(0, 4).map(showCell)}</View>
    </View>
  )
}

function showImageCard01(
  copy: MarketingTeamCopy,
  tone: TeamTone,
  looks: Looks,
) {
  function showCell(member: TeamMember) {
    return (
      <View key={member.id} style={looks.cellThree}>
        <TeamOverlayMember member={member} tone={tone} />
      </View>
    )
  }

  return (
    <View style={looks.section}>
      <TeamHeading align="center" copy={copy} showActions={false} tone={tone} />
      <View style={looks.grid}>{copy.members.slice(0, 3).map(showCell)}</View>
      <TeamActions copy={copy} tone={tone} />
    </View>
  )
}

function showImageCard02(
  copy: MarketingTeamCopy,
  tone: TeamTone,
  looks: Looks,
) {
  function showCell(member: TeamMember) {
    return (
      <View key={member.id} style={looks.cellTwo}>
        <TeamWideMember member={member} />
      </View>
    )
  }

  return (
    <View style={looks.section}>
      <TeamHeading align="left" copy={copy} showActions tone={tone} />
      <View style={looks.grid}>{copy.members.slice(0, 4).map(showCell)}</View>
    </View>
  )
}

function showImageCard03(
  copy: MarketingTeamCopy,
  tone: TeamTone,
  looks: Looks,
): ReactElement {
  const remainingMembers = copy.members.slice(1, 3)

  function showSideMember(member: TeamMember) {
    return <TeamCompactMember key={member.id} member={member} />
  }

  const featuredMember = copy.members[0]

  const featuredCard =
    featuredMember == null ? null : (
      <View key={featuredMember.id} style={looks.featureMain}>
        <TeamPicture
          imageAddress={featuredMember.imageAddress}
          imageLabel={featuredMember.imageLabel}
          initials={featuredMember.initials}
          shape="portrait"
        />
        <Text style={looks.memberName}>{featuredMember.name}</Text>
        <Text style={looks.memberBio}>{featuredMember.bio}</Text>
      </View>
    )

  return (
    <View style={looks.section}>
      <TeamHeading align="left" copy={copy} showActions={false} tone={tone} />
      <View style={looks.featureRow}>
        {featuredCard}
        <View style={looks.featureSide}>
          {remainingMembers.map(showSideMember)}
        </View>
      </View>
      <TeamActions copy={copy} tone={tone} />
    </View>
  )
}

function showImageCard04(
  copy: MarketingTeamCopy,
  tone: TeamTone,
  looks: Looks,
) {
  function showCell(member: TeamMember) {
    return (
      <View key={member.id} style={looks.cellFour}>
        <TeamBadgeMember member={member} />
      </View>
    )
  }

  return (
    <View style={looks.section}>
      <TeamHeading align="center" copy={copy} showActions={false} tone={tone} />
      <View style={looks.grid}>{copy.members.slice(0, 4).map(showCell)}</View>
      <TeamActions copy={copy} tone={tone} />
    </View>
  )
}

function showGlass01(copy: MarketingTeamCopy, tone: TeamTone, looks: Looks) {
  return (
    <View style={looks.section}>
      <View style={looks.hero}>
        <TeamPicture
          imageAddress={copy.heroImageAddress}
          imageLabel={copy.heroImageLabel}
          initials={copy.heroInitials}
          shape="hero"
        />
        <View style={looks.heroVeil} />
        <View style={looks.heroPanel}>
          <TeamHeading align="center" copy={copy} showActions tone={tone} />
        </View>
      </View>
    </View>
  )
}

function showGlass02(copy: MarketingTeamCopy, tone: TeamTone, looks: Looks) {
  function showCell(member: TeamMember) {
    return (
      <View key={member.id} style={looks.cellThree}>
        <TeamGlassMember member={member} />
      </View>
    )
  }

  return (
    <View style={looks.section}>
      <View style={looks.hero}>
        <TeamPicture
          imageAddress={copy.heroImageAddress}
          imageLabel={copy.heroImageLabel}
          initials={copy.heroInitials}
          shape="hero"
        />
        <View style={looks.heroVeil} />
        <View style={looks.heroStack}>
          <TeamHeading align="center" copy={copy} showActions tone={tone} />
          <View style={looks.grid}>
            {copy.members.slice(0, 3).map(showCell)}
          </View>
        </View>
      </View>
    </View>
  )
}

function showGlass03(copy: MarketingTeamCopy, tone: TeamTone, looks: Looks) {
  function showCopyMember(member: TeamMember) {
    return <TeamCompactMember key={member.id} member={member} />
  }

  const plateMembers = copy.members.slice(0, 2)
  const copyMembers = copy.members.slice(1, 3)
  const plateName = plateMembers[0]

  return (
    <View style={looks.section}>
      <View style={looks.splitRow}>
        <View style={looks.splitPicture}>
          <TeamPicture
            imageAddress={copy.heroImageAddress}
            imageLabel={copy.heroImageLabel}
            initials={copy.heroInitials}
            shape="hero"
          />
          <View style={looks.heroVeil} />
          <View
            style={
              tone == 'glass'
                ? [looks.splitPlate, looks.splitPlateGlass]
                : looks.splitPlate
            }
          >
            <Text style={looks.overlayName}>
              {plateName == null ? copy.title : plateName.name}
            </Text>
            {plateMembers.map(function showRole(member: TeamMember) {
              return (
                <Text key={member.id} style={looks.overlayRole}>
                  {member.role}
                </Text>
              )
            })}
          </View>
        </View>
        <View style={looks.splitCopy}>
          <TeamHeading align="left" copy={copy} showActions tone="default" />
          <View style={looks.list}>{copyMembers.map(showCopyMember)}</View>
        </View>
      </View>
    </View>
  )
}

function showGlass04(copy: MarketingTeamCopy, tone: TeamTone, looks: Looks) {
  function showCell(member: TeamMember) {
    return (
      <View key={member.id} style={looks.cellTwo}>
        <TeamGlassMember member={member} />
      </View>
    )
  }

  return (
    <View style={looks.section}>
      <View style={looks.hero}>
        <TeamPicture
          imageAddress={copy.heroImageAddress}
          imageLabel={copy.heroImageLabel}
          initials={copy.heroInitials}
          shape="hero"
        />
        <View style={looks.heroVeil} />
        <View style={looks.heroStack}>
          <TeamHeading
            align="center"
            copy={copy}
            showActions={false}
            tone={tone}
          />
          <View style={looks.grid}>
            {copy.members.slice(2, 4).map(showCell)}
          </View>
          <TeamActions copy={copy} tone={tone} />
        </View>
      </View>
    </View>
  )
}

function showCollage01(copy: MarketingTeamCopy, tone: TeamTone, looks: Looks) {
  const collageMembers = copy.members.slice(0, 3)

  function showListMember(member: TeamMember) {
    return <TeamCompactMember key={member.id} member={member} />
  }

  return (
    <View style={looks.section}>
      <View style={looks.splitRow}>
        <View style={looks.collageLeft}>
          <View style={looks.collageLarge}>
            {showCollagePicture({ member: collageMembers[0] })}
          </View>
          <View style={looks.collageSmallStack}>
            <View style={looks.collageSmall}>
              {showCollagePicture({ member: collageMembers[1] })}
            </View>
            <View style={looks.collageSmall}>
              {showCollagePicture({ member: collageMembers[2] })}
            </View>
          </View>
        </View>
        <View style={looks.collageRight}>
          <TeamHeading
            align="left"
            copy={copy}
            showActions={false}
            tone={tone}
          />
          <View style={looks.list}>{collageMembers.map(showListMember)}</View>
          <TeamActions copy={copy} tone={tone} />
        </View>
      </View>
    </View>
  )
}

function showCollage02(copy: MarketingTeamCopy, tone: TeamTone, looks: Looks) {
  function showTile(member: TeamMember) {
    return (
      <View key={member.id} style={looks.collageTile}>
        {showCollagePicture({ member })}
      </View>
    )
  }

  return (
    <View style={looks.section}>
      <View style={looks.grid}>{copy.members.slice(0, 4).map(showTile)}</View>
      <TeamHeading align="center" copy={copy} showActions tone={tone} />
    </View>
  )
}

export function MarketingTeamSections({
  copy,
  variant,
  style,
  entrance = 'rise',
  onPrimaryPress,
  onSecondaryPress,
}: MarketingTeamSectionsProps) {
  const looks = useLooks(describeLooks)
  const content: TeamContent = { ...copy, onPrimaryPress, onSecondaryPress }

  const body = showTeamBody(variant, content, looks)

  return (
    <Entrance preset={entrance} style={[looks.fill, style]}>
      <View style={looks.section}>{body}</View>
    </Entrance>
  )
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    fill: {
      width: '100%',
    },
    section: {
      alignSelf: 'stretch',
      gap: theme.dialogGap,
      width: '100%',
    },
    grid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.dialogGap,
      width: '100%',
      marginTop: theme.actionGap,
    },
    cellTwo: {
      flexBasis: 260,
      flexGrow: 1,
    },
    cellThree: {
      flexBasis: 180,
      flexGrow: 1,
    },
    cellFour: {
      flexBasis: 140,
      flexGrow: 1,
    },
    heading: {
      gap: theme.captionGap,
      maxWidth: 640,
      width: '100%',
    },
    headingCenter: {
      alignItems: 'center',
    },
    headingLeft: {
      alignItems: 'flex-start',
    },
    textLeft: {
      textAlign: 'left',
    },
    textCenter: {
      textAlign: 'center',
    },
    eyebrow: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
      fontWeight: '600',
    },
    eyebrowGlass: {
      color: theme.viewerInk,
      fontSize: theme.labelSize,
      fontWeight: '600',
    },
    title: {
      color: theme.foreground,
      fontSize: theme.pageTitleSize,
      fontWeight: '600',
    },
    titleGlass: {
      color: theme.viewerInk,
      fontSize: theme.pageTitleSize,
      fontWeight: '600',
    },
    supporting: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
      lineHeight: 20,
    },
    supportingGlass: {
      color: theme.viewerInk,
      fontSize: theme.labelSize,
      lineHeight: 20,
    },
    actions: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.actionGap,
      marginTop: theme.actionGap,
    },
    centeredColumn: {
      alignItems: 'center',
      gap: theme.captionGap,
    },
    grow: {
      flexGrow: 1,
      flexShrink: 1,
    },
    memberName: {
      color: theme.foreground,
      fontSize: theme.labelSize,
      fontWeight: '600',
    },
    memberRole: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
      marginBottom: 4,
    },
    memberBio: {
      color: theme.mutedForeground,
      fontSize: theme.labelSize,
      lineHeight: 20,
    },
    memberLocation: {
      color: theme.mutedForeground,
      fontSize: 12,
      marginTop: 4,
    },
    link: {
      color: theme.primaryInk,
      fontSize: theme.labelSize,
      fontWeight: '500',
    },
    card: {
      backgroundColor: theme.card,
      borderRadius: theme.radiusLarge,
      borderWidth: 1,
      borderColor: theme.border,
      gap: theme.actionGap,
      padding: theme.dialogGap,
      width: '100%',
    },
    panel: {
      alignItems: 'center',
      backgroundColor: theme.card,
      borderRadius: theme.radiusMedium,
      borderWidth: 1,
      borderColor: theme.border,
      flexDirection: 'row',
      gap: theme.dialogGap,
      padding: theme.dialogGap,
      width: '100%',
    },
    list: {
      gap: theme.actionGap,
      width: '100%',
    },
    rowMember: {
      flexWrap: 'wrap',
      alignItems: 'center',
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
      flexDirection: 'row',
      gap: theme.dialogGap,
      paddingVertical: theme.actionGap,
      width: '100%',
    },
    overlayCard: {
      borderRadius: theme.radiusLarge,
      overflow: 'hidden',
      position: 'relative',
      width: '100%',
    },
    darkOverlay: {
      backgroundColor: theme.viewerControl,
      bottom: 0,
      gap: theme.captionGap,
      padding: theme.dialogGap,
      position: 'absolute',
      start: 0,
      end: 0,
    },
    glassOverlay: {
      borderColor: theme.ring,
      borderRadius: theme.radiusMedium,
      borderWidth: 1,
      backgroundColor: theme.viewerControl,
      bottom: theme.actionGap,
      gap: theme.captionGap,
      padding: theme.dialogGap,
      position: 'absolute',
      start: theme.actionGap,
      end: theme.actionGap,
    },
    overlayName: {
      color: theme.viewerInk,
      fontSize: theme.bodySize,
      fontWeight: '600',
    },
    overlayRole: {
      color: theme.viewerInk,
      fontSize: theme.labelSize,
    },
    wideCard: {
      alignItems: 'center',
      backgroundColor: theme.card,
      borderRadius: theme.radiusMedium,
      borderWidth: 1,
      borderColor: theme.border,
      flexDirection: 'row',
      gap: theme.dialogGap,
      padding: theme.dialogGap,
      width: '100%',
    },
    compactRow: {
      alignItems: 'center',
      flexDirection: 'row',
      gap: theme.actionGap,
      width: '100%',
    },
    featureRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.dialogGap,
      width: '100%',
    },
    featureMain: {
      gap: theme.actionGap,
      flexBasis: 280,
      flexGrow: 3,
    },
    featureSide: {
      gap: theme.dialogGap,
      flexBasis: 200,
      flexGrow: 2,
    },
    hero: {
      alignItems: 'center',
      borderRadius: theme.radiusLarge,
      justifyContent: 'center',
      minHeight: 320,
      overflow: 'hidden',
      padding: theme.dialogPadding,
      position: 'relative',
      width: '100%',
    },
    heroVeil: {
      ...StyleSheet.absoluteFill,
      backgroundColor: theme.scrim,
    },
    heroPanel: {
      borderColor: theme.ring,
      borderRadius: theme.radiusLarge,
      borderWidth: 1,
      gap: theme.captionGap,
      maxWidth: 560,
      padding: theme.dialogPadding,
      width: '100%',
    },
    heroStack: {
      gap: theme.dialogGap,
      width: '100%',
    },
    glassCard: {
      alignItems: 'center',
      backgroundColor: theme.scrim,
      borderColor: theme.ring,
      borderRadius: theme.radiusMedium,
      borderWidth: 1,
      gap: theme.captionGap,
      padding: theme.dialogGap,
      width: '100%',
    },
    glassName: {
      color: theme.viewerInk,
      fontSize: theme.labelSize,
      fontWeight: '600',
    },
    glassRole: {
      color: theme.viewerInk,
      fontSize: theme.labelSize,
    },
    splitRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: theme.dialogGap,
      width: '100%',
    },
    splitPicture: {
      borderRadius: theme.radiusLarge,
      justifyContent: 'flex-end',
      minHeight: 320,
      overflow: 'hidden',
      padding: theme.dialogPadding,
      position: 'relative',
      flexBasis: 260,
      flexGrow: 1,
    },
    splitPlate: {
      backgroundColor: theme.scrim,
      borderColor: theme.border,
      borderRadius: theme.radiusMedium,
      borderWidth: 1,
      gap: theme.captionGap,
      padding: theme.dialogGap,
    },
    splitPlateGlass: {
      borderColor: theme.ring,
    },
    splitCopy: {
      gap: theme.dialogGap,
      flexBasis: 260,
      flexGrow: 1,
    },
    collageLeft: {
      flexDirection: 'row',
      gap: theme.actionGap,
      height: 280,
      flexBasis: 260,
      flexGrow: 1,
    },
    collageLarge: {
      borderRadius: theme.radiusLarge,
      overflow: 'hidden',
      width: '60%',
    },
    collageSmallStack: {
      gap: theme.actionGap,
      height: '100%',
      width: '38%',
    },
    collageSmall: {
      borderRadius: theme.radiusMedium,
      flexGrow: 1,
      overflow: 'hidden',
    },
    collageRight: {
      gap: theme.dialogGap,
      flexBasis: 260,
      flexGrow: 1,
    },
    collageTile: {
      flexBasis: 140,
      flexGrow: 1,
      borderRadius: theme.radiusMedium,
      height: 160,
      overflow: 'hidden',
    },
    roundImage: {
      borderRadius: 40,
      height: 80,
      width: 80,
    },
    roundPlate: {
      backgroundColor: theme.secondary,
      alignItems: 'center',
      borderRadius: 40,
      height: 80,
      justifyContent: 'center',
      width: 80,
    },
    squareImage: {
      borderRadius: theme.radiusMedium,
      height: 88,
      width: 88,
    },
    squarePlate: {
      backgroundColor: theme.secondary,
      alignItems: 'center',
      borderRadius: theme.radiusMedium,
      height: 88,
      justifyContent: 'center',
      width: 88,
    },
    portraitImage: {
      borderRadius: theme.radiusMedium,
      height: 180,
      width: '100%',
    },
    portraitPlate: {
      backgroundColor: theme.secondary,
      alignItems: 'center',
      borderRadius: theme.radiusMedium,
      height: 180,
      justifyContent: 'center',
      width: '100%',
    },
    wideImage: {
      borderRadius: theme.radiusMedium,
      height: 144,
      width: 128,
    },
    widePlate: {
      alignItems: 'center',
      borderRadius: theme.radiusMedium,
      height: 144,
      justifyContent: 'center',
      width: 128,
    },
    heroImage: {
      ...StyleSheet.absoluteFill,
    },
    // The heading sits over the middle of this plate, so the initials stay in the corner.
    heroPlate: {
      ...StyleSheet.absoluteFill,
      alignItems: 'flex-start',
      backgroundColor: theme.viewerBackground,
      paddingHorizontal: theme.dialogGap,
      paddingTop: theme.switchInset,
    },
    heroLetters: {
      color: theme.viewerInk,
      fontSize: theme.labelSize,
      fontWeight: '600',
    },
    fillImage: {
      height: '100%',
      width: '100%',
    },
    fillPlate: {
      alignItems: 'center',
      height: '100%',
      justifyContent: 'center',
      width: '100%',
    },
    pictureLetters: {
      color: theme.mutedForeground,
      fontSize: theme.titleSize,
      fontWeight: '600',
      textAlign: 'center',
    },
  })

  return looks
}

type Looks = ReturnType<typeof describeLooks>

export function readTeamLayout(variant: MarketingTeamVariant): TeamLayout {
  switch (variant) {
    case 'simple01':
      return { family: 'simple', columns: 3 }
    case 'simple02':
      return { family: 'simple', columns: 2 }
    case 'simple03':
      return { family: 'simple', columns: 1 }
    case 'simple04':
      return { family: 'simple', columns: 2 }

    case 'imageCard01':
      return { family: 'imageCard', columns: 3 }
    case 'imageCard02':
      return { family: 'imageCard', columns: 2 }
    case 'imageCard03':
      return { family: 'imageCard', columns: 2 }
    case 'imageCard04':
      return { family: 'imageCard', columns: 4 }

    case 'glass01':
      return { family: 'glass', columns: 1 }
    case 'glass02':
      return { family: 'glass', columns: 3 }
    case 'glass03':
      return { family: 'glass', columns: 2 }
    case 'glass04':
      return { family: 'glass', columns: 2 }

    case 'collage01':
      return { family: 'collage', columns: 2 }
    case 'collage02':
      return { family: 'collage', columns: 4 }
  }
}

function pickPictureLooks(shape: TeamPictureShape, looks: Looks): PictureLooks {
  switch (shape) {
    case 'round':
      return {
        image: looks.roundImage,
        plate: looks.roundPlate,
        letters: looks.pictureLetters,
      }
    case 'square':
      return {
        image: looks.squareImage,
        plate: looks.squarePlate,
        letters: looks.pictureLetters,
      }
    case 'portrait':
      return {
        image: looks.portraitImage,
        plate: looks.portraitPlate,
        letters: looks.pictureLetters,
      }
    case 'wide':
      return {
        image: looks.wideImage,
        plate: looks.widePlate,
        letters: looks.pictureLetters,
      }
    case 'hero':
      return {
        image: looks.heroImage,
        plate: looks.heroPlate,
        letters: looks.heroLetters,
      }
    case 'fill':
      return {
        image: looks.fillImage,
        plate: looks.fillPlate,
        letters: looks.pictureLetters,
      }
  }
}

function showTeamBody(
  variant: MarketingTeamVariant,
  copy: MarketingTeamCopy,
  looks: Looks,
): ReactElement {
  const layout = readTeamLayout(variant)
  const tone: TeamTone = layout.family == 'glass' ? 'glass' : 'default'

  switch (variant) {
    case 'simple01':
      return showSimple01(copy, tone, looks)
    case 'simple02':
      return showSimple02(copy, tone, looks)
    case 'simple03':
      return showSimple03(copy, tone, looks)
    case 'simple04':
      return showSimple04(copy, tone, looks)

    case 'imageCard01':
      return showImageCard01(copy, tone, looks)
    case 'imageCard02':
      return showImageCard02(copy, tone, looks)
    case 'imageCard03':
      return showImageCard03(copy, tone, looks)
    case 'imageCard04':
      return showImageCard04(copy, tone, looks)

    case 'glass01':
      return showGlass01(copy, tone, looks)
    case 'glass02':
      return showGlass02(copy, tone, looks)
    case 'glass03':
      return showGlass03(copy, tone, looks)
    case 'glass04':
      return showGlass04(copy, tone, looks)

    case 'collage01':
      return showCollage01(copy, tone, looks)
    case 'collage02':
      return showCollage02(copy, tone, looks)
  }
}

prepareLooks(describeLooks)
