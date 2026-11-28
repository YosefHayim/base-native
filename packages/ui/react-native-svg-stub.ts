import { createElement, type ReactNode } from 'react'

function createHost(type: string) {
  function Host(props: { children?: ReactNode }) {
    return createElement(type, props)
  }

  Host.displayName = type

  return Host
}

export const Circle = createHost('Circle')
export const ClipPath = createHost('ClipPath')
export const Defs = createHost('Defs')
export const G = createHost('G')
export const Line = createHost('Line')
export const LinearGradient = createHost('LinearGradient')
export const Path = createHost('Path')
export const Polygon = createHost('Polygon')
export const Polyline = createHost('Polyline')
export const RadialGradient = createHost('RadialGradient')
export const Rect = createHost('Rect')
export const Stop = createHost('Stop')
export const SvgXml = createHost('SvgXml')
export const Text = createHost('Text')

export const Svg = createHost('Svg')

export default Svg
