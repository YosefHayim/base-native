import homeCopy from '@/copy/home.json'

import { PHONE_SCREEN } from './room-messages'

interface PhoneFrontProps {
  scale: number
}

// What lies in front of every app: the time, the camera, the signs and the line
// at the bottom. The metal around it is in list-rules.ts.
export function PhoneFront({ scale }: PhoneFrontProps) {
  const { width, height } = PHONE_SCREEN

  return (
    <svg
      aria-hidden
      fill="currentColor"
      height={height * scale}
      className="preview-phone"
      viewBox={`0 0 ${width} ${height}`}
      width={width * scale}
    >
      <text fontSize="17" fontWeight="600" textAnchor="middle" x="72" y="39">
        {homeCopy.deviceTime}
      </text>
      <rect
        height="36"
        className="preview-camera"
        rx="18"
        width="116"
        x="137"
        y="13"
      />

      <rect height="4" rx="1" width="3.200" x="292" y="35" />
      <rect height="6.500" rx="1" width="3.200" x="297" y="32.500" />
      <rect height="9" rx="1" width="3.200" x="302" y="30" />
      <rect height="12" rx="1" width="3.200" x="307" y="27" />
      <path
        d="M317 31.500a11 11 0 0 1 15 0M320 35a6.500 6.500 0 0 1 9 0"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="2.200"
      />
      <circle cx="324.500" cy="38" r="1.600" />
      <rect
        fill="none"
        height="11.500"
        opacity=".4"
        rx="3.600"
        stroke="currentColor"
        width="23"
        x="339"
        y="27.500"
      />
      <rect height="8" rx="2" width="19.500" x="340.750" y="29.250" />

      <rect height="5" rx="2.500" width="138" x="126" y="830" />
    </svg>
  )
}
