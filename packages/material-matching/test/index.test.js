import assert from 'node:assert/strict'
import test from 'node:test'
import { normalizeMaterialType, scoreMaterialMatch } from '../src/index.js'

test('normalizeMaterialType trims and lowercases input', () => {
  assert.equal(normalizeMaterialType('  Steel-Pipe  '), 'steel-pipe')
  assert.equal(normalizeMaterialType(null), '')
})

test('scoreMaterialMatch returns 100 when all conditions match', () => {
  const result = scoreMaterialMatch(
    { type: 'steel', condition: 'A', quantity: 10 },
    { type: ' STEEL ', condition: 'A', quantity: 15 },
  )
  assert.equal(result.score, 100)
  assert.deepEqual(result.reasons, { type: true, condition: true, quantity: true })
})
