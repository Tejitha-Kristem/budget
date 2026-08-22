(function () {
  const categories = Store.getCategories();
  const transactions = DATA.TRANSACTIONS;
  const spendByCategory = Store.computeSpendByCategory(transactions);
  const totalThisMonth = Object.values(spendByCategory).reduce((a, b) => a + b, 0);
  const totalLastMonth = DATA.SPEND_LAST_MONTH;

  const summary = App.computeSummary(categories, spendByCategory, totalThisMonth, totalLastMonth);
  const banner = document.getElementById("summary-banner");
  banner.className = `summary-banner ${summary.state}`;
  banner.innerHTML = `<span class="dot"></span><span>${summary.text}</span>`;

  const delta = totalThisMonth - totalLastMonth;
  const deltaText =
    Math.abs(delta) < 1
      ? `About the same as ${DATA.LAST_MONTH_LABEL}`
      : `${App.formatCurrency(Math.abs(delta))} ${delta > 0 ? "more" : "less"} than ${DATA.LAST_MONTH_LABEL}`;

  document.getElementById("stats").innerHTML = `
    <div class="stat">
      <div class="value money">${App.formatCurrency(DATA.INCOME_THIS_MONTH)}</div>
      <div class="label">Income this month</div>
    </div>
    <div class="stat">
      <div class="value money">${App.formatCurrency(totalThisMonth)}</div>
      <div class="label">Spent this month</div>
      <div class="delta">${deltaText}</div>
    </div>
  `;

  const sortedCategories = [...categories].sort((a, b) => {
    const ratioA = a.cap > 0 ? (spendByCategory[a.id] || 0) / a.cap : 0;
    const ratioB = b.cap > 0 ? (spendByCategory[b.id] || 0) / b.cap : 0;
    return ratioB - ratioA;
  });

  document.getElementById("category-list").innerHTML = sortedCategories
    .map((cat) => {
      const spent = spendByCategory[cat.id] || 0;
      return `
        <div class="category-row">
          <div class="category-row-head">
            <a href="categories.html">${cat.name}</a>
          </div>
          ${App.renderBar(spent, cat.cap)}
        </div>
      `;
    })
    .join("");

  const recent = [...transactions].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 6);
  document.getElementById("recent-list").innerHTML = recent
    .map((tx) => {
      const effective = Store.getEffectiveTransaction(tx);
      const categoryLabel = effective.splits
        ? `Split · ${effective.splits.length} categories`
        : categories.find((c) => c.id === effective.category)?.name || "Uncategorized";
      return `
        <a class="tx-row" href="transaction.html?id=${tx.id}">
          <div class="tx-main">
            <span class="tx-merchant">${tx.merchant}</span>
            <span class="tx-meta">${App.formatDate(tx.date)} · ${categoryLabel}</span>
          </div>
          <span class="tx-amount money">${App.formatCurrency(tx.amount)}</span>
        </a>
      `;
    })
    .join("");
})();
