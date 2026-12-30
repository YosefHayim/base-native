/* eslint-disable react-native/no-unused-styles -- the parts read these by name */
import { StyleSheet } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Toggle } from './toggle'
import {
  ToggleGroupBox,
  ToggleGroupChoice,
  type ToggleGroupItemProps,
  type ToggleGroupProps,
} from './toggle-group-parts'

export function ToggleGroup(groupProps: ToggleGroupProps) {
  const looks = useStyles(createStyles)

  return <ToggleGroupBox groupProps={groupProps} looks={looks} />
}

export function ToggleGroupItem(settings: ToggleGroupItemProps) {
  const looks = useStyles(createStyles)

  return <ToggleGroupChoice {...settings} looks={looks} toggle={Toggle} />
}

function createStyles(design: Design) {
  return StyleSheet.create({
    row: {
      alignItems: 'center',
      alignSelf: 'flex-start',
      flexDirection: 'row',
    },
    column: {
      alignItems: 'center',
      alignSelf: 'flex-start',
      flexDirection: 'column',
    },
    // Without spacing the toggles touch.
    joined: {
      gap: 0,
    },
    fillRoomJoined: {
      overflow: 'hidden',
      borderRadius: design.radiusMedium,
    },
    // The fill that travels from one choice to the next.
    fill: {
      backgroundColor: design.secondary,
    },
    fillCorner: {
      borderRadius: design.radiusMedium,
    },
    square: {
      borderRadius: 0,
    },
    stretched: {
      alignSelf: 'stretch',
    },
    leadingRowCorners: {
      borderBottomStartRadius: design.radiusMedium,
      borderTopStartRadius: design.radiusMedium,
    },
    trailingRowCorners: {
      borderBottomEndRadius: design.radiusMedium,
      borderTopEndRadius: design.radiusMedium,
    },
    leadingColumnCorners: {
      borderTopEndRadius: design.radiusMedium,
      borderTopStartRadius: design.radiusMedium,
    },
    trailingColumnCorners: {
      borderBottomEndRadius: design.radiusMedium,
      borderBottomStartRadius: design.radiusMedium,
    },
    // Joined outline toggles share an edge, so one of the two is left out.
    collapseStart: {
      borderStartWidth: 0,
    },
    collapseTop: {
      borderTopWidth: 0,
    },
  })
}

prepareStyles(createStyles)
