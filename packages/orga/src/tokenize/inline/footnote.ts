import type { Reader } from 'text-kit'
import type { Token } from '../../types.js'
import { tokenize } from './index.js'

const tokFootnoteRefernece = (reader: Reader) => {
	const tokens: Token[] = []

	const { eat, now, jump } = reader
	const fnb = eat(/^\[fn:/)
	if (!fnb) return
	tokens.push({
		type: 'opening',
		element: 'footnote.reference',
		position: fnb.position
	})
	const closing = reader.findClosing(fnb.position.start)
	if (!closing) return
	const label = eat(/^[\w_-]+/)
	if (label) {
		tokens.push({
			type: 'footnote.label',
			label: label.value,
			position: label.position
		})
	}
	if (label && now().offset === closing.offset) {
		const closingChar = eat()
		if (!closingChar) return
		tokens.push({
			type: 'closing',
			element: 'footnote.reference',
			position: closingChar.position
		})
		return tokens
	}

	if (!eat(/^:/)) return
	const defRange = {
		start: now(),
		end: closing
	}

	const more = tokenize(reader.read(defRange))
	tokens.push(...more)
	jump(closing)

	const closingBracket = eat()
	if (!closingBracket) return
	tokens.push({
		type: 'closing',
		element: 'footnote.reference',
		position: closingBracket.position
	})

	return tokens
}

export default tokFootnoteRefernece
