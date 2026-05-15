import type { Reader } from 'text-kit'
import { parse as parseTimestamp } from '../../timestamp.js'
import type { Tokenizer } from '../index.js'

const ACTIVE_PATTERN = /^<\d{4}-\d{2}-\d{2}[^>]*>(?:--<\d{4}-\d{2}-\d{2}[^>]*>)?/
const INACTIVE_PATTERN = /^\[\d{4}-\d{2}-\d{2}[^\]]*\](?:--\[\d{4}-\d{2}-\d{2}[^\]]*\])?/

export default (timezone: string): Tokenizer =>
	(reader: Reader) => {
		const { now, getChar, match, jump } = reader

		const start = now()
		const ch = getChar()

		if (ch !== '<' && ch !== '[') return

		const pattern = ch === '<' ? ACTIVE_PATTERN : INACTIVE_PATTERN
		const m = match(pattern)
		if (!m) return

		const parsed = parseTimestamp(m.result[0], { timezone })
		if (!parsed) return

		jump(m.position.end)

		return {
			type: 'timestamp',
			active: ch === '<',
			value: parsed,
			position: { start, end: m.position.end }
		}
	}
