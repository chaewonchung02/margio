/* Pure, currency-consistent scenario calculations. Rates are inputs, not legal determinations. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MargioEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const finite = (n) => typeof n === 'number' && Number.isFinite(n);
  const present = (n) => n !== null && n !== undefined && n !== '';
  function validate(x) {
    const errors = [];
    for (const key of ['sale', 'customs', 'cost', 'logistics', 'qty', 'nowRate', 'futureRate', 'passThrough', 'customsLink']) {
      if (!finite(x[key]) || x[key] < 0) errors.push(key);
    }
    if (!(x.qty > 0) || !Number.isInteger(x.qty)) errors.push('qty');
    if (x.passThrough > 1 || x.customsLink > 1) errors.push('ratio');
    if (!['us', 'buyer'].includes(x.payer)) errors.push('payer');
    if (present(x.variableCost) && (!finite(x.variableCost) || x.variableCost < 0 || x.variableCost > x.cost)) errors.push('variableCost');
    return [...new Set(errors)];
  }
  function evaluate(x, options = {}) {
    const errors = validate(x);
    const future = options.future !== false;
    const rate = future ? x.futureRate : x.nowRate;
    const direct = x.payer === 'us';
    // The buyer's request is based on the original customs value. It is applied ONCE to revenue.
    const discount = future && !direct ? x.customs * Math.max(0, x.futureRate - x.nowRate) * x.passThrough : 0;
    const sale = options.sale ?? (x.sale - discount);
    const customs = options.customs ?? (x.customs + x.customsLink * (sale - x.sale));
    const payer = options.payer ?? x.payer;
    const logistics = options.logistics ?? x.logistics;
    const buyerLogistics = options.buyerLogistics ?? 0;
    for (const [k, v] of Object.entries({ sale, customs, logistics, buyerLogistics })) if (!finite(v) || v < 0) errors.push(k);
    if (!['us', 'buyer'].includes(payer)) errors.push('payer');
    const duty = customs * rate * x.qty;
    const sellerDuty = payer === 'us' ? duty : 0;
    const revenue = sale * x.qty;
    const profit = revenue - (x.cost + logistics) * x.qty - sellerDuty;
    const contribution = present(x.variableCost) ? revenue - (x.variableCost + logistics) * x.qty - sellerDuty : null;
    if (errors.length) return { valid: false, errors: [...new Set(errors)], sale: NaN, customs: NaN, revenue: NaN, duty: NaN, sellerDuty: NaN, profit: NaN, contribution: null, buyerCost: NaN };
    return { valid: true, errors: [], sale, customs, revenue, duty, sellerDuty, profit, contribution, buyerCost: revenue + (payer === 'buyer' ? duty : 0) + buyerLogistics * x.qty };
  }
  function thresholds(x) {
    const now = evaluate(x, { future: false });
    const future = evaluate(x);
    const slope = x.qty * (1 - (x.payer === 'us' ? x.futureRate * x.customsLink : 0));
    if (!now.valid || !future.valid || slope <= 0) return { valid: false, breakEven: null, recover: null, contributionFloor: null };
    const solve = (target, metric = 'profit') => {
      const value = future.sale + (target - future[metric]) / slope;
      return value >= 0 && evaluate(x, { sale: value }).valid ? value : null;
    };
    return { valid: true, breakEven: solve(0), recover: solve(now.profit), contributionFloor: future.contribution === null ? null : solve(0, 'contribution') };
  }
  function alternatives(x, proposed, options) {
    const { creditShare, days, annualRate, dutyDiscountShare, transferLogistics } = options;
    if (![creditShare, days, annualRate, dutyDiscountShare, transferLogistics].every(finite) || creditShare < 0 || creditShare > 1 || days < 0 || annualRate < 0 || dutyDiscountShare < 0 || dutyDiscountShare > 1 || transferLogistics < 0 || transferLogistics > 1) throw new RangeError('Invalid alternative assumptions');
    const base = evaluate(x), price = evaluate(x, { sale: proposed });
    const funding = price.revenue * creditShare * annualRate * days / 365;
    const shifted = x.payer === 'us' ? x.logistics * transferLogistics : 0;
    const discount = x.payer === 'us' ? x.customs * x.nowRate * dutyDiscountShare + shifted : 0;
    const transfer = evaluate(x, { sale: proposed - discount, payer: 'buyer', logistics: x.logistics - shifted, buyerLogistics: shifted });
    return [
      { key: 'base', ...base, funding: 0, economic: base.profit },
      { key: 'price', ...price, funding: 0, economic: price.profit },
      { key: 'credit', ...price, funding, economic: price.profit - funding },
      { key: 'transfer', ...transfer, funding: 0, economic: transfer.profit }
    ];
  }
  // Migrate exactly once: changing rates or payer must never silently rewrite a contract price.
  function migrateItem(item, oldRate, payer) {
    if (present(item.salePrice)) return { ...item };
    const explicitRate = present(item.rateNow) ? item.rateNow : oldRate;
    const salePrice = item.price + (item.incl && payer === 'us' ? item.price * explicitRate : 0);
    return { ...item, salePrice, priceSource: 'legacy-assumption', logistics: item.logistics ?? 0, indirectPct: item.indirectPct ?? 0, customsLink: item.customsLink ?? 0 };
  }
  return { validate, evaluate, thresholds, alternatives, migrateItem };
});
