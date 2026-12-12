(async () => {
  const { grouped = true } = await chrome.storage.local.get("grouped");
  const toggle = document.createElement("label");
  toggle.className = "ghpr-toggle";
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = grouped;
  toggle.append(checkbox, "Group by repository");

  const controls = document.createElement("div");
  controls.className = "ghpr-controls";
  const toggleAll = document.createElement("button");
  toggleAll.type = "button";
  controls.append(toggle, toggleAll);

  // Keep collapsed groups across page changes until the tab reloads.
  const collapsed = new Set();
  const sections = new Map();

  function setCollapsed(repo, hide) {
    const { button, members } = sections.get(repo);
    if (hide) collapsed.add(repo);
    else collapsed.delete(repo);
    button.setAttribute("aria-expanded", String(!hide));
    for (const row of members) row.toggleAttribute("data-ghpr-collapsed", hide);
  }

  function allCollapsed() {
    return [...sections.keys()].every(repo => collapsed.has(repo));
  }

  function updateToggleAll() {
    toggleAll.hidden = sections.size < 2;
    toggleAll.textContent = allCollapsed() ? "Expand all" : "Collapse all";
  }

  toggleAll.addEventListener("click", () => {
    const hide = !allCollapsed();
    for (const repo of sections.keys()) setCollapsed(repo, hide);
    updateToggleAll();
  });

  // Leave GitHub's React-owned rows in place, including links and event handlers.
  function clearGroups(list) {
    sections.clear();
    list.classList.remove("ghpr-list");
    for (const heading of list.querySelectorAll(":scope > .ghpr-heading")) heading.remove();
    for (const row of list.querySelectorAll(":scope > [data-ghpr-row]")) {
      row.removeAttribute("data-ghpr-row");
      row.removeAttribute("data-ghpr-collapsed");
      row.style.removeProperty("--ghpr-order");
    }
  }

  function groupRows(list, rows, paginated) {
    const groups = new Map();
    for (const [row, repo] of rows) {
      if (!groups.has(repo)) groups.set(repo, []);
      groups.get(repo).push(row);
    }

    list.classList.add("ghpr-list");
    let order = 0;
    for (const [repo, members] of groups) {
      const header = document.createElement("li");
      header.setAttribute("role", "presentation");
      header.className = "ghpr-heading";
      header.style.order = order++;
      const heading = document.createElement("h3");
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = repo;
      const count = document.createElement("span");
      count.textContent = members.length + (paginated ? " on this page" : "");
      button.append(count);
      heading.append(button);
      header.append(heading);
      list.append(header);
      for (const row of members) {
        row.dataset.ghprRow = "";
        row.style.setProperty("--ghpr-order", order++);
      }

      sections.set(repo, { button, members });
      setCollapsed(repo, collapsed.has(repo));
      button.addEventListener("click", () => {
        setCollapsed(repo, !collapsed.has(repo));
        updateToggleAll();
      });
    }
  }

  function dashboard() {
    if (!/^\/pulls(?:\/[^/]+)?\/?$/.test(location.pathname) ||
        location.pathname.startsWith("/pulls/inbox")) return;
    const density = document.querySelector('[aria-label="Pull requests display density"]') ||
      document.querySelector('[aria-label="Compact display density"]')?.closest('ul, [role="list"]');
    const list = document.querySelector('ul[aria-label="Pull requests"], [role="list"][aria-label="Pull requests"]') ||
      document.querySelector('h3 a[href*="/pull/"]')?.closest('ul, [role="list"]');
    if (!density || !list) return;
    const rows = new Map();
    for (const row of list.children) {
      if (row.classList.contains("ghpr-heading")) continue;
      const link = row.querySelector('a[href*="/pull/"]');
      const repo = link?.pathname.match(/^\/([^/]+\/[^/]+)\/pull\/\d+\/?$/)?.[1];
      // A partial or unfamiliar list should stay in GitHub's original order.
      if (!repo) return;
      rows.set(row, repo);
    }
    if (!rows.size) return;
    const paginated = !!document.querySelector('[aria-label="Pagination"], a[aria-label="Next Page"], a[aria-label="Previous Page"]');
    return { list, density, rows, paginated };
  }

  let previous;
  function render() {
    const page = dashboard();
    if (page && previous && page.list === previous.list &&
        page.list.querySelectorAll(":scope > .ghpr-heading").length === sections.size &&
        page.density === controls.nextElementSibling && page.paginated === previous.paginated &&
        checkbox.checked === previous.enabled && page.rows.size === previous.rows.size &&
        [...page.rows].every(([row, repo], i) => previous.order[i] === row && previous.rows.get(row) === repo)) return;

    observer.disconnect();
    if (previous) clearGroups(previous.list);
    if (page) {
      page.density.before(controls);
      if (checkbox.checked) groupRows(page.list, page.rows, page.paginated);
      updateToggleAll();
      previous = { ...page, enabled: checkbox.checked, order: [...page.rows.keys()] };
    } else {
      controls.remove();
      previous = undefined;
    }
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["href"] });
  }

  // GitHub replaces results in place when switching views, sorting and paging.
  let frame;
  const observer = new MutationObserver(() => {
    if (!frame) frame = requestAnimationFrame(() => {
      frame = null;
      render();
    });
  });
  checkbox.addEventListener("change", () => {
    chrome.storage.local.set({ grouped: checkbox.checked });
    render();
  });
  render();
})();
