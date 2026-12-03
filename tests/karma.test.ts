import assert from 'node:assert/strict'
import { test } from 'node:test'
import { addDays, toDayKey } from '../shared/dates.ts'
import { dayDeltaOf, isMemberName, isValidScore, signedScore } from '../shared/karma.ts'

test('dia em Lisboa: verão (UTC+1) e inverno (UTC+0)', () => {
  assert.equal(toDayKey(new Date('2026-07-14T22:59:59Z')), '2026-07-14')
  assert.equal(toDayKey(new Date('2026-07-14T23:00:00Z')), '2026-07-15')
  assert.equal(toDayKey(new Date('2026-12-03T23:59:59Z')), '2026-12-03')
  assert.equal(toDayKey(new Date('2026-12-04T00:00:00Z')), '2026-12-04')
})

test('mudança de hora: último domingo de março e de outubro', () => {
  // 29/03/2026 01:00 UTC: Lisboa passa a UTC+1
  assert.equal(toDayKey(new Date('2026-03-28T23:30:00Z')), '2026-03-28')
  assert.equal(toDayKey(new Date('2026-03-29T23:30:00Z')), '2026-03-30')
  // 25/10/2026 01:00 UTC: Lisboa volta a UTC+0
  assert.equal(toDayKey(new Date('2026-10-24T23:30:00Z')), '2026-10-25')
  assert.equal(toDayKey(new Date('2026-10-25T23:30:00Z')), '2026-10-25')
})

test('addDays atravessa meses e anos', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01')
  assert.equal(addDays('2026-03-01', -1), '2026-02-28')
})

test('pontuação com sinal e validação', () => {
  assert.equal(signedScore('negative', 4), -4)
  assert.ok(isValidScore(10, 'positive'))
  assert.ok(!isValidScore(0))
  assert.ok(!isValidScore(-3, 'positive'))
  assert.ok(!isValidScore(2.5))
})

test('delta do dia (o que as regras do Firestore conferem)', () => {
  assert.deepEqual(dayDeltaOf(7), { positive: 7, negative: 0, net: 7, count: 1, positiveCount: 1, negativeCount: 0 })
  assert.deepEqual(dayDeltaOf(-4), { positive: 0, negative: -4, net: -4, count: 1, positiveCount: 0, negativeCount: 1 })
})

test('nomes de membro', () => {
  assert.ok(isMemberName('Meln'))
  assert.ok(!isMemberName('meln'))
})

test('delta de correções', async () => {
  const { correctionDeltaOf } = await import('../shared/karma.ts')
  assert.deepEqual(correctionDeltaOf('positive', 7, 'rescore', 3), { positive: -4, negative: 0, net: -4, count: 0, positiveCount: 0, negativeCount: 0 })
  assert.deepEqual(correctionDeltaOf('negative', -5, 'void', 0), { positive: 0, negative: 5, net: 5, count: -1, positiveCount: 0, negativeCount: -1 })
  assert.deepEqual(correctionDeltaOf('negative', -2, 'rescore', -6), { positive: 0, negative: -4, net: -4, count: 0, positiveCount: 0, negativeCount: 0 })
})
