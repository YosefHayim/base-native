import type { ReactNode } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { PlusIcon } from '../../icons/single/plus-glyph'
import { Entrance } from '../../motion/entrance/entrance'
import { Avatar, pickAvatarSize } from '../../people/avatar/avatar'
import type { DrawnPerson } from '../../people/people-description'
import { Text } from '../../words-and-labels/text/text'

// Who sits at the table. Without a picture, they get their own drawing.
export interface InviteGuest {
  name: string
  picture?: ReactNode
  // How that drawing looks, as in Avatar.
  person?: Partial<DrawnPerson> | undefined
}

interface InviteTableProps {
  person: InviteGuest
  joinedFriends: readonly (InviteGuest & { id: string })[]
  onFreeSeat: () => void
}

// Everyone who came sits next to the person who invited them, and one place is
// always kept free for the next friend. The names and the share button stand
// below, so a screen reader skips the faces.
export function InviteTable({
  person,
  joinedFriends,
  onFreeSeat,
}: InviteTableProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const seatedFriends = joinedFriends.slice(0, MOST_SEATS)
  const standingCount = joinedFriends.length - seatedFriends.length

  const side = pickAvatarSize('xl', design)
  const seatSize = { width: side, height: side, borderRadius: side / 2 }

  return (
    <View aria-hidden={true} style={styles.table}>
      <View style={styles.seat}>
        {person.picture ?? (
          <Avatar
            entrance="none"
            name={person.name}
            person={person.person}
            size="xl"
          />
        )}
      </View>

      {seatedFriends.map(function showFriend(friend) {
        return (
          <Entrance key={friend.id} preset="pop" style={styles.seat}>
            {friend.picture ?? (
              <Avatar
                entrance="none"
                name={friend.name}
                person={friend.person}
                size="xl"
              />
            )}
          </Entrance>
        )
      })}

      <Pressable
        focusable={false}
        style={[styles.freeSeat, seatSize]}
        onPress={onFreeSeat}
      >
        {standingCount > 0 && (
          <Text style={styles.standing}>+{standingCount}</Text>
        )}
        {standingCount == 0 && (
          <PlusIcon color={design.mutedForeground} height={24} width={24} />
        )}
      </Pressable>
    </View>
  )
}

const MOST_SEATS = 3

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    table: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    // Seats move closer together when there are many, and the faces keep their size.
    seat: {
      flexShrink: 1,
      minWidth: 0,
      marginEnd: -8,
    },
    freeSeat: {
      flexShrink: 0,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1.5,
      borderStyle: 'dashed',
      borderColor: design.ring,
      backgroundColor: design.background,
    },
    standing: {
      color: design.foreground,
      fontSize: 17,
      fontWeight: '600',
    },
  })

  return styles
}

prepareStyles(createStyles)
