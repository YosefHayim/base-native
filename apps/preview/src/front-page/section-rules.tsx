const FONT = 'var(--site-font)'
const CODE_FONT = 'ui-monospace,SFMono-Regular,Menlo,monospace'

const shared = [
  '.rows-section{max-width:1440px;margin:0 auto;padding:128px 48px 0;box-sizing:border-box}',
  `#rows-below h2,#rows-below h3,#rows-below p,#rows-below figcaption,#rows-below dl,#rows-below ul{margin:0;padding:0;font-family:${FONT}}`,
  '#rows-below h2{max-width:900px;color:var(--tm-foreground);font-size:52px;font-weight:600;line-height:56px;letter-spacing:-2.1px;text-wrap:balance}',
  '#rows-below h2:not([id])>span{display:block;color:var(--docs-faint)}',

  // The section of the website brings its own room, and starts where the others do.
  '#rows-below #front-devices{box-sizing:border-box;width:100%;max-width:1440px;margin:0 auto;padding:128px 48px 0}',
  '@media (width < 860px){#rows-below #front-devices{padding:84px 20px 0}}',
  '#rows-below p{color:var(--tm-mutedForeground);font-size:17px;line-height:26px;text-wrap:pretty}',
  '#rows-below figure{margin:0}',
  '#rows-below figcaption{color:var(--tm-mutedForeground);font-size:15px;line-height:22px}',
  '@media (width < 860px){.rows-section{padding:84px 20px 0}#rows-below h2{font-size:35px;line-height:39px;letter-spacing:-1.2px}}',
]

const ownCode = [
  '#rows-code{display:grid;grid-template-columns:260px minmax(0,1fr) 360px;gap:0}',
  '#rows-code-words{grid-column:1/-1;display:grid;justify-items:start;gap:16px;padding-bottom:40px}',
  '#rows-code-words p{max-width:560px}',
  '#rows-code-files,#rows-code-lines{border-block:1px solid var(--docs-hairline);padding:22px 0;min-width:0}',
  '#rows-code-lines{border-inline-start:1px solid var(--docs-hairline);padding-inline:28px 24px}',
  `#rows-code-files p,#rows-code-lines p{padding-bottom:16px;font:13px/20px ${CODE_FONT}}`,
  `#rows-code-files ul{list-style:none;color:var(--tm-mutedForeground);font:13px/20px ${CODE_FONT}}`,
  '#rows-code-files li[data-open=true]{color:var(--tm-foreground);font-weight:600}',
  `#rows-code-lines pre{margin:0;overflow-x:auto;direction:ltr;color:var(--tm-foreground);font:15px/34px ${CODE_FONT}}`,
  '#rows-code-lines pre code{font:inherit}',
  '#rows-code-lines pre div{display:flex;min-width:max-content;height:34px;padding-inline-end:12px;border-radius:8px}',
  '#rows-code-lines pre i{width:52px;flex:none;color:var(--docs-faint);font-style:normal}',
  '#rows-code-lines pre div[data-changed=true]{background:color-mix(in srgb,var(--tm-primary) 13%,transparent)}',
  '#rows-code-switch{display:grid;grid-template-rows:1fr auto;border-radius:32px;overflow:clip;background:var(--tm-primary);--on-plate:var(--tm-primaryForeground);--plate:var(--tm-primary)}',
  '#rows-code-large{display:grid;place-items:center;min-height:300px}',
  '#rows-code-large>*{zoom:4.2}',
  '#rows-code-large :focus-visible{outline-width:.5px;outline-offset:1px}',
  '#rows-code-slider{display:grid;gap:14px;margin:12px;padding:20px 22px 24px;border-radius:22px;background:var(--tm-background)}',
  `#rows-code-slider p{display:flex;justify-content:space-between;color:var(--tm-foreground);font:14px/20px ${CODE_FONT}}`,
  '@media (width < 1160px){#rows-code{grid-template-columns:minmax(0,1fr) 320px}#rows-code-files{display:none}#rows-code-lines{border-inline-start:0;padding-inline:0 24px}}',
  '@media (width < 760px){#rows-code{grid-template-columns:minmax(0,1fr)}#rows-code-switch{grid-row:2}#rows-code-lines{border:0;padding-inline:0}#rows-code-lines pre{font-size:13px;line-height:28px}#rows-code-lines pre div{height:28px}#rows-code-lines pre i{width:40px}#rows-code-large{min-height:200px}}',
]

