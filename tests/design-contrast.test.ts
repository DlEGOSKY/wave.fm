import { expect, it } from 'vitest'
import tokens from '@/design/tokens.json'
function luminance(hex: string) {
  const rgb = hex.slice(1).match(/../g)!.map(part => parseInt(part, 16) / 255).map(channel => channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4)
  return rgb[0] * .2126 + rgb[1] * .7152 + rgb[2] * .0722
}
const contrast = (a: string, b: string) => (Math.max(luminance(a), luminance(b)) + .05) / (Math.min(luminance(a), luminance(b)) + .05)
it('keeps normal text and secondary text readable on shared surfaces', () => {
  for (const foreground of [tokens.colors.text, tokens.colors.muted]) for (const background of [tokens.colors.bg, tokens.colors.surface, tokens.extensions.inset, tokens.extensions.elevated]) expect(contrast(foreground, background)).toBeGreaterThanOrEqual(4.5)
  expect(contrast(tokens.extensions.onAccent, tokens.colors.accent)).toBeGreaterThanOrEqual(4.5)
  expect(contrast(tokens.colors.accent, tokens.colors.bg)).toBeGreaterThanOrEqual(3)
})
