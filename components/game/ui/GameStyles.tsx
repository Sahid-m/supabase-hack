// Scoped keyframes and component classes for the game UI (tailwind config is shared, so they live here).
const CSS = `
.gui { font-family: var(--font-body), ui-sans-serif, system-ui, sans-serif; -webkit-tap-highlight-color: transparent; }
.gui .font-pixel { font-family: var(--font-pixel), ui-monospace, monospace; letter-spacing: 0.02em; }
.gui .panel { background: #fff; color: #161a24; border: 3px solid #161a24; border-radius: 18px; box-shadow: 0 5px 0 #161a24; }
.gui .panel-dark { background: #1b1f2c; color: #fff; border: 3px solid #0a0c12; border-radius: 18px; box-shadow: 0 5px 0 #0a0c12; }
.gui .btn { border: 3px solid #161a24; border-radius: 14px; box-shadow: 0 4px 0 #161a24; transition: transform 90ms ease, box-shadow 90ms ease, background-color 120ms; cursor: pointer; }
.gui .btn:hover { transform: translateY(-1px); box-shadow: 0 5px 0 #161a24; }
.gui .btn:active, .gui .btn[data-pressed="true"] { transform: translateY(3px) scale(0.98); box-shadow: 0 1px 0 #161a24; }
.gui .pt-safe { padding-top: max(env(safe-area-inset-top), 10px); }
.gui .pb-safe { padding-bottom: max(env(safe-area-inset-bottom), 12px); }
.gui .pl-safe { padding-left: max(env(safe-area-inset-left), 10px); }
.gui .pr-safe { padding-right: max(env(safe-area-inset-right), 10px); }
.gui .no-scrollbar::-webkit-scrollbar { display: none; }
.gui .no-scrollbar { scrollbar-width: none; }
.gui .scroll-y { overflow-y: auto; overscroll-behavior: contain; touch-action: pan-y; -webkit-overflow-scrolling: touch; }
@keyframes gui-pop { 0% { transform: scale(.7); opacity: 0 } 60% { transform: scale(1.06); opacity: 1 } 100% { transform: scale(1) } }
@keyframes gui-up { 0% { transform: translateY(28px); opacity: 0 } 100% { transform: translateY(0); opacity: 1 } }
@keyframes gui-down { 0% { transform: translateY(-24px); opacity: 0 } 100% { transform: translateY(0); opacity: 1 } }
@keyframes gui-phone { 0% { transform: translateY(110%) rotate(4deg) } 70% { transform: translateY(-2%) rotate(-.5deg) } 100% { transform: translateY(0) rotate(0) } }
@keyframes gui-float { 0% { transform: translate(-50%, 0); opacity: 1 } 100% { transform: translate(-50%, -26px); opacity: 0 } }
@keyframes gui-flash-up { 0%,100% { background-color: #fff } 25% { background-color: #bbf7d0 } }
@keyframes gui-flash-down { 0%,100% { background-color: #fff } 25% { background-color: #fecaca } }
@keyframes gui-shake { 0%,100% { transform: translateX(0) } 20% { transform: translateX(-4px) } 40% { transform: translateX(4px) } 60% { transform: translateX(-3px) } 80% { transform: translateX(2px) } }
@keyframes gui-blink { 0%,49% { opacity: 1 } 50%,100% { opacity: 0 } }
@keyframes gui-bob { 0%,100% { transform: translateY(0) } 50% { transform: translateY(3px) } }
@keyframes gui-ticker { 0% { transform: translateX(0) } 100% { transform: translateX(-50%) } }
@keyframes gui-pan { 0% { background-position: 0 0 } 100% { background-position: 64px 64px } }
@keyframes gui-shine { 0% { transform: translateX(-120%) skewX(-20deg) } 100% { transform: translateX(260%) skewX(-20deg) } }
@keyframes gui-glow { 0%,100% { transform: scale(1) } 50% { transform: scale(1.05) } }
@keyframes gui-fade { 0% { opacity: 0 } 100% { opacity: 1 } }
@keyframes gui-stamp { 0% { transform: scale(2.4) rotate(-14deg); opacity: 0 } 70% { transform: scale(.92) rotate(-8deg); opacity: 1 } 100% { transform: scale(1) rotate(-8deg) } }
@keyframes gui-fill { 0% { width: 0 } }
.gui .a-pop { animation: gui-pop .38s cubic-bezier(.2,.9,.3,1.3) both }
.gui .a-up { animation: gui-up .34s cubic-bezier(.2,.9,.3,1.15) both }
.gui .a-down { animation: gui-down .34s cubic-bezier(.2,.9,.3,1.15) both }
.gui .a-phone { animation: gui-phone .45s cubic-bezier(.2,.9,.3,1.1) both }
.gui .a-float { animation: gui-float 1.1s ease-out forwards }
.gui .a-flash-up { animation: gui-flash-up .9s ease-out }
.gui .a-flash-down { animation: gui-flash-down .9s ease-out, gui-shake .35s ease-out }
.gui .a-blink { animation: gui-blink 1s steps(1) infinite }
.gui .a-bob { animation: gui-bob .8s ease-in-out infinite }
.gui .a-ticker { animation: gui-ticker 14s linear infinite }
.gui .a-pan { animation: gui-pan 3s linear infinite }
.gui .a-glow { animation: gui-glow 1.6s ease-in-out infinite }
.gui .a-fade { animation: gui-fade .4s ease-out both }
.gui .a-stamp { animation: gui-stamp .5s cubic-bezier(.2,.9,.3,1.2) both }
.gui .a-fill { animation: gui-fill .9s cubic-bezier(.2,.9,.3,1) both }
.gui .shine { position: relative; overflow: hidden }
.gui .shine::after { content: ""; position: absolute; top: 0; bottom: 0; left: 0; width: 40%; background: linear-gradient(90deg, transparent, rgba(255,255,255,.45), transparent); animation: gui-shine 2.8s ease-in-out infinite; pointer-events: none }
@media (prefers-reduced-motion: reduce) { .gui *, .gui *::after { animation-duration: 1ms !important; animation-iteration-count: 1 !important } }
`;

export function GameStyles() {
  return <style dangerouslySetInnerHTML={{ __html: CSS }} />;
}
