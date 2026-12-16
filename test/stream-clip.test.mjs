import assert from 'node:assert/strict'
import test from 'node:test'
import {sampleStreamSpring,streamSpring,streamClipKeyframes} from '../src/stream-spring.js'

const cut=frame=>Number(/inset\(-9999px -9999px (-?[\d.]+)px/.exec(frame.clipPath)[1])

test('a rising row is never painted past the top of the status below it', () => {
  const spring=streamSpring(150,0),frames=streamClipKeyframes(spring,16)
  assert.ok(Math.abs(cut(frames[0])-134)<.01)
  for(const frame of frames){
    const painted=sampleStreamSpring(spring,frame.offset*spring.duration).position-Math.max(0,cut(frame))
    assert.ok(painted<=16.01,'painted bottom stays above the status')
  }
  assert.ok(cut(frames.at(-1))<0,'nothing is cut once the row has settled')
})

test('rows that cannot reach the status stay unclipped', () => {
  assert.equal(streamClipKeyframes(streamSpring(12,0),16),null)
  assert.equal(streamClipKeyframes(streamSpring(-80,0),0),null)
})

test('a status gliding on the same spring keeps its distance and needs no clip', () => {
  const spring=streamSpring(120,0)
  assert.equal(streamClipKeyframes(spring,16,spring,0),null)
  assert.ok(streamClipKeyframes(spring,16,spring,200),'a status further along is reached')
})
