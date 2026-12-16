import assert from 'node:assert/strict'
import test from 'node:test'
import {withSessionStatus} from '../src/sidebar-attention.js'

test('the 0.2 status property is used without waiting for another service', () => {
  const status={},seen=[],scope={inject:()=>assert.fail('no service to wait for')}
  withSessionStatus(scope,{sessionStatus:status},(owner,value)=>seen.push([owner,value]))
  assert.deepEqual(seen,[[scope,status]])
})

test('the 0.3 status service is injected and its guarded property never escapes', () => {
  const status={},seen=[],inner={get:name=>name==='uiSession.sessionStatus'?status:null}
  const uiSession={get sessionStatus(){throw new Error('cannot get property "uiSession.sessionStatus" without inject')}}
  withSessionStatus({inject:(names,use)=>{assert.deepEqual(names,['uiSession.sessionStatus']);use(inner)}},uiSession,(owner,value)=>seen.push([owner,value]))
  assert.deepEqual(seen,[[inner,status]])
})
