interface FirstFrameRulesProps {
  rules: readonly string[]
}

// A phone measures before it draws, so only the web needs rules.
export function FirstFrameRules(_props: FirstFrameRulesProps) {
  return null
}
