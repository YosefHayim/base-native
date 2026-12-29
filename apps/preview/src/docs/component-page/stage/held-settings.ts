import { listElements } from '@/docs/playground-section/drawing'
import {
  type Playground,
  readSettingChange,
} from '@/docs/playground-section/playground'

export interface HeldSetting {
  settingName: string
  // What the control calls when somebody uses it, such as onValueChange.
  handlerName: string
  pickValue: (nextValue: unknown) => unknown
}

// The settings that also change when somebody uses the control itself.
export function listHeldSettings(playground: Playground): HeldSetting[] {
  const heldSettings: HeldSetting[] = []

  for (const element of listElements(playground.start)) {
    for (const [handlerName, handler] of Object.entries(element.props)) {
      const change = readSettingChange(handler)

      if (change != null) {
        heldSettings.push({
          settingName: change.settingName,
          handlerName,
          pickValue: function pickValue(nextValue) {
            if (change.fixedValue != null) {
              return change.fixedValue.value
            }

            return nextValue
          },
        })
      }
    }
  }

  return heldSettings
}
