import {
  type DrawnElement,
  listPanelSettings,
  readStartValues,
} from '@/docs/playground-section/drawing'
import {
  type Playground,
  readControlName,
} from '@/docs/playground-section/playground'
import {
  isEntrance,
  type SettingValues,
} from '@/docs/playground-section/settings'

// What the settings show before anybody changes them: the values that the
// example on the stage gives its control.
export function readExampleValues(
  playground: Playground,
  control: DrawnElement | null,
): SettingValues {
  const startValues = readStartValues(playground)

  if (control == null) {
    return startValues
  }

  const controlName = readControlName(playground)
  const controlValues = readStartValues({ ...playground, start: control })
  const exampleValues = { ...startValues }

  for (const { id, partName } of listPanelSettings(playground)) {
    if (partName == controlName) {
      exampleValues[id] = controlValues[id]
    }
  }

  return exampleValues
}

// The code names the simple values of the example too, so it is the code of what
// stands on the stage. How the example comes in belongs to this website.
export function readValuesForCode(
  playground: Playground,
  control: DrawnElement | null,
): SettingValues {
  const valuesForCode: Record<string, unknown> = {}

  if (control == null) {
    return valuesForCode
  }

  const exampleValues = readExampleValues(playground, control)

  for (const setting of listPanelSettings(playground)) {
    const exampleValue = exampleValues[setting.id]
    const isSimple = ['string', 'number', 'boolean'].includes(
      typeof exampleValue,
    )

    if (
      setting.name in control.props &&
      isSimple &&
      isEntrance(setting) == false
    ) {
      valuesForCode[setting.id] = exampleValue
    }
  }

  return valuesForCode
}
