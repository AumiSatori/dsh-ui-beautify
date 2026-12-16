import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import {dressSessionPanel,sessionPanelToggle,sessionPanelState,createSessionPanelEntry,sessionPanelCss,SESSION_PANEL_SLOT} from '../src/session-panel.js'
import {desktopFilesApi,fileApplications,openFileWith} from '../src/file-context-actions.js'

const client=readFileSync(new URL('../client.js',import.meta.url),'utf8').replaceAll('\r\n','\n')

// The smallest element that behaves like the host's toggle, panel and probe.
class Node extends EventTarget{
  constructor(attrs={},parent=null){super();this.attrs=new Map(Object.entries(attrs));this.parent=parent;this.kids=[];this.isConnected=true;this.width=0
    const classes=new Set();this.classList={add:v=>classes.add(v),remove:v=>classes.delete(v),contains:v=>classes.has(v)}
    const vars=new Map();this.style={setProperty:(k,v)=>vars.set(k,v),removeProperty:k=>vars.delete(k),getPropertyValue:k=>vars.get(k)||''};parent?.kids.push(this)}
  getAttribute(k){return this.attrs.has(k)?this.attrs.get(k):null}
  setAttribute(k,v){this.attrs.set(k,String(v))}
  removeAttribute(k){this.attrs.delete(k)}
  closest(selector){const key=selector.match(/^\[([\w-]+)\]$/)?.[1];for(let node=this;node;node=node.parent)if(key&&node.attrs.has(key))return node;return null}
  contains(node){for(;node;node=node.parent)if(node===this)return true;return false}
  getBoundingClientRect(){return{width:this.width}}
  // React listens at its root, so a press stopped at the button never reaches the host.
  click(){if(this.dispatchEvent(new Event('click',{cancelable:true})))this.hostPress?.()}
}
// Mirrors SessionPanelState.toggle of DSH 0.3: with room it flips the saved
// preference, otherwise it opens or closes the Session's overlay.
function host({docks=false,open=false,available=true}={}){
  const content=new Node({'data-conversation-session':'s1'}),probe=new Node({'data-session-panel-probe':''},content);probe.width=docks?1:0
  const toggle=new Node({'data-session-panel-toggle':'','aria-expanded':String(open)});if(!available)toggle.setAttribute('aria-disabled','true')
  const panel=new Node({'data-session-panel':docks?'docked':'overlay'},content),outside=new Node(),body=new Node()
  const state={presses:0}
  const doc=Object.assign(new EventTarget(),{activeElement:body,
    getElementById:id=>id==='dsh-session-panel-toggle-s1'?toggle:id==='dsh-session-panel-s1'&&toggle.getAttribute('aria-expanded')==='true'?panel:null,
    querySelectorAll:selector=>selector==='[data-session-panel-probe]'?[probe]:[]})
  toggle.hostPress=()=>{if(!available)return;state.presses++;toggle.setAttribute('aria-expanded',String(toggle.getAttribute('aria-expanded')!=='true'))}
  const timers=new Map();let serial=0
  const win={setTimeout:fn=>{timers.set(++serial,fn);return serial},clearTimeout:id=>timers.delete(id)}
  const over=target=>{const event=new Event('pointerover');Object.defineProperty(event,'target',{value:target});doc.dispatchEvent(event)}
  const enter=type=>{const event=new Event('pointerenter');event.pointerType=type;toggle.dispatchEvent(event)}
  return{doc,win,toggle,panel,outside,state,over,enter,flush:()=>{const list=[...timers.values()];timers.clear();for(const fn of list)fn()},isOpen:()=>toggle.getAttribute('aria-expanded')==='true'}
}

