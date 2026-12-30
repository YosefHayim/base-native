import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { Avatar, AvatarFallback, AvatarGroup } from 'touchmade/avatar'
import type { Design } from 'touchmade/design'
import { prepareStyles, useStyles } from 'touchmade/design-provider'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from 'touchmade/dropdown-menu'
import { Icon } from 'touchmade/icon'
import { Text } from 'touchmade/text'

import copy from '@/copy/pottery-studio.json'

export function StudioBar() {
  const styles = useStyles(createStyles)
  const [isPaused, setIsPaused] = useState(false)

  return (
    <View style={styles.bar}>
      <View style={styles.words}>
        <Text style={styles.name}>{copy.name}</Text>
        <Text style={styles.day}>{copy.today}</Text>
      </View>

      <DropdownMenu entrance="none">
        <DropdownMenuTrigger style={styles.newButton}>
          <Icon color="primaryForeground" height={14} name="plus" width={14} />
          <Text style={styles.newLabel}>{copy.newLabel}</Text>
        </DropdownMenuTrigger>

        <DropdownMenuContent>
          <DropdownMenuLabel>{copy.newMenuTitle}</DropdownMenuLabel>

          {copy.newChoices.map(function showNewChoice(choice) {
            return <DropdownMenuItem key={choice}>{choice}</DropdownMenuItem>
          })}

          <DropdownMenuSeparator />

          <DropdownMenuCheckboxItem
            checked={isPaused}
            onCheckedChange={setIsPaused}
          >
            {copy.pauseBookings}
          </DropdownMenuCheckboxItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AvatarGroup>
        {copy.teacherInitials.map(function showTeacher(initials) {
          return (
            <Avatar entrance="none" key={initials}>
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
          )
        })}
      </AvatarGroup>
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    bar: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingHorizontal: 4,
    },
    words: {
      flex: 1,
      minWidth: 0,
    },
    name: {
      color: design.foreground,
      fontSize: design.titleSize,
      fontWeight: '600',
    },
    day: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
    },
    newButton: {
      height: design.controlHeight,
      flexDirection: 'row',
      alignItems: 'center',
      gap: design.actionGap,
      paddingHorizontal: design.buttonPaddingSmall,
      borderRadius: design.radiusMedium,
      backgroundColor: design.primary,
    },
    newLabel: {
      color: design.primaryForeground,
      fontSize: design.labelSize,
      fontWeight: '500',
    },
  })

  return styles
}

prepareStyles(createStyles)
