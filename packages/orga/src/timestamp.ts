import { zonedTimeToUtc } from 'date-fns-tz'
import { read } from 'text-kit'
import type {
	Timestamp,
	TimestampDelay,
	TimestampRepeater,
	TimeUnit
} from './types.js'

// Matches repeater (.+, ++, +) or warning delay (-, --) followed by integer + unit
const REPEATER_OR_DELAY = /^(\.\+|\+\+|\+|-{1,2})(\d+)([hdwmyHDWMY])/

export const parse = (
	input: string,
	{ timezone = Intl.DateTimeFormat().resolvedOptions().timeZone } = {}
): Timestamp | undefined => {
	const { match, eat, getChar, jump } = read(input)

	eat('whitespaces')
	const timestamp = () => {
		// opening bracket
		const opening = eat(/[<[]/g)
		if (!opening) return

		// date (required)
		const dateResult = eat(/\d{4}-\d{2}-\d{2}/)
		if (!dateResult) return
		const _date = dateResult.value
		let date = _date

		eat('whitespaces')

		let end: string | undefined

		// day name (optional)
		eat(/[a-zA-Z]+/)
		eat('whitespaces')

		// time (optional)
		const time = match(/(\d{2}:\d{2})(?:-(\d{2}:\d{2}))?/)
		if (time) {
			date = `${_date} ${time.result[1]}`
			if (time.result[2]) {
				end = `${_date} ${time.result[2]}`
			}
			jump(time.position.end)
		}

		// repeater and/or warning delay (optional, up to one each, any order)
		let repeater: TimestampRepeater | undefined
		let warning: TimestampDelay | undefined
		for (let i = 0; i < 2; i++) {
			eat('whitespaces')
			const rd = match(REPEATER_OR_DELAY)
			if (!rd) break
			jump(rd.position.end)
			const prefix = rd.result[1]
			const value = parseInt(rd.result[2], 10)
			const unit = rd.result[3].toLowerCase() as TimeUnit
			if (prefix === '.+' || prefix === '++' || prefix === '+') {
				repeater = { type: prefix as '+' | '++' | '.+', value, unit }
			} else {
				warning = { type: prefix as '-' | '--', value, unit }
			}
		}

		// closing bracket (must match opening)
		eat('whitespaces')
		const closing = getChar()
		if (
			(opening.value === '[' && closing === ']') ||
			(opening.value === '<' && closing === '>')
		) {
			eat('char')
			return {
				date: zonedTimeToUtc(date, timezone),
				end: end ? zonedTimeToUtc(end, timezone) : undefined,
				...(repeater !== undefined ? { repeater } : {}),
				...(warning !== undefined ? { warning } : {})
			}
		}
	}

	const ts = timestamp()
	if (!ts) return

	if (!ts.end) {
		const doubleDash = eat(/--/)
		if (doubleDash) {
			const end = timestamp()
			if (end) {
				ts.end = end.date
			}
		}
	}

	return ts
}
