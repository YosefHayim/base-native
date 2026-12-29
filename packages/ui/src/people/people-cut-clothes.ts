import type { Cut } from './people-cut-colors'
import type { Clothes } from './people-description'

const SHOULDERS =
  'C150 176 172 180 187 188C205 197 211 214 215 240L222 340L-20 340L-13 240C-9 214 -1 197 17 189C34 181 62 177 74 168'

const NEAR_SHOULDER =
  'C150 176 172 180 187 188C205 197 211 214 215 240L222 340L142 340C152 290 150 246 131 210C127 202 124 195 122 190'

export const CLOTHES: Record<Clothes, readonly Cut[]> = {
  roundNeck: [
    {
      tone: 'base',
      path: `M138 168${SHOULDERS}C77 185 92 193 107 193C122 193 135 185 138 168Z`,
    },
    {
      tone: 'shade',
      path: `M138 168${NEAR_SHOULDER}C131 186 137 179 138 168Z`,
    },
    {
      tone: 'light',
      path: 'M74 168C77 185 92 193 107 193C113 193 118 191.500 122.500 189.500L126 195C120.500 197.800 114 199.300 107 199.300C88 199.300 71 188.500 67.500 171.500Z',
    },
  ],
  rollNeck: [
    {
      tone: 'base',
      path: `M138 168${SHOULDERS}C75 160 76 154 77 149C92 160 116 160 132 147C134 154 136.500 161 138 168Z`,
    },
    {
      tone: 'shade',
      path: `M138 168${NEAR_SHOULDER}C120 178 118 168 118 155.500C123.500 153.500 128 151 132 147C134 154 136.500 161 138 168Z`,
    },
    {
      tone: 'light',
      path: 'M77 149C84 154 92 156.300 100 156.700C101 163 101 169 100 175C90 175.500 81 173 74 168C75 160 76 154 77 149Z',
    },
  ],
  collar: [
    {
      tone: 'base',
      path: `M138 168${SHOULDERS}C80 184 90 196 100 208C112 197 130 184 138 168Z`,
    },
    {
      tone: 'shade',
      path: `M138 168${NEAR_SHOULDER}C131 184 135 177 138 168Z`,
    },
    {
      tone: 'light',
      path: 'M75 162C69 165 64 170 60 176L80 214L100 204C89 192 80 178 75 162ZM134 160C140 164 146 170 150 177L122 214L100 204C115 193 128 178 134 160Z',
    },
    {
      tone: 'shade',
      path: 'M134 160C140 164 146 170 150 177L122 214L100 204C115 193 128 178 134 160ZM98 206L104 206L106 340L97 340Z',
    },
  ],
  // The shirt under it. The apron itself has its own cloth.
  apron: [
    {
      tone: 'base',
      path: `M138 168${SHOULDERS}C77 185 92 193 107 193C122 193 135 185 138 168Z`,
    },
    {
      tone: 'shade',
      path: `M138 168${NEAR_SHOULDER}C131 186 137 179 138 168Z`,
    },
    {
      tone: 'light',
      path: 'M74 168C77 185 92 193 107 193C113 193 118 191.500 122.500 189.500L125 193.500C119.500 196 113.500 197.500 107 197.500C89 197.500 72.500 187.500 69 171Z',
    },
  ],
}

export const APRON: readonly Cut[] = [
  {
    tone: 'base',
    path: 'M50 176L60 174L70 236L146 238L160 178L170 181L160 248L164 340L42 340L54 246Z',
  },
  {
    tone: 'shade',
    path: 'M160 178L170 181L160 248L164 340L128 340C140 300 142 268 134 238L146 238Z',
  },
  {
    tone: 'light',
    path: 'M50 176L60 174L70 236L112 237L111 243L63 242Z',
  },
]
