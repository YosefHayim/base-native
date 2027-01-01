import { SvgXml } from 'react-native-svg'
import { useDesign } from 'touchmade/design-provider'

// Written by build-steps/website-marks.ts, never typed in.
import marks from './website-marks.json'

interface WebsiteMarkProps {
  name: keyof typeof marks
  width: number
}

// A brand icon of the kit, for the brands that stand on every page.
export function WebsiteMark({ name, width }: WebsiteMarkProps) {
  const design = useDesign()

  return (
    <SvgXml
      aria-hidden
      fill={design.foreground}
      height={width}
      width={width}
      xml={marks[name]}
    />
  )
}
