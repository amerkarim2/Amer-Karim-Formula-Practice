// Amer Karim Formula Practice - a marked drill on rearranging the course formulas (no DOM)
(function (root) {
  'use strict';

  // Each formula knows its own variables, its units, and how to work out any one of them from the others.
  var FORMULAS = [
    { id: 'ohm', text: 'V = I R', vars: ['V', 'I', 'R'], units: { V: 'V', I: 'A', R: 'Ω' },
      forms: { V: 'V = I R', I: 'I = V / R', R: 'R = V / I' },
      solve: { V: function (v) { return v.I * v.R; }, I: function (v) { return v.V / v.R; }, R: function (v) { return v.V / v.I; } } },
    { id: 'newton', text: 'F = m a', vars: ['F', 'm', 'a'], units: { F: 'N', m: 'kg', a: 'm/s²' },
      forms: { F: 'F = m a', m: 'm = F / a', a: 'a = F / m' },
      solve: { F: function (v) { return v.m * v.a; }, m: function (v) { return v.F / v.a; }, a: function (v) { return v.F / v.m; } } },
    { id: 'motion', text: 'v = u + a t', vars: ['v', 'u', 'a', 't'], units: { v: 'm/s', u: 'm/s', a: 'm/s²', t: 's' },
      forms: { v: 'v = u + a t', u: 'u = v - a t', a: 'a = (v - u) / t', t: 't = (v - u) / a' },
      solve: { v: function (v) { return v.u + v.a * v.t; }, u: function (v) { return v.v - v.a * v.t; }, a: function (v) { return (v.v - v.u) / v.t; }, t: function (v) { return (v.v - v.u) / v.a; } } },
    { id: 'density', text: 'ρ = m / V', vars: ['ρ', 'm', 'V'], units: { 'ρ': 'kg/m³', m: 'kg', V: 'm³' },
      forms: { 'ρ': 'ρ = m / V', m: 'm = ρ V', V: 'V = m / ρ' },
      solve: { 'ρ': function (v) { return v.m / v.V; }, m: function (v) { return v['ρ'] * v.V; }, V: function (v) { return v.m / v['ρ']; } } },
    { id: 'power', text: 'P = W / t', vars: ['P', 'W', 't'], units: { P: 'W', W: 'J', t: 's' },
      forms: { P: 'P = W / t', W: 'W = P t', t: 't = W / P' },
      solve: { P: function (v) { return v.W / v.t; }, W: function (v) { return v.P * v.t; }, t: function (v) { return v.W / v.P; } } },
    { id: 'charge', text: 'Q = I t', vars: ['Q', 'I', 't'], units: { Q: 'C', I: 'A', t: 's' },
      forms: { Q: 'Q = I t', I: 'I = Q / t', t: 't = Q / I' },
      solve: { Q: function (v) { return v.I * v.t; }, I: function (v) { return v.Q / v.t; }, t: function (v) { return v.Q / v.I; } } },
    { id: 'heat', text: 'Q = m c ΔT', vars: ['Q', 'm', 'c', 'ΔT'], units: { Q: 'J', m: 'kg', c: 'J/kg·°C', 'ΔT': '°C' },
      forms: { Q: 'Q = m c ΔT', m: 'm = Q / (c ΔT)', c: 'c = Q / (m ΔT)', 'ΔT': 'ΔT = Q / (m c)' },
      solve: { Q: function (v) { return v.m * v.c * v['ΔT']; }, m: function (v) { return v.Q / (v.c * v['ΔT']); }, c: function (v) { return v.Q / (v.m * v['ΔT']); }, 'ΔT': function (v) { return v.Q / (v.m * v.c); } } },
    { id: 'wave', text: 'v = f λ', vars: ['v', 'f', 'λ'], units: { v: 'm/s', f: 'Hz', 'λ': 'm' },
      forms: { v: 'v = f λ', f: 'f = v / λ', 'λ': 'λ = v / f' },
      solve: { v: function (v) { return v.f * v['λ']; }, f: function (v) { return v.v / v['λ']; }, 'λ': function (v) { return v.v / v.f; } } },
    { id: 'moles', text: 'n = m / M', vars: ['n', 'm', 'M'], units: { n: 'mol', m: 'g', M: 'g/mol' },
      forms: { n: 'n = m / M', m: 'm = n M', M: 'M = m / n' },
      solve: { n: function (v) { return v.m / v.M; }, m: function (v) { return v.n * v.M; }, M: function (v) { return v.m / v.n; } } }
  ];

  function tidy(x) { return Math.round(x * 1e9) / 1e9; }
  function real(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error('القيمة ' + name + ' مش رقم');
    return n;
  }

  function find(id) {
    var key = String(id === undefined || id === null ? '' : id).trim();
    for (var i = 0; i < FORMULAS.length; i++) if (FORMULAS[i].id === key) return FORMULAS[i];
    throw new Error('القانون "' + key + '" مش في الجدول');
  }

  // The rearranged formula written out, which is the thing the drill is really testing.
  function rearranged(id, target) {
    var f = find(id);
    var t = String(target === undefined || target === null ? '' : target).trim();
    if (f.vars.indexOf(t) < 0) throw new Error('المتغير ' + t + ' مش في القانون ' + f.text);
    return f.forms[t];
  }

  // A question: the formula, the variable to find, the values given, and the answer with its unit.
  function question(id, target, values) {
    var f = find(id);
    var t = String(target === undefined || target === null ? '' : target).trim();
    if (f.vars.indexOf(t) < 0) throw new Error('المتغير ' + t + ' مش في القانون ' + f.text);
    var given = {};
    for (var i = 0; i < f.vars.length; i++) {
      var name = f.vars[i];
      if (name === t) continue;
      if (!values || values[name] === undefined) throw new Error('ناقص قيمة ' + name);
      given[name] = real(values[name], name);
    }
    var answer = f.solve[t](given);
    return {
      id: f.id,
      formula: f.text,
      target: t,
      unit: f.units[t],
      given: given,
      answer: tidy(answer)
    };
  }

  // Marking: a small percentage tolerance, because a rounded reading is not a wrong reading.
  function mark(answer, submitted, tolerancePercent) {
    var a = real(answer, 'الإجابة الصحيحة');
    var s = real(submitted, 'إجابتك');
    var tol = tolerancePercent === undefined ? 1 : real(tolerancePercent, 'نسبة السماح');
    if (tol < 0) throw new Error('نسبة السماح مينفعش تكون سالبة');
    if (a === 0) {
      return { correct: Math.abs(s) < 1e-12, difference: tidy(s - a), percentOff: s === 0 ? 0 : Infinity };
    }
    var off = Math.abs((s - a) / a) * 100;
    return { correct: off <= tol, difference: tidy(s - a), percentOff: tidy(off) };
  }

  // A repeatable drill: the same seed gives the same question, which is what makes the tests possible.
  function seeded(seed) {
    var state = (Number(seed) || 1) % 2147483647;
    if (state <= 0) state += 2147483646;
    return function () {
      state = (state * 16807) % 2147483647;
      return (state - 1) / 2147483646;
    };
  }

  // One random question with whole numbers that divide sensibly, so the drill is about the algebra.
  function randomQuestion(seed) {
    var rnd = seeded(seed);
    var f = FORMULAS[Math.floor(rnd() * FORMULAS.length)];
    var target = f.vars[Math.floor(rnd() * f.vars.length)];
    var values = {};
    for (var i = 0; i < f.vars.length; i++) {
      var name = f.vars[i];
      if (name === target) continue;
      values[name] = 1 + Math.floor(rnd() * 20);
    }
    return question(f.id, target, values);
  }

  // A drill of several questions in a row.
  function drill(seed, count) {
    var n = Math.floor(real(count === undefined ? 5 : count, 'عدد الأسئلة'));
    if (n < 1 || n > 50) throw new Error('عدد الأسئلة لازم يكون من 1 لـ 50');
    var out = [];
    for (var i = 0; i < n; i++) out.push(randomQuestion(seed + i));
    return out;
  }

  var api = {
    FORMULAS: FORMULAS,
    find: find,
    rearranged: rearranged,
    question: question,
    mark: mark,
    randomQuestion: randomQuestion,
    drill: drill
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  root.FormulaPractice = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);