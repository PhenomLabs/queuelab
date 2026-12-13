import test from 'node:test'
import assert from 'node:assert/strict'
import {createQueue, tick} from './engine.js'

const settings = {rate:8, workers:5, failure:0, retryLimit:2}

test('a burst drains when arrivals stop', () => {
  const q = createQueue()
  tick(q, settings)
  assert.equal(q.ready.length, 3)
  tick(q, {...settings,rate:0})
  assert.equal(q.done, 8)
})

test('retries after one and two seconds, then dead-letters', () => {
  const q = createQueue()
  for (let i=0; i<4; i++) {
    tick(q, {...settings, rate:i===0?1:0, failure:100})
    assert.equal(q.dead, i===3?1:0)
  }
  assert.equal(q.retries, 2)
})

test('every job has exactly one state, including during outages', () => {
  const q = createQueue()
  let seed = 42
  for (let i=0; i<1000; i++) {
    tick(q, {...settings, workers:i%20, failure:25}, () => (seed=seed*16807%2147483647)/2147483647)
    assert.equal(q.sent, q.ready.length+q.delayed.length+q.done+q.dead)
  }
  assert.equal(q.history.length,60)
})
