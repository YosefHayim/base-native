import { Avatar, AvatarFallback, AvatarGroup } from 'base-native/avatar'
import type { Design } from 'base-native/design'
import { prepareLooks, useLooks } from 'base-native/design-provider'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from 'base-native/dropdown-menu'
import { Icon } from 'base-native/icon'
import { Text } from 'base-native/text'
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import copy from '@/copy/pottery-studio.json'

export function StudioBar() {
  const looks = useLooks(describeLooks)
  const [isPaused, setIsPaused] = useState(false)

  return (
    <View style={looks.bar}>
      <View style={looks.words}>
        <Text style={looks.name}>{copy.name}</Text>
        <Text style={looks.day}>{copy.today}</Text>
      </View>

      <DropdownMenu entrance="none">
        <DropdownMenuTrigger style={looks.newButton}>
          <Icon color="primaryForeground" height={14} name="plus" width={14} />
          <Text style={looks.newLabel}>{copy.newLabel}</Text>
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

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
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

  return looks
}

prepareLooks(describeLooks)
