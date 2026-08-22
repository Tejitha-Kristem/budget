(function () {
  const params = new URLSearchParams(location.search);
  const id = params.get("id") || "t06";
  const tx = DATA.TRANSACTIONS.find((t) => t.id === id);
  const app = document.getElementById("app");

  if (!tx) {
    app.innerHTML = `<p>That transaction couldn't be found.</p><a class="back-link" href="index.html">&larr; Back to Overview</a>`;
    return;
  }

  function categories() {
    return Store.getCategories();
  }

  function render() {
    const cats = categories();
    const effective = Store.getEffectiveTransaction(tx);

    document.getElementById("merchant").textContent = tx.merchant;
    document.getElementById("date").textContent = App.formatDate(tx.date);
    document.getElementById("amount").textContent = App.formatCurrency(tx.amount);

    const categorySection = document.getElementById("category-section");

    if (effective.splits) {
      categorySection.innerHTML = `
        <div class="section-title">Split across</div>
        <div class="chip-list">
          ${effective.splits
            .map((s) => {
              const cat = cats.find((c) => c.id === s.categoryId);
              return `<span class="chip">${cat ? cat.name : "Unknown"} · ${App.formatCurrency(s.amount)}</span>`;
            })
            .join("")}
        </div>
        <div class="button-row">
          <button class="link" id="undo-split">Undo split</button>
        </div>
      `;
      document.getElementById("undo-split").addEventListener("click", () => {
        Store.clearOverride(tx.id);
        render();
      });
    } else {
      categorySection.innerHTML = `
        <div class="section-title">Category</div>
        <select id="category-select">
          ${cats
            .map((c) => `<option value="${c.id}" ${c.id === effective.category ? "selected" : ""}>${c.name}</option>`)
            .join("")}
        </select>
        <div class="button-row">
          <button class="link" id="split-toggle">Split this transaction</button>
        </div>
        <div id="split-form"></div>
      `;
      document.getElementById("category-select").addEventListener("change", (e) => {
        Store.reassignTransaction(tx.id, e.target.value);
        render();
      });
      document.getElementById("split-toggle").addEventListener("click", () => {
        renderSplitForm(effective.category);
      });
    }

    renderMerchantHistory();
  }

  function renderSplitForm(currentCategoryId) {
    const cats = categories();
    const container = document.getElementById("split-form");
    const otherCategory = cats.find((c) => c.id !== currentCategoryId) || cats[0];
    const rows = [
      { categoryId: currentCategoryId, amount: tx.amount },
      { categoryId: otherCategory.id, amount: 0 },
    ];

    function remaining() {
      const sum = rows.reduce((a, r) => a + Number(r.amount || 0), 0);
      return Math.round((tx.amount - sum) * 100) / 100;
    }

    function rowHtml(r, i) {
      return `
        <div class="split-row">
          <div class="field">
            <label>Category</label>
            <select class="split-cat" data-index="${i}">
              ${cats.map((c) => `<option value="${c.id}" ${c.id === r.categoryId ? "selected" : ""}>${c.name}</option>`).join("")}
            </select>
          </div>
          <div class="field amount">
            <label>Amount</label>
            <input type="number" step="0.01" min="0" class="split-amount" data-index="${i}" value="${r.amount}" />
          </div>
        </div>
      `;
    }

    function updateRemaining() {
      const rem = remaining();
      const balanced = Math.abs(rem) < 0.005;
      const note = document.getElementById("remaining-note");
      note.className = `remaining ${balanced ? "balanced" : "off"}`;
      note.textContent = balanced
        ? "Splits add up to the full amount."
        : `${App.formatCurrency(Math.abs(rem))} ${rem > 0 ? "left to assign" : "over the transaction amount"}`;
      document.getElementById("save-split").disabled = !balanced;
    }

    function bindRows() {
      container.querySelectorAll(".split-cat").forEach((sel) => {
        sel.addEventListener("change", (e) => {
          rows[Number(e.target.dataset.index)].categoryId = e.target.value;
        });
      });
      container.querySelectorAll(".split-amount").forEach((inp) => {
        inp.addEventListener("input", (e) => {
          rows[Number(e.target.dataset.index)].amount = Number(e.target.value);
          updateRemaining();
        });
      });
    }

    function renderShell() {
      container.innerHTML = `
        <div class="divider"></div>
        <div class="section-title">Split ${App.formatCurrency(tx.amount)} across</div>
        <div id="split-rows">${rows.map(rowHtml).join("")}</div>
        <div class="button-row">
          <button type="button" id="add-row" class="link">+ Add another category</button>
        </div>
        <div id="remaining-note" class="remaining"></div>
        <div class="button-row">
          <button type="button" id="save-split" class="primary">Save split</button>
          <button type="button" id="cancel-split">Cancel</button>
        </div>
      `;
      bindRows();
      updateRemaining();
      document.getElementById("add-row").addEventListener("click", () => {
        rows.push({ categoryId: cats[0].id, amount: 0 });
        renderShell();
      });
      document.getElementById("save-split").addEventListener("click", () => {
        const splits = rows
          .filter((r) => Number(r.amount) > 0)
          .map((r) => ({ categoryId: r.categoryId, amount: Math.round(Number(r.amount) * 100) / 100 }));
        Store.splitTransaction(tx.id, splits);
        render();
      });
      document.getElementById("cancel-split").addEventListener("click", () => {
        container.innerHTML = "";
      });
    }

    renderShell();
  }

  function renderMerchantHistory() {
    const others = DATA.TRANSACTIONS.filter((t) => t.merchant === tx.merchant && t.id !== tx.id).sort((a, b) =>
      a.date < b.date ? 1 : -1
    );
    const list = document.getElementById("merchant-history");
    if (others.length === 0) {
      list.innerHTML = `<p class="muted">No other recent transactions from ${tx.merchant}.</p>`;
      return;
    }
    list.innerHTML = others
      .map(
        (t) => `
          <a class="tx-row" href="transaction.html?id=${t.id}">
            <div class="tx-main">
              <span class="tx-merchant">${t.merchant}</span>
              <span class="tx-meta">${App.formatDate(t.date)}</span>
            </div>
            <span class="tx-amount money">${App.formatCurrency(t.amount)}</span>
          </a>
        `
      )
      .join("");
  }

  render();
})();
