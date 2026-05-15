import assert from 'node:assert'
import { describe, it } from 'node:test'
import { parse } from './timestamp'

const p = (text: string) => {
	return parse(text, { timezone: 'Pacific/Auckland' })
}

describe('timestamp', () => {
	it('can parse timestamps', () => {
		assert.deepEqual(p('[2021-04-24 Sat]'), {
			date: new Date('2021-04-23T12:00:00.000Z'),
			end: undefined
		})
		assert.deepEqual(p('<2021-04-24 Sat>'), {
			date: new Date('2021-04-23T12:00:00.000Z'),
			end: undefined
		})
		assert.deepEqual(p('<2021-04-24 Sat 19:15>'), {
			date: new Date('2021-04-24T07:15:00.000Z'),
			end: undefined
		})
		assert.deepEqual(p('<2021-04-24 Sat 19:15-22:00>'), {
			date: new Date('2021-04-24T07:15:00.000Z'),
			end: new Date('2021-04-24T10:00:00.000Z')
		})
		assert.deepEqual(p('<2019-08-19 Mon>--<2019-08-20 Tue>'), {
			date: new Date('2019-08-18T12:00:00.000Z'),
			end: new Date('2019-08-19T12:00:00.000Z')
		})
	})

	it('can parse timestamps without day name (#99)', () => {
		assert.deepEqual(p('<2021-06-27>'), {
			date: new Date('2021-06-26T12:00:00.000Z'),
			end: undefined
		})
		assert.deepEqual(p('[2021-06-27]'), {
			date: new Date('2021-06-26T12:00:00.000Z'),
			end: undefined
		})
		assert.deepEqual(p('<2021-06-27 14:30>'), {
			date: new Date('2021-06-27T02:30:00.000Z'),
			end: undefined
		})
	})

	it('can parse timestamps with repeater (#69/#36)', () => {
		assert.deepEqual(p('<2017-12-10 Sun .+1w>'), {
			date: new Date('2017-12-09T11:00:00.000Z'),
			end: undefined,
			repeater: { type: '.+', value: 1, unit: 'w' }
		})
		assert.deepEqual(p('<2021-04-24 Sat ++2d>'), {
			date: new Date('2021-04-23T12:00:00.000Z'),
			end: undefined,
			repeater: { type: '++', value: 2, unit: 'd' }
		})
		assert.deepEqual(p('<2021-04-24 Sat +1m>'), {
			date: new Date('2021-04-23T12:00:00.000Z'),
			end: undefined,
			repeater: { type: '+', value: 1, unit: 'm' }
		})
	})

	it('can parse timestamps with warning delay (#69/#36)', () => {
		assert.deepEqual(p('<2021-04-24 Sat -2d>'), {
			date: new Date('2021-04-23T12:00:00.000Z'),
			end: undefined,
			warning: { type: '-', value: 2, unit: 'd' }
		})
		assert.deepEqual(p('<2021-04-24 Sat --3d>'), {
			date: new Date('2021-04-23T12:00:00.000Z'),
			end: undefined,
			warning: { type: '--', value: 3, unit: 'd' }
		})
	})

	it('can parse timestamps with both repeater and warning (#69/#36)', () => {
		assert.deepEqual(p('<2017-12-10 Sun .+1w -2d>'), {
			date: new Date('2017-12-09T11:00:00.000Z'),
			end: undefined,
			repeater: { type: '.+', value: 1, unit: 'w' },
			warning: { type: '-', value: 2, unit: 'd' }
		})
	})
})
