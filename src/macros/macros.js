'use strict';
/** Voice macros (v0.7.0): one spoken name -> a short chain of commands.
 * Pure helpers (no fs) so they are unit-testable; main.js owns the file.
 * Safety: a macro may only contain commands Sonara already understands,
 * never a risky step (send/delete/buy/pay/shutdown), never another
 * macro, and at most MAX_STEPS steps — a saved chain can never smuggle
 * an approval-gated action past the dialog. */
const MAX_STEPS = 8;
function normalizeName(name) {
  return String(name || '').toLowerCase().replace(/\s+/g, ' ').trim();
}
function cleanSteps(steps) {
  if (!Array.isArray(steps)) return [];
  return steps.map((s) => String(s || '').trim()).filter(Boolean);
}
/** Validate steps with the real parser before saving or running. */
function validateSteps(steps, parseCommand) {
  const list = cleanSteps(steps);
  if (!list.length) return { ok: false, reason: 'steps_missing' };
  if (list.length > MAX_STEPS) return { ok: false, reason: 'too_many_steps', max: MAX_STEPS };
  for (const step of list) {
    const action = parseCommand(step);
    if (action.type === 'risky' || action.requiresApproval) {
      return { ok: false, reason: 'risky_step', step };
    }
    if (action.type.startsWith('macro_')) return { ok: false, reason: 'nested_macro', step };
    if (action.type === 'unknown') return { ok: false, reason: 'unknown_step', step };
  }
  return { ok: true, steps: list };
}
function upsertMacro(store, name, steps, parseCommand) {
  const key = normalizeName(name);
  if (!key || key.length > 40) return { ok: false, reason: 'name_missing_or_long' };
  const check = validateSteps(steps, parseCommand);
  if (!check.ok) return check;
  return { ok: true, store: { ...(store || {}), [key]: check.steps }, name: key, steps: check.steps };
}
function findMacro(store, name) {
  const key = normalizeName(name);
  const steps = store && Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null;
  return Array.isArray(steps) && steps.length
    ? { ok: true, name: key, steps } : { ok: false, reason: 'not_found', name: key };
}
function listMacros(store) { return Object.keys(store || {}).sort(); }
function parseStore(json) {
  try {
    const data = JSON.parse(json || '{}');
    if (!data || typeof data !== 'object' || Array.isArray(data)) return {};
    const clean = {};
    for (const [k, v] of Object.entries(data)) {
      const steps = cleanSteps(v).slice(0, MAX_STEPS);
      if (normalizeName(k) && steps.length) clean[normalizeName(k)] = steps;
    }
    return clean;
  } catch { return {}; }
}
module.exports = { MAX_STEPS, normalizeName, validateSteps, upsertMacro, findMacro, listMacros, parseStore };
