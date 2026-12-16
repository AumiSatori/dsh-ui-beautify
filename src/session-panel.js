import {motion} from './motion.js'

// DSH 0.3 ships its own Session panel: a header toggle plus an <aside> that the
// Chat View docks beside the transcript or floats over it. The host keeps both
// elements, so their seat, docking, dismissal and focus stay native; this
// module only dresses them while the plugin's section is mounted inside.
// Hosts without the section slot never reach this code.
export const SESSION_PANEL_SLOT='conversation.session.panel.section'
const SKIN='data-dcb-session-panel',OWN='data-dcb-session-section',ENTRY='data-dcb-session-entry'

const set=(node,key,value)=>{if(node.getAttribute(key)!==value)node.setAttribute(key,value)}
const restore=(node,key,value)=>value===null?node.removeAttribute(key):node.setAttribute(key,value)

// `root` is the plugin's own section body. Returns the cleanup that hands the
// untouched native card back, whichever way the section goes away.
export function dressSessionPanel(root,{cardStyle='milk',width=320}={}){
  const panel=root?.closest?.('[data-session-panel]'),section=root?.closest?.('[data-session-panel-section]')
  if(!panel||!section)return()=>{}
  const style=panel.getAttribute('data-card-style'),classed=panel.classList.contains('dcb-summary')
  panel.classList.add('dcb-summary');set(panel,SKIN,'');set(panel,'data-card-style',cardStyle);set(section,OWN,'')
  panel.style.setProperty('--dcb-card-width',`${width}px`)
  return()=>{
    if(!classed)panel.classList.remove('dcb-summary')
    panel.removeAttribute(SKIN);panel.style.removeProperty('--dcb-card-width');restore(panel,'data-card-style',style);section.removeAttribute(OWN)
  }
}

export function sessionPanelToggle(doc,sessionId,header=null){
  return doc.getElementById(`dsh-session-panel-toggle-${sessionId}`)||header?.querySelector('[data-session-panel-toggle]')||null
}

// `docks` mirrors the host's own decision: its probe is 1px wide while the
// docked card has room. Toggling then changes a persisted preference and moves
// the transcript, so only a reader's press may do it.
export function sessionPanelState(doc,toggle,sessionId){
  const available=!!toggle&&toggle.isConnected!==false&&toggle.getAttribute('aria-disabled')!=='true'
  const open=available&&toggle.getAttribute('aria-expanded')==='true'
  let docks=false
  for(const probe of doc.querySelectorAll('[data-session-panel-probe]')){
    const session=probe.closest('[data-conversation-session]')?.getAttribute('data-conversation-session')
    if(session===sessionId&&probe.getBoundingClientRect().width>=.5){docks=true;break}
  }
  return{available,open,docks}
}

// Opens the floating card for an automatic reveal, a hover or a style preview,
// and closes only what it opened. A press while it is open by hover keeps it.
export function createSessionPanelEntry(doc,win,{toggle,sessionId,keepOpen=()=>false}){
  let temporary=false,internal=false,timer=0,disposed=false
  const state=()=>sessionPanelState(doc,toggle,sessionId)
  const press=()=>{internal=true;try{toggle.click()}finally{internal=false}}
  const panel=()=>doc.getElementById(`dsh-session-panel-${sessionId}`)
  const clear=()=>{if(timer)win.clearTimeout(timer);timer=0}
  const inside=target=>toggle.contains(target)||panel()?.contains(target)||!!target?.closest?.('[role="menu"],.dcb-file-context-menu')||keepOpen(target)
  function stop(){temporary=false;clear();doc.removeEventListener('pointerover',follow,true)}
  function open(hold){
    const now=state()
    if(disposed||!now.available||now.open||now.docks)return false
    press()
    if(hold){stop();return true}
    temporary=true;doc.addEventListener('pointerover',follow,true)
    return true
  }
  function close(){
    if(!temporary)return
    stop()
    const now=state()
    if(now.open&&!now.docks)press()
  }
  function follow(event){
    if(!state().open){stop();return}
    if(inside(event.target)){clear();return}
    if(!timer)timer=win.setTimeout(()=>{timer=0;if(!panel()?.contains(doc.activeElement)&&!keepOpen(null))close()},220)
  }
  const enter=event=>{if(event.pointerType==='mouse')open(false)}
  const pressCapture=event=>{
    if(internal||!temporary)return
    const held=state().open;stop()
    if(held){event.preventDefault();event.stopImmediatePropagation()}
  }
  toggle.addEventListener('pointerenter',enter)
  toggle.addEventListener('click',pressCapture,true)
  return{
    reveal:()=>open(true),preview:active=>active?open(false):close(),close,
    dispose(){if(disposed)return;close();disposed=true;stop();toggle.removeEventListener('pointerenter',enter);toggle.removeEventListener('click',pressCapture,true)},
  }
}

// The host separates sections with a deeply nested :is() selector, so the few
// spacing rules that replace it need !important.
export const sessionPanelCss=`
  [data-session-panel-toggle][${ENTRY}] { gap:6px; padding:0 7px; color:var(--dsw-alias-label-primary,#343434); }
  [data-session-panel-toggle][${ENTRY}] > span:first-of-type:not(.dcb-native-entry) { display:none; }
  [data-session-panel-toggle][${ENTRY}='running'] { background:var(--dsw-alias-interactive-bg-hover,#f1f0ed); }
  .dcb-native-entry { order:-1; display:inline-flex; align-items:center; flex:none; gap:6px; font-size:13px; font-weight:400; line-height:18px; white-space:nowrap; pointer-events:none; }
  .dcb-native-entry .dcb-logo { display:block; flex:none; }
  .dcb-summary[${SKIN}] { display:flex; flex-direction:column; reading-flow:flex-visual; scrollbar-width:auto; padding:16px calc(14px - var(--dsh-scrollbar-width,6px)) 16px 16px; text-align:start; transition:background-color ${motion.time.material}ms ${motion.ease.color},border-color ${motion.time.material}ms ${motion.ease.color}; }
  .dcb-summary[data-session-panel=overlay][${SKIN}] { width:min(var(--dcb-card-width,320px),calc(100% - 16px)); }
  [${SKIN}] > section { flex:none; min-width:0; }
  [${SKIN}] > section[${OWN}] { order:-1; margin:0!important; padding:0!important; border:0!important; }
  [${SKIN}] > section[${OWN}] > :first-child { display:none; }
  .dcb-summary[${SKIN}] > section:not([${OWN}]) { margin-top:14px!important; padding:10px 0 0!important; border-top:1px solid var(--dcb-content-separator,#eee)!important; }
  body[data-ds-dark-theme] .dcb-summary[${SKIN}] > section:not([${OWN}]) { border-top-color:var(--dcb-content-separator,#45423b)!important; }
  [${SKIN}] > section:not([${OWN}]) > :first-child { padding-inline:0; }
  [${SKIN}] > section:not([${OWN}]) [data-section-collapse] > span { color:var(--dcb-ink-body,inherit); font:500 13px/20px system-ui,sans-serif; }
  [${SKIN}] [data-session-panel-row] { margin-inline:-6px; color:var(--dcb-ink-body,inherit); }
  @media(prefers-reduced-motion:reduce) { .dcb-summary[${SKIN}] { transition:none; } }
  @media(forced-colors:active) { [data-session-panel-toggle][${ENTRY}='running'] { background:ButtonFace; } .dcb-summary[${SKIN}] > section:not([${OWN}]) { border-top-color:CanvasText!important; } }
`
