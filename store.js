// Persists user edits (category reassignment/splits, cap changes, new categories)
// on top of the read-only mock data in data.js, so interactions carry across
// pages and reloads without a backend.
const Store = (() => {
  const KEY = "steady.overrides.v1";

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return { transactions: {}, categoryEdits: {}, newCategories: [] };
      const parsed = JSON.parse(raw);
      return {
        transactions: parsed.transactions || {},
        categoryEdits: parsed.categoryEdits || {},
        newCategories: parsed.newCategories || [],
      };
    } catch {
      return { transactions: {}, categoryEdits: {}, newCategories: [] };
    }
  }

  function save(overrides) {
    localStorage.setItem(KEY, JSON.stringify(overrides));
  }

  function getCategories() {
    const overrides = load();
    const base = DATA.CATEGORIES.map((cat) => {
      const edit = overrides.categoryEdits[cat.id];
      return edit ? { ...cat, ...edit } : { ...cat };
    });
    return base.concat(overrides.newCategories);
  }

  function addCategory(name, cap) {
    const overrides = load();
    const id = "custom-" + Date.now().toString(36);
    overrides.newCategories.push({ id, name, cap });
    save(overrides);
    return id;
  }

  function updateCategory(id, changes) {
    const overrides = load();
    const isCustom = overrides.newCategories.some((c) => c.id === id);
    if (isCustom) {
      overrides.newCategories = overrides.newCategories.map((c) =>
        c.id === id ? { ...c, ...changes } : c
      );
    } else {
      overrides.categoryEdits[id] = { ...(overrides.categoryEdits[id] || {}), ...changes };
    }
    save(overrides);
  }

  // Returns the transaction merged with any reassignment/split override.
  function getEffectiveTransaction(tx) {
    const overrides = load();
    const override = overrides.transactions[tx.id];
    if (!override) return { ...tx, splits: null };
    if (override.splits) return { ...tx, category: null, splits: override.splits };
    return { ...tx, category: override.categoryId, splits: null };
  }

  function reassignTransaction(id, categoryId) {
    const overrides = load();
    overrides.transactions[id] = { categoryId };
    save(overrides);
  }

  function splitTransaction(id, splits) {
    const overrides = load();
    overrides.transactions[id] = { splits };
    save(overrides);
  }

  function clearOverride(id) {
    const overrides = load();
    delete overrides.transactions[id];
    save(overrides);
  }

  // Allocation = [{categoryId, amount}], always summing to the transaction's amount.
  function getAllocations(tx) {
    const effective = getEffectiveTransaction(tx);
    if (effective.splits) return effective.splits.map((s) => ({ categoryId: s.categoryId, amount: s.amount }));
    return [{ categoryId: effective.category, amount: tx.amount }];
  }

  function computeSpendByCategory(transactions) {
    const totals = {};
    transactions.forEach((tx) => {
      getAllocations(tx).forEach(({ categoryId, amount }) => {
        totals[categoryId] = (totals[categoryId] || 0) + amount;
      });
    });
    return totals;
  }

  return {
    getCategories,
    addCategory,
    updateCategory,
    getEffectiveTransaction,
    reassignTransaction,
    splitTransaction,
    clearOverride,
    getAllocations,
    computeSpendByCategory,
  };
})();
