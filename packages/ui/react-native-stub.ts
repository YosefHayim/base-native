import { useRef } from 'react'

function createStyles<Styles extends object>(styles: Styles): Styles {
  return styles
}

function Host() {
  return null
}

function startLater() {
  return {
    start() {},
    stop() {},
  }
}

function runTogether(steps: { start: () => void }[]) {
  function startSteps() {
    for (const step of steps) {
      step.start()
    }
  }

  return { start: startSteps }
}

class AnimatedValue {
  setValue(_next: number) {}

  stopAnimation(tellPlace: (place: number) => void) {
    tellPlace(0)
  }

  interpolate() {
    return 0
  }
}

// Keeps one value from the first drawing on, as React Native does.
export function useAnimatedValue(_start: number) {
  const kept = useRef<AnimatedValue | null>(null)

  if (kept.current == null) {
    kept.current = new AnimatedValue()
  }

  return kept.current
}

export const StyleSheet = {
  absoluteFill: {},
  hairlineWidth: 1,
  create: createStyles,
}

function createAnimatedHost() {
  return Host
}

export const Animated = {
  Value: AnimatedValue,
  View: Host,
  Text: Host,
  createAnimatedComponent: createAnimatedHost,
  timing: startLater,
  loop(step: { start: () => void; stop: () => void }) {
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

function createCurve() {
  return keepEase
}

export const Easing = {
  linear: keepEase,
  cubic: keepEase,
  ease: keepEase,
  out: easeOut,
  inOut: easeOut,
  bezier: createCurve,
}

export const AccessibilityInfo = {
  addEventListener() {
    return { remove() {} }
  },
  isReduceMotionEnabled() {
    return Promise.resolve(false)
  },
}

export const PanResponder = {
  create() {
    return { panHandlers: {} }
  },
}

export function useWindowDimensions() {
  return { width: 1000, height: 800 }
}

export const AppState = {
  currentState: 'active',
}

export const Platform = {
  OS: 'web',
}

export const Image = Host
export const Modal = Host
export const Pressable = Host
export const ScrollView = Host
export const Text = Host
export const TextInput = Host
export const View = Host
