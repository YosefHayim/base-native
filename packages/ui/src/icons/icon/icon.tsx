import { DrawnIcon } from './drawn-icon'
import { type IconName, readIconDefinition } from './icon-registry'
import type { DrawnIconProps } from './icon-shapes'

export type { IconGroup, IconName } from './icon-registry'
export { listIconGroups, listIconNames } from './icon-registry'

export interface IconProps extends DrawnIconProps {
  name: IconName
}

// For an icon whose name the app chooses. It brings all the drawings, so a part
// that always shows the same one imports it from the folder "single".
export function Icon({ name, strokeWidth, ...look }: IconProps) {
  const definition = readIconDefinition(name)

  return (
    <DrawnIcon
      {...look}
      shapes={definition.shapes}
      strokeWidth={strokeWidth ?? definition.strokeWidth}
      turnsInRightToLeft={definition.turnsInRightToLeft}
    />
  )
}
