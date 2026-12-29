interface FirstFrameRulesProps {
  rules: readonly string[]
}

// A page is built ahead of time, before anything can be measured. These rules
// let the browser pick the right sizes for its very first drawing. The ids from
// useId may differ once the page is alive. Its elements keep the built ones, so
// the built rules stay as well.
export function FirstFrameRules({ rules }: FirstFrameRulesProps) {
  return <style suppressHydrationWarning={true}>{rules.join('')}</style>
}
