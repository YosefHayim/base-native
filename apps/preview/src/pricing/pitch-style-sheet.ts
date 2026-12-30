const MOVE = 'cubic-bezier(.2,.85,.2,1)'

// The sections under the row: words on one side, a working phone on the other.
export const pitchStyleSheet = `
.pitch{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:40px 88px;align-items:center;box-sizing:border-box;max-width:1120px;margin:0 auto;padding:150px 40px 0}
.pitch-words>h2{margin:0;font-size:clamp(32px,3.6vw,50px);font-weight:600;letter-spacing:-.04em;line-height:1.06;text-wrap:balance}
.pitch-words>p{max-width:480px;margin:18px 0 0;color:var(--tm-mutedForeground);font-size:19px;line-height:29px;text-wrap:pretty}
.pitch-show{display:flex;flex-direction:column;align-items:center;gap:14px;min-width:0}
.pitch-phone{width:300px;min-height:600px}
.pitch-screen{display:flex;flex-direction:column;width:100%;height:100%}

.pitch-sides{display:flex;justify-content:space-between;width:300px;font-size:14px;font-weight:600}
.pitch-sides span:first-child{color:var(--tm-mutedForeground)}
.pitch-sides span:last-child{color:var(--ink)}
#pricing-compare input{width:300px;height:44px;margin:0;accent-color:var(--yours);cursor:ew-resize}
#pricing-plain{position:absolute;inset:0;overflow:hidden;clip-path:inset(0 calc(100% - var(--plain)) 0 0);background:#fff;color:#222;font-family:Arial,sans-serif}
#pricing-plain::after{content:'';position:absolute;top:0;bottom:0;left:calc(var(--plain) - 4px);width:4px;background:var(--yours)}
#pricing-plain-inside{display:flex;flex-direction:column;gap:14px;padding:84px 22px 0}
#pricing-plain strong{font-size:30px;text-align:center}
#pricing-plain p{margin:0 0 8px;color:#777;font-size:16px;text-align:center}
#pricing-plain-inside>div{display:flex;justify-content:space-between;padding:20px 16px;border:1px solid #ddd;border-radius:8px;font-size:17px}
#pricing-plain em{margin-top:14px;padding:16px;border-radius:8px;background:linear-gradient(90deg,#6366f1,#a855f7);color:#fff;font-size:17px;font-style:normal;text-align:center}

.pitch-words fieldset{display:flex;flex-direction:column;gap:4px;margin:30px 0 0;padding:0;border:0}
.pitch-words fieldset button{display:block;min-height:52px;padding:12px 18px;border:0;border-radius:16px;background:none;color:var(--tm-foreground);font-family:inherit;text-align:start;cursor:pointer;transition:background .25s,box-shadow .25s,transform .25s ${MOVE}}
.pitch-words fieldset button:hover{transform:translateX(4px)}
.pitch-words fieldset b{display:block;font-size:19px;font-weight:600;letter-spacing:-.02em;line-height:26px}
.pitch-words fieldset span{display:none;margin-top:2px;color:var(--tm-mutedForeground);font-size:15px;line-height:22px}
.pitch-words fieldset button[aria-pressed=true]{background:var(--tm-background);box-shadow:0 0 0 1px color-mix(in oklab,var(--tm-foreground) 8%,transparent),0 16px 34px -22px rgb(0 0 0/.35)}
.pitch-words fieldset button[aria-pressed=true] span{display:block}
.pitch-choices .pitch-screen{animation:pitch-arrive .45s ${MOVE}}
@keyframes pitch-arrive{from{opacity:0;transform:translateY(14px)}}
#pricing-hand>.pitch-show{order:-1}

#pricing-assemble .pitch-words>small{display:block;margin:34px 0 12px;color:var(--tm-mutedForeground);font-size:14px}
#pricing-assemble .pitch-show>p{width:300px;margin:0;color:var(--tm-mutedForeground);font-size:14px;line-height:20px;text-align:center}
#pricing-assistant{align-items:start}
#pricing-amount{flex-wrap:wrap}
#pricing-amount>div{flex:1 0 180px}
@media (width < 760px){
#pricing-claim h1{font-size:28px}
}
#pricing-numbers{display:flex;gap:30px;margin:34px 0 44px;padding:0;list-style:none}
#pricing-numbers li{flex:1}
#pricing-numbers b{display:block;color:var(--ink);font-size:clamp(48px,5.4vw,76px);font-weight:600;letter-spacing:-.06em;line-height:1}
#pricing-numbers span{display:block;margin-top:8px;font-size:14px;line-height:20px}
#pricing-assistant h3{margin:0 0 4px;font-size:21px;font-weight:600;letter-spacing:-.02em}
#pricing-assistant small{display:block;margin-bottom:12px;color:var(--tm-mutedForeground);font-size:14px}
#pricing-doubts>div{padding:0 0 26px}
#pricing-doubts p{margin:4px 0 0;color:var(--tm-mutedForeground);font-size:16px;line-height:25px}
#pricing-doubts dl{margin:14px 0 0;padding:26px;border-radius:24px;background:var(--tm-background);box-shadow:0 0 0 1px color-mix(in oklab,var(--tm-foreground) 7%,transparent),0 24px 60px -34px rgb(0 0 0/.3)}
#pricing-doubts dl div+div{margin-top:18px;padding-top:18px;border-top:1px solid var(--tm-border)}
#pricing-doubts dt{font-size:14px;font-weight:600;color:var(--ink)}
#pricing-doubts dd{margin:4px 0 0;font-size:17px;line-height:26px}

#pricing-times{grid-column:1/-1;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));margin:0;padding:0;list-style:none}
#pricing-times li{position:relative;padding:30px 28px 0 0;border-top:2px solid color-mix(in oklab,var(--yours) 45%,transparent)}
#pricing-times li::before{content:'';position:absolute;top:-8px;inset-inline-start:0;width:14px;height:14px;border-radius:50%;background:var(--yours)}
#pricing-times small{color:var(--tm-mutedForeground);font-size:14px;font-weight:600}
#pricing-times h3{margin:6px 0;font-size:28px;font-weight:600;letter-spacing:-.035em}
#pricing-times p{margin:0;color:var(--tm-mutedForeground);font-size:16px;line-height:24px}

@media (width < 860px){
.pitch{grid-template-columns:minmax(0,1fr);gap:36px;padding:88px 20px 0}
#pricing-hand>.pitch-show{order:0}
#pricing-numbers{gap:16px}
}
@media (width < 760px){
#pricing-times{grid-template-columns:minmax(0,1fr)}
#pricing-times li{padding:0 0 28px 28px;border-top:0;border-inline-start:2px solid color-mix(in oklab,var(--yours) 45%,transparent)}
#pricing-times li::before{top:2px;inset-inline-start:-8px}
}
@media (prefers-reduced-motion: reduce){
.pitch-choices .pitch-screen{animation:none}
.pitch-words fieldset button{transition:none}
}
`
