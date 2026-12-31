import { View } from 'react-native'

import { Avatar, AvatarImage } from '../../people/avatar/avatar'
import type { ConversationPerson } from '../conversation-bar/parts'

interface PersonPictureProps {
  person: ConversationPerson
}

// Stands above the first words of an empty conversation. A screen reader skips
// it, because those words say the name.
export function PersonPicture({ person }: PersonPictureProps) {
  return (
    <View aria-hidden={true}>
      <Avatar
        entrance="none"
        name={person.name}
        person={person.person}
        size="xl"
      >
        {person.photo != null && <AvatarImage src={person.photo} />}
      </Avatar>
    </View>
  )
}
