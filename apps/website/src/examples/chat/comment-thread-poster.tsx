import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import Svg, {
  Circle,
  Defs,
  Text as DrawnText,
  Ellipse,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg'

import copy from '@/copy/comment-thread.json'

interface PosterProps {
  // The marks that lie on it.
  children: ReactNode
}

// A printed poster keeps its own colors in light and in dark.
export function Poster({ children }: PosterProps) {
  return (
    <View style={styles.poster}>
      <View
        accessibilityLabel={copy.poster.label}
        accessibilityRole="image"
        dir="ltr"
        style={styles.drawing}
      >
        <Svg height="100%" viewBox="0 0 290 300" width="100%">
          <Defs>
            <LinearGradient id="poster-wall" x1="0" x2="0" y1="0" y2="1">
              <Stop offset="0" stopColor="#f3ece0" />
              <Stop offset="1" stopColor="#e9ddca" />
            </LinearGradient>
            <LinearGradient id="poster-blue" x1="0" x2="1" y1="0" y2="0">
              <Stop offset="0" stopColor="#6f93ad" />
              <Stop offset="0.35" stopColor="#4c7492" />
              <Stop offset="1" stopColor="#29485f" />
            </LinearGradient>
            <LinearGradient id="poster-clay" x1="0" x2="1" y1="0" y2="0">
              <Stop offset="0" stopColor="#e2a27c" />
              <Stop offset="0.4" stopColor="#c97e57" />
              <Stop offset="1" stopColor="#8f4f32" />
            </LinearGradient>
          </Defs>

          <Rect fill="url(#poster-wall)" height="300" width="290" />
          <Circle cx="232" cy="78" fill="#f0c48a" opacity="0.55" r="46" />
          <Rect fill="#cdb797" height="88" width="290" y="212" />
          <Rect fill="#bda580" height="1.5" width="290" y="212" />

          <Ellipse
            cx="222"
            cy="220"
            fill="#8a7350"
            opacity="0.35"
            rx="58"
            ry="7"
          />
          <Ellipse
            cx="150"
            cy="224"
            fill="#8a7350"
            opacity="0.35"
            rx="46"
            ry="6"
          />

          <Path
            d="M197 96 C197 90 235 90 235 96 C235 104 228 108 228 118 C228 132 250 142 250 172 C250 200 238 218 216 218 C194 218 182 200 182 172 C182 142 204 132 204 118 C204 108 197 104 197 96 Z"
            fill="url(#poster-blue)"
          />
          <Ellipse cx="216" cy="95.5" fill="#1f394c" rx="19" ry="4" />
          <Path
            d="M190 170 C190 150 202 142 207 132"
            fill="none"
            opacity="0.5"
            stroke="#d5e4ee"
            strokeLinecap="round"
            strokeWidth="3.5"
          />

          <Path
            d="M116 168 C116 163 172 163 172 168 C174 178 186 184 184 198 C182 213 166 222 144 222 C122 222 106 213 104 198 C102 184 114 178 116 168 Z"
            fill="url(#poster-clay)"
          />
          <Ellipse cx="144" cy="167.5" fill="#6d3a24" rx="28" ry="4.5" />
          <Path
            d="M105 192 C124 201 164 201 183.500 192 C185 200 183 205 180 209 C160 216 128 216 108 209 C105 205 103 200 105 192 Z"
            fill="#f3ece0"
            opacity="0.85"
          />

          <DrawnText
            fill="#2b2620"
            fontFamily={POSTER_FONT}
            fontSize="38"
            fontWeight="700"
            letterSpacing="-1.4"
            x="20"
            y="56"
          >
            {copy.poster.firstLine}
          </DrawnText>
          <DrawnText
            fill="#2b2620"
            fontFamily={POSTER_FONT}
            fontSize="38"
            fontWeight="700"
            letterSpacing="-1.4"
            x="20"
            y="93"
          >
            {copy.poster.secondLine}
          </DrawnText>
          <DrawnText
            fill="#2b2620"
            fontFamily={POSTER_FONT}
            fontSize="15"
            fontWeight="600"
            x="20"
            y="254"
          >
            {copy.poster.date}
          </DrawnText>
          <DrawnText
            fill="#5b4d39"
            fontFamily={POSTER_FONT}
            fontSize="11.5"
            x="20"
            y="273"
          >
            {copy.poster.place}
          </DrawnText>
        </Svg>
      </View>

      {children}
    </View>
  )
}

const POSTER_FONT = 'Helvetica Neue, Helvetica, Arial, sans-serif'

const styles = StyleSheet.create({
  poster: {
    width: '100%',
    aspectRatio: 290 / 300,
    borderRadius: 12,
    borderCurve: 'continuous',
    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.12), 0 8px 24px rgba(0, 0, 0, 0.1)',
  },
  drawing: {
    width: '100%',
    height: '100%',
    overflow: 'hidden',
    borderRadius: 12,
    borderCurve: 'continuous',
  },
})
