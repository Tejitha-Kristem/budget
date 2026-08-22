(function () {
  const list = document.getElementById("category-list");
  const addSection = document.getElementById("add-category");

  // Fixed 8-hue categorical order (see dataviz skill palette.md). Assigned by a
  // category's stable definition-order index, never by current sort/filter
  // state, so toggling a slice off never repaints the survivors.
  const CATEGORY_PALETTE = ["#2a78d6", "#eb6834", "#1baf7a", "#eda100", "#e87ba4", "#008300", "#4a3aa7", "#e34948"];
  const NAMED_SLOTS = 7; // 8th slot reserved for "Other" once folding is needed
  const hiddenCategoryIds = new Set();

  function render() {
    const categories = Store.getCategories();
    const transactions = DATA.TRANSACTIONS;
    const spendByCategory = Store.computeSpendByCategory(transactions);

    list.innerHTML = categories
      .map((cat) => {
        const spent = spendByCategory[cat.id] || 0;
        return `
          <div class="card" data-cat="${cat.id}">
            <div class="category-row-head">
              <span class="view-name" style="font-weight:600;font-size:1.05rem">${cat.name}</span>
              <button class="link edit-toggle" data-cat="${cat.id}">Edit</button>
            </div>
            <div class="view-bar">${App.renderBar(spent, cat.cap)}</div>
            <div class="edit-form" data-cat="${cat.id}" style="display:none"></div>
          </div>
        `;
      })
      .join("");

    list.querySelectorAll(".edit-toggle").forEach((btn) => {
      btn.addEventListener("click", () => openEdit(btn.dataset.cat));
    });

    renderChart(categories, spendByCategory);
  }

  function openEdit(catId) {
    const cat = Store.getCategories().find((c) => c.id === catId);
    const card = list.querySelector(`.card[data-cat="${catId}"]`);
    card.querySelector(".edit-form").style.display = "block";
    card.querySelector(".edit-form").innerHTML = `
      <div class="divider"></div>
      <div class="field-row">
        <div class="field">
          <label>Name</label>
          <input type="text" class="edit-name" value="${cat.name}" />
        </div>
        <div class="field">
          <label>Monthly cap</label>
          <input type="number" step="1" min="0" class="edit-cap" value="${cat.cap}" />
        </div>
      </div>
      <div class="button-row">
        <button type="button" class="primary save-edit">Save</button>
        <button type="button" class="cancel-edit">Cancel</button>
      </div>
    `;
    card.querySelector(".save-edit").addEventListener("click", () => {
      const name = card.querySelector(".edit-name").value.trim();
      const cap = Number(card.querySelector(".edit-cap").value);
      if (!name || !(cap >= 0)) return;
      Store.updateCategory(catId, { name, cap });
      render();
    });
    card.querySelector(".cancel-edit").addEventListener("click", render);
  }

  document.getElementById("add-toggle").addEventListener("click", () => {
    addSection.innerHTML = `
      <div class="field-row">
        <div class="field">
          <label>Name</label>
          <input type="text" id="new-name" placeholder="e.g. Travel" />
        </div>
        <div class="field">
          <label>Monthly cap</label>
          <input type="number" id="new-cap" step="1" min="0" placeholder="0" />
        </div>
      </div>
      <div class="button-row">
        <button type="button" class="primary" id="save-new">Add category</button>
        <button type="button" id="cancel-new">Cancel</button>
      </div>
    `;
    document.getElementById("save-new").addEventListener("click", () => {
      const name = document.getElementById("new-name").value.trim();
      const cap = Number(document.getElementById("new-cap").value);
      if (!name || !(cap >= 0)) return;
      Store.addCategory(name, cap);
      addSection.innerHTML = "";
      render();
    });
    document.getElementById("cancel-new").addEventListener("click", () => {
      addSection.innerHTML = "";
    });
  });

  document.getElementById("pie-reset").addEventListener("click", () => {
    hiddenCategoryIds.clear();
    render();
  });

  // Builds pie slices from stable category order. Categories beyond the 8
  // palette slots fold into a single "Other" slice (slot 8) rather than
  // generating a 9th hue.
  function buildChartDataset(categories, spendByCategory) {
    if (categories.length <= 8) {
      return categories.map((cat, i) => ({
        id: cat.id,
        name: cat.name,
        value: spendByCategory[cat.id] || 0,
        color: CATEGORY_PALETTE[i],
      }));
    }
    const head = categories.slice(0, NAMED_SLOTS).map((cat, i) => ({
      id: cat.id,
      name: cat.name,
      value: spendByCategory[cat.id] || 0,
      color: CATEGORY_PALETTE[i],
    }));
    const tail = categories.slice(NAMED_SLOTS);
    const otherValue = tail.reduce((a, c) => a + (spendByCategory[c.id] || 0), 0);
    head.push({ id: "__other__", name: "Other", value: otherValue, color: CATEGORY_PALETTE[NAMED_SLOTS] });
    return head;
  }

  function renderChart(categories, spendByCategory) {
    const dataset = buildChartDataset(categories, spendByCategory);
    const visible = dataset.filter((d) => !hiddenCategoryIds.has(d.id));
    const visibleWithSpend = visible.filter((d) => d.value > 0);
    const total = visible.reduce((a, d) => a + d.value, 0);

    renderSvg(visibleWithSpend, total);
    renderLegend(dataset, total);

    const caption = document.getElementById("pie-caption");
    caption.textContent =
      total > 0
        ? `Showing ${visible.length} of ${dataset.length} categories · ${App.formatCurrency(total)} total`
        : "No spend in the categories shown.";
  }

  function renderSvg(items, total) {
    const wrap = document.getElementById("pie-svg-wrap");
    const size = 220,
      r = 100,
      cx = 110,
      cy = 110;
    let inner;

    if (total <= 0) {
      inner = `<circle cx="${cx}" cy="${cy}" r="${r}" fill="var(--border)"></circle>`;
    } else if (items.length === 1) {
      inner = `<circle class="pie-wedge" data-id="${items[0].id}" cx="${cx}" cy="${cy}" r="${r}" fill="${items[0].color}" tabindex="0"></circle>`;
    } else {
      let angle = -Math.PI / 2;
      inner = items
        .map((d) => {
          const fraction = d.value / total;
          const start = angle;
          angle += fraction * Math.PI * 2;
          const end = angle;
          const large = end - start > Math.PI ? 1 : 0;
          const x1 = (cx + r * Math.cos(start)).toFixed(2);
          const y1 = (cy + r * Math.sin(start)).toFixed(2);
          const x2 = (cx + r * Math.cos(end)).toFixed(2);
          const y2 = (cy + r * Math.sin(end)).toFixed(2);
          const path = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`;
          return `<path class="pie-wedge" data-id="${d.id}" d="${path}" fill="${d.color}" tabindex="0"></path>`;
        })
        .join("");
    }

    wrap.innerHTML = `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" stroke="var(--surface)" stroke-width="2" stroke-linejoin="round">${inner}</svg>`;

    wrap.querySelectorAll(".pie-wedge").forEach((el) => {
      const item = items.find((d) => d.id === el.dataset.id);
      if (!item) return;
      el.setAttribute("role", "img");
      el.setAttribute("aria-label", `${item.name}: ${App.formatCurrency(item.value)}`);
      el.addEventListener("mouseenter", () => fillTooltip(item, total));
      el.addEventListener("mousemove", (e) => positionTooltipAtPointer(e));
      el.addEventListener("mouseleave", hideTooltip);
      el.addEventListener("focus", () => {
        fillTooltip(item, total);
        positionTooltipAtElement(el);
      });
      el.addEventListener("blur", hideTooltip);
    });
  }

  function renderLegend(dataset, total) {
    const legend = document.getElementById("pie-legend");
    legend.innerHTML = "";
    dataset.forEach((d) => {
      const hidden = hiddenCategoryIds.has(d.id);
      const pct = !hidden && total > 0 ? Math.round((d.value / total) * 100) : null;

      const row = document.createElement("button");
      row.type = "button";
      row.className = "legend-item" + (hidden ? " hidden-cat" : "");
      row.setAttribute("aria-pressed", String(!hidden));

      const swatch = document.createElement("span");
      swatch.className = "legend-swatch";
      swatch.style.background = d.color;

      const name = document.createElement("span");
      name.className = "legend-name";
      name.textContent = d.name;

      const value = document.createElement("span");
      value.className = "legend-value";
      value.textContent = App.formatCurrency(d.value);

      const pctEl = document.createElement("span");
      pctEl.className = "legend-pct";
      pctEl.textContent = pct === null ? "—" : `${pct}%`;

      row.append(swatch, name, value, pctEl);
      row.addEventListener("click", () => {
        if (hiddenCategoryIds.has(d.id)) hiddenCategoryIds.delete(d.id);
        else hiddenCategoryIds.add(d.id);
        const categories = Store.getCategories();
        renderChart(categories, Store.computeSpendByCategory(DATA.TRANSACTIONS));
      });
      legend.appendChild(row);
    });
  }

  function fillTooltip(item, total) {
    const tip = document.getElementById("pie-tooltip");
    const pct = total > 0 ? Math.round((item.value / total) * 100) : 0;
    tip.innerHTML = '<span class="tt-value"></span><span class="tt-label"></span>';
    tip.querySelector(".tt-value").textContent = App.formatCurrency(item.value);
    tip.querySelector(".tt-label").textContent = `${item.name} · ${pct}%`;
    tip.classList.add("visible");
  }

  function positionTooltipAtPointer(e) {
    const tip = document.getElementById("pie-tooltip");
    tip.style.left = e.clientX + "px";
    tip.style.top = e.clientY - 12 + "px";
  }

  function positionTooltipAtElement(el) {
    const rect = el.getBoundingClientRect();
    const tip = document.getElementById("pie-tooltip");
    tip.style.left = rect.left + rect.width / 2 + "px";
    tip.style.top = rect.top - 10 + "px";
  }

  function hideTooltip() {
    document.getElementById("pie-tooltip").classList.remove("visible");
  }

  render();
})();
