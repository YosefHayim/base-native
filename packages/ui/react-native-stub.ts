import {
  Children,
  cloneElement,
  createContext,
  createElement,
  isValidElement,
  type ReactNode,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'

function createHost(type: string) {
  function Host(props: { children?: ReactNode }) {
    return createElement(type, props)
  }

  Host.displayName = type

  return Host
}

function createStyles<Styles extends object>(styles: Styles): Styles {
  return styles
}

function flattenStyle(style: unknown): Record<string, unknown> {
  const isList = Array.isArray(style)

  if (isList) {
    const flat: Record<string, unknown> = {}

    for (const part of style) {
      Object.assign(flat, flattenStyle(part))
    }

    return flat
  }

  const isStyle = style != null && typeof style == 'object'

  if (isStyle) {
    return style as Record<string, unknown>
  }

  return {}
}

interface AnimationStep {
  start(onFinished?: () => void): void
  stop(): void
}

function createAnimation(): AnimationStep {
  return {
    start(onFinished) {
      if (onFinished != null) {
        onFinished()
      }
    },
    stop() {},
  }
}

function runTogether(steps: { start: () => void }[]): AnimationStep {
  return {
    start(onFinished) {
      for (const step of steps) {
        step.start()
      }

      if (onFinished != null) {
        onFinished()
      }
    },
    stop() {},
  }
}

class AnimatedValue {
  currentValue: number

  constructor(value: number) {
    this.currentValue = value
  }

  setValue(next: number) {
    this.currentValue = next
  }

  interpolate() {
    return this.currentValue
  }

  addListener() {
    return 1
  }

  removeListener() {}

  stopAnimation() {}
}

const windowSize = {
  width: 1024,
  height: 768,
  scale: 1,
  fontScale: 1,
}

export const StyleSheet = {
  absoluteFill: {},
  hairlineWidth: 1,
  create: createStyles,
  flatten: flattenStyle,
}

export const Animated = {
  Value: AnimatedValue,
  View: createHost('View'),
  Text: createHost('Text'),
  createAnimatedComponent(component: unknown) {
    return component
  },
  timing: createAnimation,
  sequence: runTogether,
  loop(step: AnimationStep) {
    return step
  },
  parallel: runTogether,
}

function keepEase(amount: number) {
  return amount
}

function easeOut(ease: (amount: number) => number) {
  return ease
}

export const Easing = {
  linear: keepEase,
  cubic: keepEase,
  out: easeOut,
}

export const PanResponder = {
  create() {
    return { panHandlers: {} }
  },
}

export const Platform = {
  OS: 'web',
}

export const Dimensions = {
  get() {
    return windowSize
  },
}

function useWindowDimensions() {
  return windowSize
}

interface PressableProps {
  accessible?: boolean
  children?: ReactNode | ((state: { pressed: boolean }) => ReactNode)
  style?: unknown
}

function Pressable({ accessible, children, style, ...rest }: PressableProps) {
  const state = { pressed: false }
  const pressedStyle = typeof style == 'function' ? style(state) : style
  const face = typeof children == 'function' ? children(state) : children
  const isAccessible = accessible == true || accessible == null

  return createElement(
    'View',
    { ...rest, accessible: isAccessible, style: pressedStyle },
    face,
  )
}

export const Image = createHost('Image')
export const Modal = createHost('Modal')
export { Pressable }
export const ScrollView = createHost('RCTScrollView')
export const Text = createHost('Text')
export const TextInput = createHost('TextInput')
export const View = createHost('View')

export {
  Children,
  cloneElement,
  createContext,
  createElement,
  isValidElement,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  useWindowDimensions,
}
