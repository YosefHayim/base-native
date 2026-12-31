import { kitComponents, kitScreens } from 'touchmade-command/kit-list'

export function findPartTitle(name: string) {
  const part = [...kitComponents, ...kitScreens].find(
    function hasName(kitPart) {
      return kitPart.name == name
    },
  )

  return part?.title ?? name
}