const readyScreens = [
  '.rows-ready-words{display:flex;flex-wrap:wrap;align-items:end;justify-content:space-between;gap:20px 40px}',
  '.rows-ready-words h2{flex:1 1 600px;max-width:760px}',
  '.rows-ready-words p{max-width:330px}',
  '#rows-states{display:flex;justify-content:space-between;gap:28px;padding:52px 0 0}',
  '#rows-states figcaption{padding-top:16px;color:var(--tm-foreground);text-align:center}',
  '#rows-states figure:nth-child(even){margin-top:44px}',
  '#rows-screen-names{display:flex;flex-wrap:wrap;gap:4px 26px;margin-top:48px;padding-top:24px;border-top:1px solid var(--docs-hairline)}',
  `#rows-screen-names span{color:var(--tm-mutedForeground);font:15px/32px ${FONT}}`,
  '#rows-screen-names a:hover span{color:var(--tm-foreground)}',
  '@media (width < 1240px){#rows-states{margin-inline:-48px;padding-inline:48px;overflow-x:auto;scroll-snap-type:x proximity;scrollbar-width:none}#rows-states figure{flex:none;scroll-snap-align:center}}',
  '@media (width < 860px){#rows-states{margin-inline:-20px;padding:32px 20px 0}#rows-states figure:nth-child(even){margin-top:0}.rows-ready-words h2{flex-basis:100%}#rows-screen-names{gap:0 20px}}',
]

const questions = [
  '#rows-questions{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:48px;align-items:start;padding-bottom:140px}',
  '@media (width < 860px){#rows-questions{grid-template-columns:minmax(0,1fr);gap:20px;padding-bottom:88px}}',
]

// The other ground again, for the newsletter.
const news = [
  '#rows-night{background:linear-gradient(var(--near),var(--far) 44%);border-top:1px solid var(--lip);overflow:clip}',
  '#rows-news{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,420px);align-items:center;gap:72px;max-width:1440px;margin:0 auto;padding:112px 48px;box-sizing:border-box}',
  '#rows-news-words{display:grid;gap:22px;max-width:680px}',
  '#rows-news-words>p{max-width:480px}',
  '#rows-news form{max-width:540px;padding-top:10px}',
  '#rows-news-field{display:flex;align-items:flex-end;gap:10px;zoom:1.12}',
  '#rows-news-answer{min-height:52px}',
  '#rows-below #rows-news-answer{padding-top:10px}',
  '#rows-below #rows-news-answer[data-problem=true]{color:var(--tm-destructiveInk)}',
  '#rows-news-letter{display:grid;justify-items:center}',
  // Robots fill in every field they find. People never see this one.
  '#rows-news-trap{position:absolute;width:1px;height:1px;padding:0;border:0;opacity:0;pointer-events:none}',
  '@media (width < 1000px){#rows-news{grid-template-columns:minmax(0,1fr);gap:48px}#rows-news-letter{justify-items:start}}',
  '@media (width < 860px){#rows-news{gap:32px;padding:72px 20px 56px}#rows-news-letter{justify-items:center}#rows-news-field{flex-direction:column;align-items:stretch}#rows-news-field>*{flex:none!important}}',
]

const ending = [
  '#rows-ending{display:grid;justify-items:center;gap:56px;padding-top:112px;overflow:clip;background:linear-gradient(var(--far) 30%,var(--near));border-bottom:1px solid var(--docs-hairline)}',
  '#rows-ending-words{display:grid;justify-items:center;gap:22px;text-align:center}',
  '#rows-ending-button{zoom:4.6;margin-bottom:0}',
  '@media (width < 860px){#rows-ending{padding-top:72px;gap:40px}#rows-ending-button{zoom:2.7}}',
]

const rules = [
  ...shared,
  ...ownCode,
  ...readyScreens,
  ...questions,
  ...news,
  ...ending,
].join('')

export function SectionRules() {
  return <style>{rules}</style>
}
