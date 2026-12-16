import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'

// The body's computed inset lives in the host stylesheet, so this checks the
// contract the docked card depends on: both width variables move together.
test('a custom text width also feeds the length DSH 0.3 docks its panel with', () => {
  const source=readFileSync(new URL('../src/conversation-width.js',import.meta.url),'utf8')
  assert.match(source,/body\.style\.setProperty\(TEXT,value,'important'\)\s+if\([^\n]+\)body\.style\.setProperty\(RESOLVED,value,'important'\)/)
  assert.match(source,/if\(record\.resolved\)body\.style\.setProperty\(RESOLVED,record\.resolved,record\.resolvedPriority\);else body\.style\.removeProperty\(RESOLVED\)/)
})
