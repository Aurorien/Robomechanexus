/**
 * Generic schema-based request validation.
 *
 * A schema maps field names to rules:
 *   { name: { type: 'string', max: 200 }, id: { type: 'id' } }
 *
 * Supported rule types:
 *   string - must be a string; trimmed; `min` (default 1) and `max` length in
 *            characters (code points, matching Postgres varchar(n)).
 *   id     - positive integer given as digits only; `max` defaults to the
 *            Postgres integer/serial limit. Converted to a Number.
 *
 * Every field is required unless the rule has `optional: true`.
 * Only fields declared in the schema are kept; anything else is dropped.
 */

const PG_INT_MAX = 2147483647;

const ruleCheckers = {
  string(value, rule) {
    if (typeof value !== 'string') {
      return { error: 'must be a string' };
    }
    const trimmed = value.trim();
    const length = [...trimmed].length;
    const min = rule.min ?? 1;

    if (length < min) {
      return { error: min === 1 ? 'cannot be empty' : `must be at least ${min} characters` };
    }
    if (rule.max !== undefined && length > rule.max) {
      return { error: `must be at most ${rule.max} characters` };
    }
    return { value: trimmed };
  },

  id(value, rule) {
    const max = rule.max ?? PG_INT_MAX;
    const str = typeof value === 'number' ? String(value) : value;

    if (typeof str !== 'string' || !/^\d+$/.test(str)) {
      return { error: 'must be a valid positive integer' };
    }
    const num = Number(str);
    if (num <= 0 || num > max) {
      return { error: 'must be a valid positive integer' };
    }
    return { value: num };
  }
};

export function validate(schema, source = 'body') {
  for (const [field, rule] of Object.entries(schema)) {
    if (!ruleCheckers[rule.type]) {
      throw new Error(`Unknown validation rule type "${rule.type}" for field "${field}"`);
    }
  }

  return function validationMiddleware(req, res, next) {
    const input = req[source] ?? {};
    const errors = [];
    const sanitized = {};

    for (const [field, rule] of Object.entries(schema)) {
      const value = input[field];

      if (value === undefined || value === null) {
        if (!rule.optional) {
          errors.push(`${field} is required`);
        }
        continue;
      }

      const result = ruleCheckers[rule.type](value, rule);
      if (result.error) {
        errors.push(`${field} ${result.error}`);
      } else {
        sanitized[field] = result.value;
      }
    }

    if (errors.length > 0) {
      return res.status(400).json({
        error: {
          message: `Validation failed: ${errors.join(', ')}`,
          statusCode: 400,
          type: 'ValidationError'
        }
      });
    }

    if (source === 'body') {
      req.body = sanitized;
    } else {
      // req.params / req.query can't always be reassigned; update in place.
      for (const key of Object.keys(req[source])) {
        if (!(key in sanitized)) delete req[source][key];
      }
      Object.assign(req[source], sanitized);
    }

    next();
  };
}
