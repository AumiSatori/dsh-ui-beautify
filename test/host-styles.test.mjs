import assert from 'node:assert/strict'
import test from 'node:test'
import {hostStyleText} from '../src/host-styles.js'
import {portalPanel} from '../src/stat-popover-motion.js'

const doc=known=>({querySelector:selector=>Object.hasOwn(known,selector)?{textContent:known[selector]}:null})
const module='@deepseek-ai/dsh-client-ui-conversation/ContextMeter.module.css'

test('CSS modules are found through the style tags of DSH 0.2 and 0.3', () => {
  assert.equal(hostStyleText(doc({[`style[data-plugin-css="${module}"]`]:'old'}),module),'old')
  assert.equal(hostStyleText(doc({'style[data-plugin="@deepseek-ai/dsh-client-ui-conversation"][data-path$="/ContextMeter.module.css"]':'new'}),module),'new')
  assert.equal(hostStyleText(doc({}),module),'')
})

test('a popover is found directly under body and inside the 0.3 document portal', () => {
  const panel={nodeType:1,hasAttribute:()=>false},portal=child=>({nodeType:1,hasAttribute:name=>name==='data-document-portal',firstElementChild:child})
  assert.equal(portalPanel(panel),panel);assert.equal(portalPanel(portal(panel)),panel)
  const empty=portal(null);assert.equal(portalPanel(empty),empty);const text={nodeType:3};assert.equal(portalPanel(text),text)
})
