import type { NumberFieldSingleValidation } from 'payload'
import { number } from 'payload/shared'

/**
 * Guest counts and rupee amounts are integers everywhere in the price engine. A decimal would make
 * the rounded price lines stop adding up to the total, so reject it, then apply the usual checks.
 */
export const wholeNumber: NumberFieldSingleValidation = (value, options) =>
  typeof value === 'number' && !Number.isInteger(value) ? 'Enter a whole number, without decimals.' : number(value, options)
