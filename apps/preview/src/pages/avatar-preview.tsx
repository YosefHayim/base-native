import {
  Avatar,
  AvatarBadge,
  type AvatarDrawingFamily,
  AvatarFallback,
  AvatarGroup,
  AvatarGroupCount,
  AvatarImage,
} from 'base-native/avatar'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/avatar.json'
import { SampleBoard, SampleCase, SampleGroup } from '@/docs/sample-case'

interface FamilySampleProps {
  drawing: AvatarDrawingFamily
}

function FamilySample({ drawing }: FamilySampleProps) {
  return (
    <View style={looks.people}>
      {copy.samplePeople.map(function showPerson(name) {
        return (
          <Avatar
            drawing={drawing}
            entrance="none"
            key={name}
            name={name}
            size="lg"
          />
        )
      })}
    </View>
  )
}

function AvatarGroupSample() {
  return (
    <AvatarGroup>
      {copy.samplePeople.slice(0, 3).map(function showPerson(name) {
        return <Avatar entrance="none" key={name} name={name} />
      })}

      <AvatarGroupCount>{copy.extraCount}</AvatarGroupCount>
    </AvatarGroup>
  )
}

export function AvatarPreview() {
  return (
    <SampleBoard>
      <SampleGroup note={copy.drawingsNote} title={copy.drawingsTitle}>
        <SampleCase
          api={copy.charactersApi}
          name={copy.showcaseCharacters}
          span="half"
        >
          <FamilySample drawing="characters" />
        </SampleCase>

        <SampleCase
          api={copy.animalsApi}
          name={copy.showcaseAnimals}
          span="half"
        >
          <FamilySample drawing="animals" />
        </SampleCase>

        <SampleCase api={copy.formsApi} name={copy.showcaseForms} span="half">
          <FamilySample drawing="forms" />
        </SampleCase>

        <SampleCase api={copy.worldsApi} name={copy.showcaseWorlds} span="half">
          <FamilySample drawing="worlds" />
        </SampleCase>

        <SampleCase
          api={copy.signalsApi}
          name={copy.showcaseSignals}
          span="half"
        >
          <FamilySample drawing="signals" />
        </SampleCase>
      </SampleGroup>

      <SampleGroup note={copy.picturesNote} title={copy.picturesTitle}>
        <SampleCase api={copy.photoApi} name={copy.photoName} span="half">
          <Avatar entrance="none" name={copy.brokenImageLabel} size="lg">
            <AvatarImage src={copy.brokenImageAddress} />
          </Avatar>
        </SampleCase>

        <SampleCase api={copy.lettersApi} name={copy.lettersName} span="half">
          <Avatar entrance="none" size="lg">
            <AvatarFallback>{copy.fallbackLetters}</AvatarFallback>
          </Avatar>
        </SampleCase>

        <SampleCase api={copy.badgeApi} name={copy.badgeName} span="half">
          <Avatar entrance="none" name={copy.badgePerson} size="lg">
            <AvatarBadge />
          </Avatar>
        </SampleCase>

        <SampleCase api={copy.groupApi} name={copy.groupName} span="half">
          <AvatarGroupSample />
        </SampleCase>
      </SampleGroup>
    </SampleBoard>
  )
}

const looks = StyleSheet.create({
  people: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
})
