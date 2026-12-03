import assert from 'node:assert/strict'
import { test } from 'node:test'
import { holtForecast } from '../shared/forecast.ts'

test('série constante prevê o mesmo valor', () => {
  const { fitted, forecast } = holtForecast([3, 3, 3, 3, 3], 4)
  assert.ok(fitted.every((v) => Math.abs(v - 3) < 1e-9))
  assert.ok(forecast.every((v) => Math.abs(v - 3) < 1e-9))
})

test('tendência de subida continua, mas amortecida', () => {
  const { forecast } = holtForecast([0, 1, 2, 3, 4, 5, 6, 7], 7)
  assert.ok(forecast[0]! > 4)
  const steps = forecast.slice(1).map((v, i) => v - forecast[i]!)
  assert.ok(steps.every((s) => s > 0), 'continua a subir')
  assert.ok(steps.every((s, i) => i === 0 || s < steps[i - 1]!), 'cada passo é menor (amortecido)')
})

test('sem dados prevê 0; um só dia prevê esse valor', () => {
  assert.deepEqual(holtForecast([], 3).forecast, [0, 0, 0])
  assert.deepEqual(holtForecast([-2], 2).forecast, [-2, -2])
})
