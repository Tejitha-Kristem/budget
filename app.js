const App = (() => {
  const currencyFmt = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 });

  function formatCurrency(n) {
    return currencyFmt.format(n);
  }

  function formatDate(iso) {
    const d = new Date(iso + "T00:00:00");
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  }

  // Under 70% of cap reads as healthy, 70-99% as worth watching, 100%+ as at/over —
  // amber, never red, since the point is a fact, not an alarm.
  function barStatus(spent, cap) {
    if (cap <= 0) return "good";
    const ratio = spent / cap;
    if (ratio >= 1) return "over";
    if (ratio >= 0.7) return "watch";
    return "good";
  }

  function renderBar(spent, cap) {
    const ratio = cap > 0 ? spent / cap : 0;
    const status = barStatus(spent, cap);
    const width = Math.min(ratio, 1) * 100;
    const overText = ratio > 1 ? `<span class="bar-over-note">${formatCurrency(spent - cap)} over</span>` : "";
    return `
      <div class="bar-row">
        <div class="bar-track">
          <div class="bar-fill ${status}" style="width:${width}%"></div>
        </div>
        <div class="bar-label">
          <span>${formatCurrency(spent)} of ${formatCurrency(cap)}</span>
          ${overText}
        </div>
      </div>
    `;
  }

  // One rule drives both the summary sentence and its color, so wording and
  // state token can never disagree with each other.
  function computeSummary(categories, spendByCategory, totalThisMonth, totalLastMonth) {
    const { day, daysInMonth } = DATA.TODAY;
    let worst = null;

    categories.forEach((cat) => {
      const spent = spendByCategory[cat.id] || 0;
      const ratioToCap = cat.cap > 0 ? spent / cat.cap : 0;
      if (ratioToCap >= 0.9 && (!worst || ratioToCap > worst.ratioToCap)) {
        worst = { category: cat, spent, ratioToCap };
      }
    });

    if (worst) {
      const daysLeft = daysInMonth - day;
      return {
        state: "watch",
        text: `Worth a look: ${worst.category.name} is at ${formatCurrency(worst.spent)} of its ${formatCurrency(
          worst.category.cap
        )} cap — ${daysLeft} day${daysLeft === 1 ? "" : "s"} left in the month.`,
      };
    }

    const delta = totalThisMonth - totalLastMonth;
    if (delta < -1) {
      return {
        state: "good",
        text: `You're on track this month — spending is ${formatCurrency(
          Math.abs(delta)
        )} lower than last month and every category has room to spare.`,
      };
    }
    return {
      state: "good",
      text: "You're on track this month — spending is steady and every category has room to spare.",
    };
  }

  function setActiveNav(page) {
    document.querySelectorAll("[data-nav]").forEach((el) => {
      el.classList.toggle("active", el.dataset.nav === page);
    });
  }

  return { formatCurrency, formatDate, barStatus, renderBar, computeSummary, setActiveNav };
})();
