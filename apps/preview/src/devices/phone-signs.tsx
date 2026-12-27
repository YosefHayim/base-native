import Svg, { G, Path, Rect } from 'react-native-svg'

interface PhoneSignsProps {
  color: string
}

// Signal, Wi-Fi and battery as iOS draws them.
export function IphoneSigns({ color }: PhoneSignsProps) {
  return (
    <Svg aria-hidden height={10} viewBox="0 0 66 12" width={56}>
      <G fill={color}>
        <Rect height="4" rx="1" width="3" x="0" y="8" />
        <Rect height="6" rx="1" width="3" x="4.6" y="6" />
        <Rect height="8.5" rx="1" width="3" x="9.2" y="3.5" />
        <Rect height="11" rx="1" width="3" x="13.8" y="1" />
      </G>
      <WifiAndBattery color={color} />
    </Svg>
  )
}

// A tablet without a SIM card shows only these two.
export function TabletSigns({ color }: PhoneSignsProps) {
  return (
    <Svg aria-hidden height={12} viewBox="21 0 45 12" width={45}>
      <WifiAndBattery color={color} />
    </Svg>
  )
}

function WifiAndBattery({ color }: PhoneSignsProps) {
  return (
    <>
      <G fill={color}>
        <Path d="M29.5 2.6c2.2 0 4.2.9 5.700 2.300l1.100-1.200A9.900 9.900 0 0 0 29.500 1a9.900 9.900 0 0 0-6.800 2.700l1.100 1.200a8.300 8.300 0 0 1 5.700-2.300Z" />
        <Path d="M29.500 6.300c1.200 0 2.300.5 3.100 1.200l1.100-1.200a6.200 6.200 0 0 0-8.400 0l1.100 1.200a4.600 4.600 0 0 1 3.100-1.200Z" />
        <Path d="M29.500 9.100c-.6 0-1.100.2-1.500.6l1.500 1.800 1.500-1.800c-.4-.4-.9-.6-1.500-.6Z" />
        <Rect height="7" rx="1.8" width="16" x="43.5" y="2.5" />
        <Rect height="4" opacity="0.45" rx="0.8" width="1.5" x="63" y="4" />
      </G>
      <Rect
        fill="none"
        height="10.5"
        opacity="0.45"
        rx="3.2"
        stroke={color}
        width="20"
        x="41.5"
        y="0.75"
      />
    </>
  )
}

// Wi-Fi, signal and battery as Android draws them.
export function AndroidSigns({ color }: PhoneSignsProps) {
  return (
    <Svg aria-hidden height={13} viewBox="0 0 50 13" width={50}>
      <G fill={color}>
        <Path d="M8 12 0 3.200a12.500 12.500 0 0 1 16 0Z" />
        <Path d="M33 1v11H21Z" />
        <Path d="M41 2.500h1.500V1h3v1.500H47a1 1 0 0 1 1 1V11a1 1 0 0 1-1 1h-6a1 1 0 0 1-1-1V3.500a1 1 0 0 1 1-1Z" />
      </G>
    </Svg>
  )
}