test('the native card is dressed only while the section is mounted and restored exactly', () => {
  const panel=new Node({'data-session-panel':'docked'}),section=new Node({'data-session-panel-section':'dsh-ui-beautify'},panel),root=new Node({},section)
  const undress=dressSessionPanel(root,{cardStyle:'glass',width:360})
  assert.ok(panel.classList.contains('dcb-summary'));assert.equal(panel.getAttribute('data-card-style'),'glass');assert.equal(panel.style.getPropertyValue('--dcb-card-width'),'360px')
  undress()
  assert.ok(!panel.classList.contains('dcb-summary'));assert.deepEqual([...panel.attrs.keys()],['data-session-panel']);assert.deepEqual([...section.attrs.keys()],['data-session-panel-section']);assert.equal(panel.style.getPropertyValue('--dcb-card-width'),'')
})

test('a 0.2 host without the native card is left alone', () => {
  assert.doesNotThrow(()=>dressSessionPanel(new Node(),{})())
  const doc={getElementById:()=>null,querySelectorAll:()=>[]}
  assert.equal(sessionPanelToggle(doc,'s1',{querySelector:()=>null}),null)
  assert.deepEqual(sessionPanelState(doc,null,'s1'),{available:false,open:false,docks:false})
})

test('an automatic reveal opens the floating card but never moves a docked one', () => {
  const floating=host();let entry=createSessionPanelEntry(floating.doc,floating.win,{toggle:floating.toggle,sessionId:'s1'})
  assert.equal(entry.reveal(),true);assert.equal(floating.isOpen(),true);assert.equal(entry.reveal(),false);assert.equal(floating.state.presses,1)
  entry.dispose();assert.equal(floating.isOpen(),true,'unloading keeps what the reveal opened')
  for(const options of[{docks:true},{available:false}]){const value=host(options);entry=createSessionPanelEntry(value.doc,value.win,{toggle:value.toggle,sessionId:'s1'});assert.equal(entry.reveal(),false);value.enter('mouse');assert.equal(value.state.presses,0);entry.dispose()}
})

test('hover opens and closes the floating card, and a press keeps it', () => {
  const value=host(),entry=createSessionPanelEntry(value.doc,value.win,{toggle:value.toggle,sessionId:'s1'})
  value.enter('touch');assert.equal(value.isOpen(),false)
  value.enter('mouse');assert.equal(value.isOpen(),true)
  value.over(value.outside);value.over(value.panel);value.flush();assert.equal(value.isOpen(),true,'reaching the card cancels the close')
  value.over(value.outside);value.flush();assert.equal(value.isOpen(),false)
  value.enter('mouse');value.toggle.click();assert.equal(value.isOpen(),true,'the press pins instead of closing')
  value.over(value.outside);value.flush();assert.equal(value.isOpen(),true)
  value.toggle.click();assert.equal(value.isOpen(),false)
  entry.dispose();value.enter('mouse');assert.equal(value.isOpen(),false)
})

test('the client chooses the native card by slot and keeps the earlier card otherwise', () => {
  assert.equal(SESSION_PANEL_SLOT,'conversation.session.panel.section')
  assert.match(client,/let nativePanel = false/)
  assert.match(client,/scope\.slots\.inject\(DcbLens\.SESSION_PANEL_SLOT/)
  assert.match(client,/any && nativePanel \? h\(NativeEntry[^\n]+: any \? h\(SummaryContent/)
  assert.match(client,/\.dcb-summary:not\(\[data-session-panel\]\) \{ position: absolute;/,'host geometry is never overridden by the plugin card')
  assert.doesNotMatch(sessionPanelCss,/(?:^|[{;\s])(?:top|right|max-height|position):/)
})

test('file actions follow the desktopFiles remote of DSH 0.3', async () => {
  assert.equal(desktopFilesApi(undefined),null);assert.equal(desktopFilesApi({}),null)
  const requests=[],api=desktopFilesApi({applications:async()=>({ok:true,value:[{id:'ed',name:'Editor',default:true}]}),open:async request=>{requests.push(request);return{ok:true,value:{opened:true}}}})
  assert.deepEqual(await fileApplications(api,'D:/a.md'),[{id:'ed',name:'Editor',default:true}])
  await openFileWith(api,'D:/a.md','ed');assert.deepEqual(requests,[{path:'D:/a.md',application:'ed'}])
})
