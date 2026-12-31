export const TOUCHMADE_BLUE = '#294ee0'

const CODE_FONT = "ui-monospace,'SF Mono',Menlo,monospace"
const HAIRLINE = '1px solid var(--docs-hairline)'

// The seams of the parcels are painted, so a stack of a hundred stays light.
function paintParcel(tape: string, height: string) {
  return `linear-gradient(90deg,#0000 ${tape},#0000 0),linear-gradient(var(--parcel) ${height},var(--parcel-side))`
}

const PARCEL = paintParcel('8px,var(--parcel-tape) 8px 14px', '12px')
const SMALL_PARCEL = paintParcel('6px,var(--parcel-tape) 6px 12px', '9px')

export const compareStyleSheet = `
#compare-page{--blue:${TOUCHMADE_BLUE};--stage:radial-gradient(90% 90% at 50% 30%,#c9d5ff,#e4e9fb 60%,#eceef6);--parcel:#dcb98c;--parcel-side:#c69f6e;--parcel-tape:#f0dcbd;width:100%;max-width:1240px;margin-inline:auto;padding-inline:20px;box-sizing:border-box;color:var(--tm-foreground);font-family:var(--site-font);font-size:16px;line-height:24px}
#compare-page[data-theme-scope=dark]{--stage:radial-gradient(90% 90% at 50% 30%,#1c2f80,#111a42 60%,#0e1124);--parcel:#a98558;--parcel-side:#866640;--parcel-tape:#cdb087}
/* The sheet opens outside the page, and wears the same design. */
body:has(#compare-page)>div:not([id]){--tm-primary:${TOUCHMADE_BLUE};--tm-primaryForeground:#fff}
:where(#compare-page) a{color:inherit}
:where(#compare-page) button{color:inherit;font-family:inherit;cursor:pointer}
#compare-page :is(button,a,pre,section):focus-visible{outline:2px solid var(--tm-focusRing);outline-offset:2px}
#compare-page>section,#compare-below>section{padding-top:112px}
#compare-page>#compare-hero{padding-top:92px}
#compare-page section>h1,#compare-page section>h2{margin:0;font-weight:400;text-align:center;text-wrap:balance}
#compare-page section>h1{font-size:56px;line-height:62px;letter-spacing:-1.8px}
#compare-page section>h2{font-size:40px;line-height:46px;letter-spacing:-1.28px}
.compare-line{max-width:800px;margin:12px auto 0;color:var(--tm-mutedForeground);text-align:center;text-wrap:balance}
.compare-live{display:flex;flex-direction:column;width:100%}

.compare-start{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin-top:24px}
#compare-needs{margin:14px 0 0;color:var(--tm-mutedForeground);font-size:14px;text-align:center}

.compare-choices{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;min-width:0;margin:0;padding:0;border:0}
.compare-choices button{height:40px;padding-inline:16px;border:${HAIRLINE};border-radius:20px;background:var(--docs-surface);font-size:14px;font-weight:500}
.compare-choices button[aria-pressed=true]{border-color:var(--tm-foreground);background:var(--tm-foreground);color:var(--tm-background)}

#compare-stage{display:flex;align-items:center;justify-content:space-between;margin-top:32px;padding:40px 44px;border-radius:32px;background:var(--stage)}
/* The page arrives in pieces, and each part of the stage moves the ones before
it. So all of them wait until the last one is here. */
#compare-stage:not(:has(~ #compare-stage-end))>*{visibility:hidden}
.compare-side{display:grid;gap:24px;width:340px}
#compare-phone{display:grid;justify-items:center;gap:24px}
#compare-phone [data-testid=app-screen]>.compare-live{flex:1;min-height:0}

#compare-parts{display:flex;gap:20px;margin-top:48px}
.compare-column{display:flex;flex:1;flex-direction:column;gap:20px;min-width:0}
/* The tiles share the room that is left, so all columns end on one line. */
#compare-parts figure{display:flex;flex:1 0 auto;flex-direction:column;margin:0;padding:24px;border-radius:28px;background:var(--docs-fill)}
.compare-part{display:grid;flex:1;place-items:center}
.compare-part>.compare-live{max-width:340px;justify-content:center}
#compare-parts figcaption{display:grid;margin-top:20px;font-size:14px;line-height:20px}
#compare-parts figcaption strong{font-weight:500}
#compare-parts figcaption span{color:var(--tm-mutedForeground)}

#compare-sum{display:grid;grid-template-columns:1fr 1fr;gap:20px;margin:20px 0 0}
#compare-sum div{display:flex;align-items:baseline;justify-content:space-between;gap:16px;padding:24px 28px;border-radius:28px;background:var(--docs-fill)}
#compare-sum dt{color:var(--tm-mutedForeground)}
#compare-sum dd{margin:0;font-size:28px;letter-spacing:-.7px;white-space:nowrap}
#compare-sum [data-ours=true]{background:var(--blue);color:#fff}
#compare-sum [data-ours=true] dt{color:#ffffffd9}

#compare-stacks{display:flex;align-items:flex-end;gap:8px;margin-top:24px}
.compare-stack{display:grid;flex:1;justify-items:center;padding:20px 4px 14px;border:0;border-radius:20px;background:none;font-size:14px;line-height:20px}
.compare-stack:hover,.compare-stack[aria-pressed=true]{background:var(--docs-fill)}
.compare-stack strong{margin-top:16px;font-weight:500}
.compare-stack-packages{margin-top:2px;font-size:20px;line-height:28px;letter-spacing:-.3px}
.compare-stack-components{color:var(--tm-mutedForeground)}
.compare-parcels{display:flex;flex-wrap:wrap-reverse;gap:2px;width:142px;padding-bottom:2px}
.compare-parcels i{width:22px;height:18px;border-radius:3px;background:${PARCEL}}
.compare-stack[data-ours=true]{--parcel:#4c70f5;--parcel-side:#2446c9;--parcel-tape:#a9bbff}
#compare-package-names{height:124px;box-sizing:border-box;margin-top:16px;padding:20px 28px;border-radius:20px;background:var(--docs-fill);overflow:auto}
#compare-package-names strong{font-weight:500}
#compare-package-names ul{display:flex;flex-wrap:wrap;gap:0 18px;margin:6px 0 0;padding:0;color:var(--tm-mutedForeground);font-family:${CODE_FONT};font-size:13px;list-style:none}

#compare-own-code{display:grid;grid-template-columns:1.35fr 1fr;height:480px;margin-top:48px;border-radius:28px;background:var(--stage);overflow:hidden}
#compare-file{display:flex;flex-direction:column;min-width:0;margin:28px 0 0 28px;border-radius:16px 16px 0 0;background:#0b0d16;color:#e6e8f2;overflow:hidden}
#compare-file-name{padding:14px 20px;border-bottom:1px solid #ffffff1a;color:#a3a9c2;font-size:13px;line-height:20px}
#compare-file pre{flex:1;margin:0;padding:16px 0;font-family:${CODE_FONT};font-size:13px;line-height:20px;overflow:auto}
#compare-file code{display:block;box-sizing:border-box;width:max-content;min-width:100%;min-height:20px;padding-inline:20px;font:inherit}
#compare-file [data-comment=true]{color:#8b93b3}
#compare-file [data-movement=true]{background:#4c70f552;color:#fff}
#compare-try{display:grid;align-content:center;justify-items:center;gap:40px;padding:28px}
#compare-buttons{display:grid;gap:12px;width:260px}

.compare-live>.compare-choices{margin-top:24px}
#compare-devices{display:flex;align-items:center;justify-content:space-between;gap:36px;margin-top:32px;padding:44px;border-radius:32px;background:var(--stage)}
.compare-product{display:grid;place-items:center;width:100%;height:100%;overflow:hidden}
/* The drawing is made for a small row, so it is enlarged to fill its place. */
.compare-product>*{transform:scale(1.75)}
#compare-browser{display:flex;flex:1;flex-direction:column;min-width:0;height:576px;border-radius:16px;background:var(--docs-surface);box-shadow:0 24px 60px #0a144533,0 0 0 1px #0a144518;overflow:hidden}
#compare-browser-bar{display:flex;align-items:center;gap:8px;height:44px;box-sizing:border-box;padding-inline:16px;border-bottom:${HAIRLINE};background:var(--docs-fill)}
#compare-browser-bar i{width:11px;height:11px;border-radius:50%;background:#ff5f57}
#compare-browser-bar i:nth-child(2){background:#febc2e}
#compare-browser-bar i:nth-child(3){background:#28c840}
#compare-browser-bar span{flex:1;margin-inline:12px 60px;color:var(--tm-mutedForeground);font-size:13px;text-align:center}
#compare-browser-page{display:flex;flex:1;flex-direction:column;min-height:0}

#compare-table{margin-top:40px;overflow-x:auto}
#compare-table table{width:100%;border-collapse:collapse;font-size:15px}
#compare-table svg{display:block}
#compare-table :is(th,td){padding:14px 16px;border-bottom:${HAIRLINE};font-weight:400;text-align:start;white-space:nowrap}
#compare-table thead th{color:var(--tm-mutedForeground);font-size:14px}
#compare-table .compare-number{font-variant-numeric:tabular-nums;text-align:end}
#compare-table .compare-number+:not(.compare-number){padding-inline-start:48px}
#compare-table tbody th{font-weight:500}
#compare-table small{display:block;color:var(--tm-mutedForeground);font-size:13px;font-weight:400;line-height:18px}
#compare-table a{text-decoration:none}
#compare-table a:hover{text-decoration:underline;text-underline-offset:3px}
#compare-table tr[data-hidden=true]{display:none}
#compare-table tr[data-ours=true]>*{border-color:transparent;background:var(--blue);color:#fff}
#compare-table tr[data-ours=true] small{color:#ffffffd9}
#compare-table tr[data-ours=true]>:first-child{border-start-start-radius:14px;border-end-start-radius:14px}
#compare-table tr[data-ours=true]>:last-child{border-start-end-radius:14px;border-end-end-radius:14px}
#compare-show-all{display:block;height:44px;margin:24px auto 0;padding-inline:20px;border:${HAIRLINE};border-radius:12px;background:var(--docs-surface);font-size:16px;font-weight:500}
#compare-how{display:grid;grid-template-columns:1fr 1fr;gap:12px 40px;margin-top:56px;color:var(--tm-mutedForeground);font-size:14px;line-height:22px}
#compare-how h3{grid-column:1/-1;margin:0;color:var(--tm-foreground);font-size:20px;font-weight:400;line-height:28px}
#compare-how p{min-width:0;margin:0;overflow-wrap:anywhere}
#compare-how strong{color:var(--tm-foreground);font-weight:500}
#library-prices{--price-ours:var(--blue);--price-ours-text:#fff}
#library-prices h3{margin:0;font-size:20px;font-weight:400;line-height:28px;text-wrap:balance}
#library-prices :is(#compare-free,#compare-price-answers){max-width:880px;margin:56px auto 0}
#compare-free p,#compare-price-answers p{margin:8px 0 0;color:var(--tm-mutedForeground);font-size:16px;line-height:24px}
#compare-free ul{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px 32px;margin:20px 0 0;padding:0;list-style:none}
#compare-free a{text-decoration:underline 1px color-mix(in srgb,currentColor 40%,transparent);text-underline-offset:4px}
#compare-free a:hover{text-decoration-color:currentColor}
#compare-free small{display:block;color:var(--tm-mutedForeground);font-size:14px;line-height:20px}
#compare-price-answers{display:grid;grid-template-columns:1fr 1fr;gap:32px 40px}
#compare-end{padding-bottom:140px}

@media (width < 1180px){
#compare-stage{flex-wrap:wrap;justify-content:center;gap:32px}
#compare-phone{order:-1;flex-basis:100%}
#compare-parts{flex-wrap:wrap}
.compare-column{flex:1 1 388px}
#compare-stacks{flex-wrap:wrap}
.compare-stack{flex:1 1 160px}
#compare-devices{flex-wrap:wrap;justify-content:space-evenly}
#compare-browser{flex-basis:100%;order:1}
}

@media (width < 840px){
/* One part after the other, to push aside with a thumb. */
#compare-parts{flex-wrap:nowrap;gap:16px;margin-inline:-20px;padding-inline:20px;overflow-x:auto;scroll-padding-inline:20px;scroll-snap-type:x proximity}
.compare-column{display:contents}
#compare-parts figure{flex:0 0 min(300px,80vw);padding:16px;scroll-snap-align:start}
}

@media (width < 720px){
.compare-choices{gap:4px}
.compare-choices button{padding-inline:11px;font-size:13px}
#compare-sum{grid-template-columns:minmax(0,1fr);gap:12px}
#compare-sum dd{font-size:22px}
#compare-package-names{height:180px;padding:18px 20px}
#compare-table table{font-size:14px}
#compare-table :is(th,td){padding:12px 10px}
#compare-table thead .compare-number,#compare-table tbody th{white-space:normal}
#compare-table tbody th{min-width:132px}
#compare-table .compare-number+:not(.compare-number){padding-inline-start:24px}
#compare-page>section,#compare-below>section{padding-top:80px}
#compare-page>#compare-hero{padding-top:84px}
#compare-page section>h1{font-size:40px;line-height:44px;letter-spacing:-1.2px}
#compare-page section>h2{font-size:30px;line-height:36px;letter-spacing:-.8px}
#compare-stage,#compare-devices{margin-inline:-8px;padding:28px 16px;border-radius:28px}
.compare-side{width:100%;justify-items:center}
.compare-side>.compare-live{max-width:340px}
#compare-stacks{display:grid;gap:4px}
.compare-stack{grid-template-columns:1fr auto;justify-items:start;padding:14px 12px;text-align:start}
.compare-stack strong{grid-area:1/1;margin:0;font-size:16px}
.compare-stack-packages{grid-area:1/2;margin:0;font-size:16px;line-height:20px}
.compare-stack-components{grid-area:2/1}
.compare-parcels{grid-area:3/1/4/3;flex-wrap:wrap;width:100%;margin-top:8px}
.compare-parcels i{width:18px;height:14px;background:${SMALL_PARCEL}}
#compare-own-code{grid-template-columns:minmax(0,1fr);height:auto}
#compare-file{order:1;height:340px;margin:0 12px}
#compare-try{padding:40px 12px 32px}
#compare-browser{order:0}
#compare-how,#compare-price-answers{grid-template-columns:minmax(0,1fr)}
#compare-free ul{grid-template-columns:repeat(2,minmax(0,1fr));column-gap:20px}
}

@media (width < 380px){
#compare-phone>:first-child{zoom:.8}
}
`
