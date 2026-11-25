import {
  Avatar,
  AvatarBadge,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from 'base-native/avatar'
import copy from '@/copy/avatar.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

function AvatarGroupSample() {
  return (
    <AvatarGroup>
      <Avatar entrance="none">
        <AvatarImage
          alt={copy.brokenImageLabel}
          src={copy.brokenImageAddress}
        />
        <AvatarFallback>{copy.fallbackLetters}</AvatarFallback>
      </Avatar>

      <Avatar entrance="none">
        <AvatarFallback>{copy.secondLetters}</AvatarFallback>
      </Avatar>

      <AvatarGroupCount>{copy.extraCount}</AvatarGroupCount>
    </AvatarGroup>
  )
}

function AvatarBadgeSample() {
  return (
    <Avatar entrance="none">
      <AvatarFallback>{copy.badgeLetters}</AvatarFallback>
      <AvatarBadge />
    </Avatar>
  )
}

export function AvatarPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.picturesNote} title={copy.picturesTitle}>
        <SampleCase api={copy.groupApi} name={copy.groupName} span="third">
          <AvatarGroupSample />
        </SampleCase>

        <SampleCase api={copy.badgeApi} name={copy.badgeName} span="third">
          <AvatarBadgeSample />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}
