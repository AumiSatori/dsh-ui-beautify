const names=name=>`:is([class$="_${name}"],[class*="_${name} "])`
const excluded='[data-dcb-sidebar-ghost],[data-dcb-sidebar-layout-probe]'
const labels={done:'其他会话已完成',waiting:'其他会话等待回答',error:'其他会话执行失败'}
const statusLabels={done:'已完成',waiting:'等待回答',error:'执行失败'}
const stopped=new Set(['cancel','cancelled','canceled','abort','aborted','interrupted','stopped','stop'])
const failed=new Set(['error','failed','failure'])
// Mnemon uses these persisted IDs for internal agents. On activation-owned
// hosts they are ordinary roots, so origin alone cannot identify them. Never
// filter by their editable display titles: a real conversation may share one.
const internalSessionId=/^mnemon-(?:task|run|review)-v1-[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i

export const sidebarAttentionCss=`
  .dcb-sidebar-attention { position:fixed; left:26px; top:calc(50% - 46px); z-index:35; display:flex; align-items:center; padding:6px; border:1px solid #d8dce5; border-radius:15px; background:rgba(255,255,255,.96); box-shadow:0 7px 24px #25324a24,0 2px 5px #25324a0d; isolation:isolate; }
  .dcb-sidebar-attention::before { content:''; position:absolute; left:-5px; bottom:11px; width:8px; height:8px; background:inherit; border-left:1px solid #d8dce5; border-bottom:1px solid #d8dce5; transform:rotate(45deg); z-index:-1; }
  .dcb-sidebar-attention { box-sizing:border-box; }
  .dcb-sidebar-attention[data-list-open] { width:min(320px,calc(100vw - 16px)); height:var(--dcb-attention-list-height); padding:0; }
  .dcb-sidebar-attention[data-list-open]::before { top:var(--dcb-attention-tip-top,22px); bottom:auto; }
  .dcb-sidebar-attention[data-morphing] { overflow:hidden; will-change:width,height,left,top; }
  .dcb-sidebar-attention > .dcb-attention-cell { transition:opacity 180ms cubic-bezier(.4,0,.2,1),transform 220ms cubic-bezier(.4,0,.2,1),filter 220ms cubic-bezier(.4,0,.2,1); }
  .dcb-sidebar-attention[data-list-open] > .dcb-attention-cell { position:absolute; top:6px; left:var(--dcb-attention-cell-left,6px); opacity:0; transform:translateX(-8px) scale(.85); filter:blur(2px); pointer-events:none; visibility:hidden; transition:opacity 180ms cubic-bezier(.4,0,.2,1),transform 220ms cubic-bezier(.4,0,.2,1),filter 220ms cubic-bezier(.4,0,.2,1),visibility 0s linear 220ms; }
  .dcb-attention-cell { flex:none; width:40px; overflow:hidden; }
  .dcb-attention-cell[data-kind=error] { order:0; }
  .dcb-attention-cell[data-kind=waiting] { order:1; }
  .dcb-attention-cell[data-kind=done] { order:2; }
  .dcb-attention-button { position:relative; display:grid; place-items:center; width:36px; height:36px; margin-inline:2px; padding:0; border:0; border-radius:10px; cursor:pointer; color:var(--attention-color); background:var(--attention-bg); transition:background-color 180ms,color 180ms; }
  .dcb-attention-button:hover { background:var(--attention-hover); }
  .dcb-attention-button:focus-visible { outline:2px solid currentColor; outline-offset:2px; }
  .dcb-attention-button[data-kind=done] { --attention-color:#218552; --attention-bg:#eaf7ef; --attention-hover:#d8f0e2; }
  .dcb-attention-button[data-kind=waiting] { --attention-color:#6861c3; --attention-bg:#efedfc; --attention-hover:#e3defb; }
  .dcb-attention-button[data-kind=error] { --attention-color:#cf424c; --attention-bg:#fcecee; --attention-hover:#f9dce0; }
  .dcb-attention-button svg { width:26px; height:26px; overflow:visible; fill:none; stroke:currentColor; stroke-width:2.3; stroke-linecap:round; stroke-linejoin:round; }
  .dcb-attention-count { position:absolute; top:0; right:0; min-width:15px; height:15px; padding:0 3px; border-radius:8px; background:var(--attention-color); color:white; font:600 10px/15px system-ui,sans-serif; text-align:center; }
  .dcb-attention-popover { box-sizing:border-box; position:absolute; inset:0; width:100%; height:100%; display:flex; flex-direction:column; padding:8px; border:0; border-radius:inherit; background:transparent; color:inherit; transform-origin:0 24px; }
  .dcb-attention-popover[data-moving] { will-change:opacity,transform,filter; }
  .dcb-attention-popover-heading { display:flex; align-items:center; justify-content:space-between; gap:12px; margin:0; padding:8px 10px 10px; font:600 13px/20px system-ui,sans-serif; }
  .dcb-attention-popover-heading > span:first-child { flex:1; min-width:0; }
  .dcb-attention-popover-total { color:#737985; font-weight:400; }
  .dcb-attention-close { flex:none; display:grid; place-items:center; width:26px; height:26px; padding:4px; border:0; border-radius:7px; background:transparent; color:inherit; cursor:pointer; transition:background-color 180ms cubic-bezier(.4,0,.2,1),transform 180ms cubic-bezier(.4,0,.2,1); }
  .dcb-attention-close:hover { background:#73798512; }
  .dcb-attention-close:active { transform:scale(.9); }
  .dcb-attention-close:focus-visible { outline:2px solid #737985; outline-offset:1px; }
  .dcb-attention-close svg { width:18px; height:18px; fill:none; stroke:currentColor; stroke-width:1.7; stroke-linecap:round; }
  .dcb-attention-session-list { min-height:0; max-height:360px; margin:0; padding:0; overflow-y:auto; overscroll-behavior:contain; list-style:none; }
  .dcb-attention-session-item { min-height:0; margin:0; overflow:hidden; }
  .dcb-attention-session-item[data-moving] { will-change:height,opacity,transform,filter; }
  .dcb-attention-session { display:flex; align-items:center; gap:10px; width:100%; min-width:0; min-height:52px; padding:9px 10px; border:0; border-radius:9px; background:transparent; color:inherit; text-align:left; font:13px/20px system-ui,sans-serif; cursor:pointer; transition:background-color 180ms cubic-bezier(.4,0,.2,1),transform 180ms cubic-bezier(.4,0,.2,1); }
  .dcb-attention-session:hover { background:#73798512; }
  .dcb-attention-session:active { transform:scale(.97); }
  .dcb-attention-session:focus-visible { outline:2px solid #737985; outline-offset:-2px; background:#73798512; }
  .dcb-attention-session:disabled { cursor:progress; opacity:.65; }
  .dcb-attention-session-dot { flex:none; width:8px; height:8px; border-radius:50%; background:var(--attention-color); }
  .dcb-attention-session-copy { flex:1; min-width:0; }
  .dcb-attention-session-title { display:block; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-weight:500; }
  .dcb-attention-session-status { display:block; color:var(--attention-color); font-size:12px; }
  .dcb-attention-popover-error { margin:6px 10px; font:12px/18px system-ui,sans-serif; }
  .dcb-attention-session[data-kind=done] { --attention-color:#218552; }
  .dcb-attention-session[data-kind=waiting] { --attention-color:#6861c3; }
  .dcb-attention-session[data-kind=error] { --attention-color:#cf424c; }
  .dcb-attention-check { stroke-dasharray:24; animation:dcb-attention-check 3.2s cubic-bezier(.22,.8,.26,1) infinite; }
  .dcb-attention-orbit { opacity:.35; transform-origin:12px 12px; animation:dcb-attention-orbit 3.2s ease-in-out infinite; }
  .dcb-attention-dots circle { fill:currentColor; stroke:none; }
  .dcb-attention-dots circle:nth-child(1) { animation:dcb-attention-dot-one 1.5s steps(1,end) infinite; }
  .dcb-attention-dots circle:nth-child(2) { animation:dcb-attention-dot-two 1.5s steps(1,end) infinite; }
  .dcb-attention-dots circle:nth-child(3) { animation:dcb-attention-dot-three 1.5s steps(1,end) infinite; }
  .dcb-attention-alert { transform-origin:12px 12px; animation:dcb-attention-alert 2.6s ease-in-out infinite; }
  .dcb-attention-ring { transform-origin:12px 12px; animation:dcb-attention-ring 2.6s ease-out infinite; }
  @keyframes dcb-attention-check { 0%{stroke-dashoffset:24;opacity:0} 10%{opacity:1} 27%,88%{stroke-dashoffset:0;opacity:1} 100%{stroke-dashoffset:0;opacity:0} }
  @keyframes dcb-attention-orbit { 0%,100%{transform:scale(.82);opacity:.15} 30%{transform:scale(1.08);opacity:.5} 55%,85%{transform:scale(1);opacity:.3} }
  @keyframes dcb-attention-dot-one { 0%,100%{opacity:1;transform:translateY(0)} 8%{transform:translateY(-2px)} 22%{transform:translateY(0)} }
  @keyframes dcb-attention-dot-two { 0%,100%{opacity:0;transform:translateY(0)} 33%{opacity:1;transform:translateY(-2px)} 49%{opacity:1;transform:translateY(0)} }
  @keyframes dcb-attention-dot-three { 0%,100%{opacity:0;transform:translateY(0)} 66%{opacity:1;transform:translateY(-2px)} 82%{opacity:1;transform:translateY(0)} }
  @keyframes dcb-attention-alert { 0%,12%,100%{transform:rotate(0) scale(1)} 3%{transform:rotate(-12deg) scale(1.1)} 6%{transform:rotate(10deg) scale(1.1)} 9%{transform:rotate(-6deg) scale(1.04)} }
  @keyframes dcb-attention-ring { 0%{transform:scale(.86);opacity:.6} 38%{transform:scale(1.18);opacity:0} 100%{transform:scale(1.18);opacity:0} }
  body[data-ds-dark-theme] .dcb-sidebar-attention { background:rgba(40,42,48,.97); border-color:#595b67; box-shadow:0 7px 24px #0005; }
  body[data-ds-dark-theme] .dcb-sidebar-attention::before { border-color:#595b67; }
  body[data-ds-dark-theme] .dcb-sidebar-attention { color:#edf0f5; }
  body[data-ds-dark-theme] .dcb-attention-popover-total { color:#b6bbc6; }
  body[data-ds-dark-theme] .dcb-attention-session:hover,body[data-ds-dark-theme] .dcb-attention-session:focus-visible,body[data-ds-dark-theme] .dcb-attention-close:hover { background:#ffffff10; }
  body[data-ds-dark-theme] .dcb-attention-session[data-kind=done] { --attention-color:#78dba4; }
  body[data-ds-dark-theme] .dcb-attention-session[data-kind=waiting] { --attention-color:#b6adff; }
  body[data-ds-dark-theme] .dcb-attention-session[data-kind=error] { --attention-color:#ff969e; }
  body[data-ds-dark-theme] .dcb-attention-button[data-kind=done] { --attention-color:#78dba4; --attention-bg:#254536; --attention-hover:#315b44; }
  body[data-ds-dark-theme] .dcb-attention-button[data-kind=waiting] { --attention-color:#b6adff; --attention-bg:#393451; --attention-hover:#49426b; }
  body[data-ds-dark-theme] .dcb-attention-button[data-kind=error] { --attention-color:#ff969e; --attention-bg:#512f36; --attention-hover:#683b43; }
  [data-dcb-background-only] .dcb-sidebar-attention,[data-dcb-background-only] .dcb-attention-popover { visibility:hidden; }
  @media(prefers-reduced-motion:reduce),(forced-colors:active) { .dcb-sidebar-attention * { animation:none!important; transition:none!important; } .dcb-attention-check{stroke-dashoffset:0} .dcb-attention-dots circle{opacity:1} .dcb-attention-ring{opacity:0} }
  @media(forced-colors:active) { .dcb-sidebar-attention,.dcb-sidebar-attention::before { background:Canvas; border-color:CanvasText; box-shadow:none; } .dcb-attention-button { color:ButtonText!important; background:ButtonFace!important; border:1px solid ButtonText; } .dcb-attention-count { color:HighlightText; background:Highlight; } }
  @media(prefers-reduced-motion:reduce),(forced-colors:active) { .dcb-attention-popover * { transition:none!important; } }
  @media(forced-colors:active) { .dcb-attention-popover { color:CanvasText!important; } .dcb-attention-session-status,.dcb-attention-popover-total { color:CanvasText!important; } .dcb-attention-session-dot { background:CanvasText!important; } }
`

// Read only the host's root status sources and already-retained event tails.
// Navigation uses the host only after an explicit session-list activation.
// DSH 0.2 exposes the status table on `uiSession`. DSH 0.3 made it a service of
// its own, and reading the old property there throws on every access.
export function withSessionStatus(scope,uiSession,use){
  let status=null
  try{status=uiSession?.sessionStatus||null}catch{/* separate service, injected below */}
  if(status)use(scope,status)
  else scope.inject?.(['uiSession.sessionStatus'],inner=>use(inner,inner.get('uiSession.sessionStatus')))
}

export function createSidebarAttention(doc,win){
  const quiet=win.matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active)')
  const states=new Map(),acknowledged=new Map(),failures=new Map(),tails=new Map(),cells=new Map()
  const notifications=new Map(),popupRows=new Map()
  const watchedMotion=new WeakSet()
  let services=null,unsubscribers=[],root=null,rootAnimation=null,revision=0,frame=0,enabled=true,disposed=false
  let popup=null,popupList=null,popupTotal=null,popupError=null,popupClose=null,popupAnimation=null,popupRevision=0,popupTrigger=null,opening=null
  let bubbleAnimation=null,compactAnchor=null
  const rest={opacity:1,transform:'none',filter:'blur(0px)'}
  function schedule(){if(!disposed&&!frame)frame=win.requestAnimationFrame(()=>{frame=0;sync()})}
  function animate(node,frames,id,options={}){
    if(quiet.matches||doc.hidden||typeof node.animate!=='function')return null
    const animation=node.animate(frames,{duration:260,easing:'cubic-bezier(.22,.8,.26,1)',fill:'both',...options});animation.id=id
    return animation
  }
  function cancelRoot(){rootAnimation?.cancel();rootAnimation=null}
  function cancelMorph(){bubbleAnimation?.cancel();bubbleAnimation=null;root?.removeAttribute('data-morphing')}
  function morphBubble(from,immediate=false){
    if(!root)return
    cancelMorph()
    const target=root.getBoundingClientRect(),box=rect=>({width:rect.width+'px',height:rect.height+'px',left:rect.left+'px',top:rect.top+'px'})
    if(immediate||['width','height','left','top'].every(key=>Math.abs(from[key]-target[key])<.5))return
    root.setAttribute('data-morphing','');bubbleAnimation=animate(root,[box(from),box(target)],'dcb-attention-morph')
    const animation=bubbleAnimation,finish=()=>{if(bubbleAnimation===animation)cancelMorph()}
    if(animation)animation.finished.then(finish,()=>{});else finish()
  }
  function popupControls(expanded){
    for(const cell of cells.values()){
      cell.button.setAttribute('aria-expanded',String(expanded))
      cell.node.inert=expanded
      if(expanded)cell.button.setAttribute('aria-controls',popup.id)
      else cell.button.removeAttribute('aria-controls')
    }
  }
  function closePopup(immediate=false){
    if(!popup||popup.hasAttribute('data-leaving')&&!immediate)return
    const node=popup,token=++popupRevision,current=win.getComputedStyle(node)
    const bubbleBox=root?.getBoundingClientRect()
    const from={opacity:current.opacity,transform:current.transform,filter:current.filter}
    popupAnimation?.cancel();popupControls(false);node.setAttribute('data-leaving','');node.setAttribute('aria-hidden','true');node.inert=true;node.setAttribute('data-moving','')
    if(root){root.removeAttribute('data-list-open');root.setAttribute('role','status');root.setAttribute('aria-label','其他会话有新状态，点击查看会话详情');root.setAttribute('aria-live','polite');root.style.removeProperty('--dcb-attention-list-height');if(compactAnchor){root.style.left=compactAnchor.left+'px';root.style.top=compactAnchor.top+'px'}morphBubble(bubbleBox,immediate)}
    popupAnimation=immediate?null:animate(node,[from,{opacity:0,transform:'translateX(-8px) scale(.9)',filter:'blur(3px)'}],'dcb-attention-popover-out',{duration:200,easing:'cubic-bezier(.4,0,.2,1)'})
    const finish=()=>{
      if(token!==popupRevision)return
      popupAnimation?.cancel();popupAnimation=null
      for(const row of popupRows.values())row.animation?.cancel()
      popupRows.clear();node.remove();popup=null;popupList=null;popupTotal=null;popupError=null;popupClose=null;popupTrigger=null
    }
    if(popupAnimation)popupAnimation.finished.then(finish,()=>{});else finish()
  }
  function dismissDetails(){
    const restoreFocus=popup?.contains(doc.activeElement),target=popupTrigger||root?.querySelector('.dcb-attention-button')
    closePopup()
    if(restoreFocus)target?.focus({preventScroll:true})
  }
  function toggleDetails(event){
    if(popup&&!popup.hasAttribute('data-leaving')){dismissDetails();return}
    popupTrigger=event.currentTarget;showPopup();popupClose?.focus({preventScroll:true})
  }
  function placePopup(){
    if(!popup||!root||popup.hasAttribute('data-leaving'))return
    const before=root.getBoundingClientRect(),width=Math.min(320,win.innerWidth-16)
    // Measure the unclipped buttons so staggered zero-height rows cannot place
    // a growing panel beyond the viewport during its entrance.
    const rowsHeight=[...popupRows.values()].filter(row=>!row.leaving).reduce((height,row)=>height+row.button.getBoundingClientRect().height,0)
    const height=Math.min(420,win.innerHeight-16,18+popup.firstElementChild.getBoundingClientRect().height+rowsHeight)
    const anchor=compactAnchor||before,left=Math.max(8,Math.min(anchor.left,win.innerWidth-width-8)),top=Math.max(8,Math.min(anchor.top,win.innerHeight-height-8))
    const previous=[root.style.getPropertyValue('--dcb-attention-list-height'),root.style.left,root.style.top].join('|')
    root.style.setProperty('--dcb-attention-list-height',height+'px');root.style.setProperty('--dcb-attention-tip-top',Math.max(12,Math.min(height-20,anchor.top+34-top))+'px');root.style.left=left+'px';root.style.top=top+'px'
    if(previous!==[height+'px',root.style.left,root.style.top].join('|'))morphBubble(before)
  }
  function selectSession(id){
    const entry=notifications.get(id),workspace=services?.uiWorkspace
    if(!entry||opening||typeof workspace?.openSession!=='function')return
    const request={id,services};opening=request
    const row=popupRows.get(id);if(row){row.button.disabled=true;row.button.setAttribute('aria-busy','true')}
    if(popupError){popupError.hidden=true;popupError.textContent=''}
    const failed=()=>{
      if(opening!==request)return
      opening=null
      if(disposed)return
      if(row){row.button.disabled=false;row.button.removeAttribute('aria-busy')}
      if(popupError){popupError.textContent='未能切换会话，请重试。';popupError.hidden=false}
    }
    let result
    try{result=workspace.openSession(id)}catch{failed();return}
    Promise.resolve(result).then(()=>{
      if(opening!==request)return
      opening=null
      if(disposed||services!==request.services)return
      acknowledged.set(id,entry.token);closePopup();schedule()
    },failed)
  }
  function renderPopupRows(){
    if(!popup||popup.hasAttribute('data-leaving'))return
    popupTotal.textContent=notifications.size+' 个会话'
    for(const [id,row]of popupRows)if(!notifications.has(id)&&!row.leaving){
      const style=win.getComputedStyle(row.node),height=row.node.getBoundingClientRect().height
      const from={height:height+'px',opacity:style.opacity,transform:style.transform,filter:style.filter}
      row.animation?.cancel();row.leaving=true;row.node.setAttribute('data-leaving','');row.node.setAttribute('data-moving','');row.node.inert=true
      row.animation=animate(row.node,[from,{height:'0px',opacity:0,transform:'translateX(-8px)',filter:'blur(2px)'}],'dcb-attention-row-out',{duration:200})
      const finish=()=>{if(!row.leaving)return;row.animation?.cancel();row.node.remove();popupRows.delete(id)}
      if(row.animation)row.animation.finished.then(finish,()=>{});else finish()
    }
    let index=0
    for(const [id,entry]of notifications){
      let row=popupRows.get(id),from=null
      if(!row){
        const node=doc.createElement('li'),button=doc.createElement('button'),dot=doc.createElement('span'),copy=doc.createElement('span'),title=doc.createElement('span'),status=doc.createElement('span')
        node.className='dcb-attention-session-item';button.className='dcb-attention-session';button.type='button';button.dataset.sessionId=id;dot.className='dcb-attention-session-dot';dot.setAttribute('aria-hidden','true');copy.className='dcb-attention-session-copy';title.className='dcb-attention-session-title';status.className='dcb-attention-session-status';copy.append(title,status);button.append(dot,copy);node.append(button);popupList.append(node)
        button.addEventListener('click',()=>selectSession(id));row={node,button,title,status,animation:null,leaving:false};popupRows.set(id,row)
        from={height:'0px',opacity:0,transform:'translateX(-8px)',filter:'blur(2px)'}
      }else if(row.leaving){
        const style=win.getComputedStyle(row.node);from={height:row.node.getBoundingClientRect().height+'px',opacity:style.opacity,transform:style.transform,filter:style.filter};row.animation?.cancel();row.leaving=false;row.node.inert=false;row.node.removeAttribute('data-leaving')
      }
      const title=String(entry.title||id),status=statusLabels[entry.kind]
      if(row.title.textContent!==title)row.title.textContent=title
      if(row.status.textContent!==status)row.status.textContent=status
      row.button.dataset.kind=entry.kind;row.button.title=title;row.button.setAttribute('aria-label',title+'，'+status);row.button.disabled=opening?.id===id
      if(opening?.id!==id)row.button.removeAttribute('aria-busy')
      if(from){
        row.node.setAttribute('data-moving','')
        row.animation=animate(row.node,[from,{height:row.button.getBoundingClientRect().height+'px',...rest}],'dcb-attention-row-in',{delay:Math.min(index*24,120)})
        const animation=row.animation,finish=()=>{if(row.animation!==animation)return;animation?.cancel();row.animation=null;row.node.removeAttribute('data-moving')}
        if(animation)animation.finished.then(finish,()=>{});else finish()
      }
      index++
    }
  }
  function showPopup(){
    if(disposed||!root||root.hasAttribute('data-leaving')||!notifications.size)return
    if(popup&&!popup.hasAttribute('data-leaving'))return
    const bubbleBox=root.getBoundingClientRect()
    if(!compactAnchor)compactAnchor={left:bubbleBox.left,top:bubbleBox.top}
    if(!root.hasAttribute('data-list-open'))for(const cell of cells.values())cell.node.style.setProperty('--dcb-attention-cell-left',cell.node.getBoundingClientRect().left-bubbleBox.left-1+'px')
    let from={opacity:0,transform:'translateX(-8px) scale(.9)',filter:'blur(3px)'}
    if(popup){const style=win.getComputedStyle(popup);from={opacity:style.opacity,transform:style.transform,filter:style.filter};popupAnimation?.cancel()}
    else{
      popup=doc.createElement('section');popup.className='dcb-attention-popover';popup.id='dcb-attention-sessions-'+Math.random().toString(36).slice(2,9);popup.setAttribute('role','group');popup.setAttribute('aria-label','待提醒会话')
      const heading=doc.createElement('h2'),label=doc.createElement('span');heading.className='dcb-attention-popover-heading';label.textContent='待提醒会话';popupTotal=doc.createElement('span');popupTotal.className='dcb-attention-popover-total'
      popupClose=doc.createElement('button');popupClose.type='button';popupClose.className='dcb-attention-close';popupClose.setAttribute('aria-label','收起会话详情');popupClose.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';popupClose.addEventListener('click',dismissDetails);heading.append(label,popupTotal,popupClose)
      popupList=doc.createElement('ul');popupList.className='dcb-attention-session-list';popupError=doc.createElement('p');popupError.className='dcb-attention-popover-error';popupError.setAttribute('role','status');popupError.hidden=true;popup.append(heading,popupList,popupError)
      root.append(popup)
    }
    const token=++popupRevision;popup.removeAttribute('data-leaving');popup.removeAttribute('aria-hidden');popup.inert=false;popup.setAttribute('data-moving','');root.setAttribute('data-list-open','');root.setAttribute('role','dialog');root.setAttribute('aria-label','待提醒会话');root.removeAttribute('aria-live');popupControls(true);renderPopupRows();placePopup();morphBubble(bubbleBox)
    popupAnimation=animate(popup,[from,rest],'dcb-attention-popover-in')
    const animation=popupAnimation,finish=()=>{if(token!==popupRevision)return;animation?.cancel();popupAnimation=null;popup?.removeAttribute('data-moving')}
    if(animation)animation.finished.then(finish,()=>{});else finish()
  }
  function hide(immediate=false){
    closePopup(immediate)
    if(!root)return
    if(root.hasAttribute('data-leaving')&&!immediate)return
    const node=root,token=++revision,current=win.getComputedStyle(node)
    const start={opacity:current.opacity,transform:current.transform,filter:current.filter}
    cancelRoot();node.dataset.leaving='';node.style.pointerEvents='none';node.setAttribute('aria-hidden','true')
    rootAnimation=immediate?null:animate(node,[start,{opacity:0,transform:'translate(-12px,8px) scale(.84)',filter:'blur(3px)'}],'dcb-attention-out')
    const finish=()=>{if(token!==revision)return;cancelRoot();cancelMorph();compactAnchor=null;for(const cell of cells.values())cell.animation?.cancel();cells.clear();node.remove();root=null}
    if(rootAnimation)rootAnimation.finished.then(finish,()=>{});else finish()
  }
  function makeRoot(){
    root=doc.createElement('div');root.className='dcb-sidebar-attention';root.setAttribute('role','status');root.setAttribute('aria-live','polite');root.setAttribute('aria-label','其他会话有新状态，点击查看会话详情');doc.body.append(root)
    rootAnimation=animate(root,[{opacity:0,transform:'translate(-12px,8px) scale(.84)',filter:'blur(3px)'},rest],'dcb-attention-in')
    const animation=rootAnimation;animation?.finished.then(()=>{if(rootAnimation===animation)cancelRoot()},()=>{})
  }
  function addCell(kind){
    const node=doc.createElement('div'),button=doc.createElement('button'),count=doc.createElement('span')
    node.className='dcb-attention-cell';node.dataset.kind=kind;button.className='dcb-attention-button';button.type='button';button.dataset.kind=kind;button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-expanded',String(!!popup&&!popup.hasAttribute('data-leaving')))
    if(popup&&!popup.hasAttribute('data-leaving'))button.setAttribute('aria-controls',popup.id)
    const shape=kind==='done'?'<circle class="dcb-attention-orbit" cx="12" cy="12" r="9.2" stroke-width="1.4"/><path class="dcb-attention-check" d="m6.5 12 3.5 3.6 7.5-7.4"/>':kind==='waiting'?'<g class="dcb-attention-dots"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></g>':'<circle class="dcb-attention-ring" cx="12" cy="12" r="9.3" stroke-width="1.4"/><g class="dcb-attention-alert"><path d="M12 5v8"/><circle cx="12" cy="18" r="1.3" fill="currentColor" stroke="none"/></g>'
    button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+shape+'</svg>';count.className='dcb-attention-count';count.setAttribute('aria-hidden','true');button.append(count);node.append(button);button.addEventListener('click',toggleDetails);root.append(node)
    const cell={node,button,count,animation:null,leaving:false};cells.set(kind,cell);return cell
  }
  function render(groups){
    if(!root)makeRoot()
    else if(root.hasAttribute('data-leaving')){++revision;cancelRoot();delete root.dataset.leaving;root.style.pointerEvents='';root.removeAttribute('aria-hidden');rootAnimation=animate(root,[{opacity:0,transform:'translate(-12px,8px) scale(.84)',filter:'blur(3px)'},rest],'dcb-attention-in');const animation=rootAnimation;animation?.finished.then(()=>{if(rootAnimation===animation)cancelRoot()},()=>{})}
    for(const kind of ['error','waiting','done']){
      const total=groups[kind]||0,previous=cells.get(kind)
      if(total){
        const cell=previous||addCell(kind)
        if(cell.leaving){cell.animation?.cancel();cell.animation=null;cell.leaving=false}
        if(!previous){cell.animation=animate(cell.node,[{width:'0px',opacity:0,transform:'scale(.8)',filter:'blur(2px)'},{width:'40px',...rest}],'dcb-attention-cell-in');const animation=cell.animation;animation?.finished.then(()=>{if(cell.animation===animation){animation.cancel();cell.animation=null}},()=>{})}
        const label=`${labels[kind]}（${total}），点击查看会话详情`;cell.button.setAttribute('aria-label',label);cell.count.hidden=total<2;cell.count.textContent=total>99?'99+':String(total)
      }else if(previous&&!previous.leaving){
        previous.leaving=true;previous.animation?.cancel();previous.animation=animate(previous.node,[{width:'40px',...rest},{width:'0px',opacity:0,transform:'scale(.8)',filter:'blur(2px)'}],'dcb-attention-cell-out')
        const finish=()=>{if(!previous.leaving)return;previous.animation?.cancel();previous.node.remove();cells.delete(kind)}
        if(previous.animation)previous.animation.finished.then(finish,()=>{});else finish()
      }
    }
  }
  function observeTail(id,binding){
    let record=tails.get(id)
    if(record?.source===binding?.eventSource)return record
    record?.off();tails.delete(id)
    if(!binding?.eventSource)return null
    record={source:binding.eventSource,off:()=>{},seq:-1,reason:''};record.off=record.source.subscribe(schedule);tails.set(id,record)
    return record
  }
  function collapsedAnchor(frame){
    if(!frame)return null
    const column=[...frame.children].find(node=>node.matches(names('sidebarCol')))
    const edge=[...frame.querySelectorAll('[data-dcb-sidebar-toggle-right]')].find(node=>!node.closest(excluded)&&node.getClientRects().length)
    // A collapsed flag names the target, not the rendered position. The host
    // can still be sliding its grid/overlay track and edge at this point.
    const tracks=[frame,column,edge].filter(Boolean).flatMap(node=>node.getAnimations()).filter(animation=>['width','grid-template-columns','left','transform','translate'].includes(animation.transitionProperty)&&!['finished','idle'].includes(animation.playState))
    for(const animation of tracks)if(!watchedMotion.has(animation)){watchedMotion.add(animation);animation.finished.then(schedule,schedule)}
    const desktop=doc.documentElement.hasAttribute('data-windows-titlebar')||doc.documentElement.dataset.platform==='darwin'
    const style=column&&win.getComputedStyle(column),inset=style?['borderLeftWidth','borderRightWidth','paddingLeft','paddingRight'].reduce((sum,key)=>sum+(parseFloat(style[key])||0),0):0
    const rail=desktop?0:56
    if(tracks.length||frame.querySelector('[data-dcb-sidebar-moving]:not([data-dcb-sidebar-ghost])')||column&&column.getBoundingClientRect().width>rail+inset+1)return null
    return {edge}
  }
  function sync(nextEnabled=enabled){
    enabled=nextEnabled;if(disposed)return
    const list=services?.sessions?.list?.getSnapshot(),statuses=services?.sessionStatus?.getSnapshot()
    if(!list||!statuses){hide(true);return}
    // byId also contains catalog-only children. ids is the host's actual
    // conversation list; older hosts may provide only byId.
    const ids=new Set((Array.isArray(list.ids)?list.ids:Object.keys(list.byId||{})).filter(id=>list.byId?.[id]&&list.byId[id].origin!=='subagent'&&!internalSessionId.test(id))),groups={}
    notifications.clear()
    for(const [id,tail]of tails)if(!ids.has(id)){tail.off();tails.delete(id)}
    for(const id of states.keys())if(!ids.has(id)){states.delete(id);acknowledged.delete(id);failures.delete(id)}
    for(const id of failures.keys())if(!ids.has(id))failures.delete(id)
    const visible=new Set([...doc.querySelectorAll('[data-conversation-content][data-conversation-session]')].filter(node=>node.getClientRects().length&&!node.closest(excluded)).map(node=>node.dataset.conversationSession))
    const frames=[...doc.querySelectorAll(names('frame'))].filter(node=>!node.closest(excluded)&&node.getClientRects().length)
    const expanded=frames.some(node=>node.getAttribute('data-sidebar-collapsed')==='false')
    for(const id of ids){
      const row=list.byId[id],status=statuses.get(id)||{},old=states.get(id),running=status.running??row.running
      const previous=old||{generation:0,kind:null,token:{},running:false,pending:null}
      const newRun=running&&!previous.running
      if(newRun){previous.generation++;failures.delete(id)}
      const tail=observeTail(id,services.sessions.binding?.(id))
      if(tail){
        if(newRun)tail.reason=''
        // EventSource entries are contiguous; visit only new events, backwards.
        const entries=tail.source.getSnapshot()?.entries||[];let latest=tail.seq
        for(let i=entries.length-1;i>=0;i--){const event=entries[i]?.event;if(!event)continue;const seq=event.seq??i;if(seq<=tail.seq)break;latest=Math.max(latest,seq);if(event.type==='turn/end'){const reason=event.data?.reason;tail.reason=typeof reason==='string'?reason:reason?.kind||reason?.type||'';break}if(event.type==='turn/start'){tail.reason='';break}}
        tail.seq=latest
      }
      const reason=tail?.reason||'',isOther=!visible.has(id)&&!(row.retainedBy?.mainView>0)
      // Keep the occurrence token stable when a session becomes visible. A
      // later switch away must not re-announce the same pending question.
      const kind=status.pendingInteraction?'waiting':!running&&(failures.has(id)||status.completionUnread&&failed.has(reason))?'error':!running&&status.completionUnread&&!stopped.has(reason)?'done':null
      const interaction=status.pendingInteraction,pending=interaction&&(interaction.key??interaction.id??interaction.requestId??interaction)
      const changed=kind!==previous.kind||previous.running!==running||(kind==='waiting'&&previous.pending!==pending)||(kind==='error'&&previous.failure!==failures.get(id))
      const state={generation:previous.generation,kind,running,pending,failure:failures.get(id),token:changed?{}:previous.token};states.set(id,state)
      if(expanded||!enabled||!isOther)acknowledged.set(id,state.token)
      if(kind&&isOther&&acknowledged.get(id)!==state.token){groups[kind]=(groups[kind]||0)+1;notifications.set(id,{id,kind,token:state.token,title:row.displayTitle||row.title||id})}
    }
    const collapsed=frames.find(node=>node.getAttribute('data-sidebar-collapsed')==='true')
    const anchor=enabled&&!doc.hidden&&!expanded&&Object.keys(groups).length?collapsedAnchor(collapsed):null
    if(!anchor)hide()
    else{
      render(groups)
      const {edge}=anchor
      if(edge){const bounds=edge.getBoundingClientRect(),compactWidth=14+[...cells.values()].filter(cell=>!cell.leaving).length*40;compactAnchor={left:Math.max(8,Math.min(bounds.left+26,win.innerWidth-compactWidth-8)),top:Math.max(8,bounds.top+bounds.height/2-46)};if(!root.hasAttribute('data-list-open')){root.style.left=compactAnchor.left+'px';root.style.top=compactAnchor.top+'px'}}
      renderPopupRows();placePopup()
    }
  }
  function disconnect(){for(const off of unsubscribers)off?.();unsubscribers=[];for(const tail of tails.values())tail.off();tails.clear();notifications.clear();opening=null;closePopup(true);services=null}
  function connect(value){
    disconnect();services=value&&{...value,sessionStatus:value.sessionStatus||value.uiSession?.sessionStatus}
    const current=services
    if(value?.sessions?.list&&current.sessionStatus){
      unsubscribers.push(value.sessions.list.subscribe(schedule),current.sessionStatus.subscribe(schedule))
      if(value.remote?.$on)unsubscribers.push(value.remote.$on('api-session/error',id=>{failures.set(id,{});schedule()}),value.remote.$on('api-session/status',(id,running)=>{if(running)failures.delete(id);schedule()}))
    }
    schedule();return()=>{if(services===current){disconnect();hide(true)}}
  }
  const observer=new win.MutationObserver(records=>{if(records.some(record=>!record.target.closest?.('.dcb-sidebar-attention,.dcb-attention-popover')&&(record.type==='attributes'||[...record.addedNodes,...record.removedNodes].some(node=>node.nodeType===1&&(node.matches(names('frame')+', [data-conversation-content]')||node.querySelector(names('frame')+', [data-conversation-content]'))))))schedule()})
  observer.observe(doc.body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-sidebar-collapsed','data-dcb-sidebar-moving','data-conversation-session','data-dcb-focus-frame']})
  const motionEnd=event=>{if(['width','grid-template-columns','left','transform','translate'].includes(event.propertyName)&&event.target.matches(names('frame')+','+names('sidebarCol')+',[data-dcb-sidebar-toggle-right]'))schedule()}
  const visibility=()=>{if(doc.hidden)hide(true);else schedule()}
  const calm=()=>{if(quiet.matches){cancelMorph();if(root?.dataset.leaving!==undefined)hide(true);else cancelRoot();for(const [kind,cell]of cells){cell.animation?.cancel();cell.animation=null;if(cell.leaving){cell.node.remove();cells.delete(kind)}}if(popup?.hasAttribute('data-leaving'))closePopup(true);else{popupAnimation?.cancel();popupAnimation=null;popup?.removeAttribute('data-moving');for(const [id,row]of popupRows){row.animation?.cancel();row.animation=null;row.node.removeAttribute('data-moving');if(row.leaving){row.node.remove();popupRows.delete(id)}}}}schedule()}
  const outside=event=>{if(popup&&!root?.contains(event.target)&&!popup.contains(event.target))closePopup()}
  const keyboard=event=>{
    const trigger=event.target.closest?.('.dcb-attention-button')
    if(event.key==='Escape'&&popup&&!popup.hasAttribute('data-leaving')){
      event.preventDefault();event.stopPropagation()
      dismissDetails()
    }else if((event.key==='ArrowDown'||event.key==='ArrowUp')&&(trigger||popup?.contains(event.target))){
      event.preventDefault();if(trigger)popupTrigger=trigger;showPopup()
      const buttons=[...popupRows.values()].filter(row=>!row.leaving&&!row.button.disabled).map(row=>row.button),index=buttons.indexOf(doc.activeElement)
      const next=index<0?(event.key==='ArrowDown'?0:buttons.length-1):(index+(event.key==='ArrowDown'?1:buttons.length-1))%buttons.length
      buttons[next]?.focus({preventScroll:true})
      doc.activeElement?.scrollIntoView({block:'nearest'})
    }
  }
  doc.addEventListener('visibilitychange',visibility);quiet.addEventListener('change',calm)
  doc.addEventListener('pointerdown',outside,true);doc.addEventListener('keydown',keyboard,true)
  doc.addEventListener('transitionend',motionEnd,true);doc.addEventListener('transitioncancel',motionEnd,true);win.addEventListener('resize',schedule)
  return{connect,sync,dispose(){disposed=true;disconnect();observer.disconnect();win.cancelAnimationFrame(frame);doc.removeEventListener('visibilitychange',visibility);doc.removeEventListener('pointerdown',outside,true);doc.removeEventListener('keydown',keyboard,true);doc.removeEventListener('transitionend',motionEnd,true);doc.removeEventListener('transitioncancel',motionEnd,true);win.removeEventListener('resize',schedule);quiet.removeEventListener('change',calm);hide(true);states.clear();acknowledged.clear();failures.clear()}}
}
