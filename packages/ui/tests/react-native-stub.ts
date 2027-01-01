function createStyles<Styles extends object>(styles: Styles): Styles {
  return styles
}

function flattenStyles(styles: unknown): object {
  return Object.assign({}, ...[styles].flat(Infinity))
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

export const StyleSheet = {
  absoluteFill: {},
  hairlineWidth: 1,
  create: createStyles,
  flatten: flattenStyles,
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
  select(choices: { [system: string]: unknown; default?: unknown }) {
    return choices[Platform.OS] ?? choices.default
  },
}

export const NativeModules: Record<string, unknown> = {}

export const Keyboard = {
  addListener() {
    return { remove() {} }
  },
}

export const Dimensions = {
  get() {
    return { width: 1000, height: 800 }
  },
}

export const StatusBar = {}

export const Image = Host
export const Modal = Host
export const Pressable = Host
export const ScrollView = Host
export const Text = Host
export const TextInput = Host
export const View = Host
