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

  interpolate() {
    return 0
  }
}

export const StyleSheet = {
  absoluteFill: {},
  hairlineWidth: 1,
  create: createStyles,
}

export const Animated = {
  Value: AnimatedValue,
  View: Host,
  Text: Host,
  timing: startLater,
  loop(step: { start: () => void; stop: () => void }) {
    return step
  },
  parallel: runTogether,
}

export const Easing = {
  linear(amount: number) {
    return amount
  },
}

export const PanResponder = {
  create() {
    return { panHandlers: {} }
  },
}

export const Image = Host
export const Modal = Host
export const Pressable = Host
export const ScrollView = Host
export const Text = Host
export const View = Host
