// ui.js: buttons, forms, phone validation and normalization, rendering,
// the shared message area (R6), the read-only khata history (R8),
// and saving/loading with localStorage (R7).
(function () {
  "use strict";

  const STORAGE_KEY = "mini-khata-data";
  const NEAR_LIMIT_RATIO = 0.8; // display hint only, not a rule

  const message = document.getElementById("message");
  const list = document.getElementById("customer-list");
  const phoneChoices = document.getElementById("customer-phones");
  const historySection = document.getElementById("history-section");
  const historyTitle = document.getElementById("history-title");
  const historySubtitle = document.getElementById("history-subtitle");
  const historyList = document.getElementById("history-list");
  const historyClose = document.getElementById("history-close");

  let openPhone = null;

  // R7: restore on load. Bad or missing saved data just gives a fresh khata.
  function loadKhata() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return createKhata(JSON.parse(saved));
    } catch (e) {
      // Ignore unreadable saved data.
    }
    return createKhata();
  }

  const khata = loadKhata();

  function clearMessage() {
    message.textContent = "";
    message.className = "";
  }

  function showMessage(text, isError) {
    message.textContent = text;
    message.className = isError ? "error" : "success";
  }

  // R1 (page only): accept 11 digits starting with 0, or +92 and 10 digits.
  // Spaces and hyphens are ignored; the +92 form becomes the 0 form.
  function normalizePhone(raw) {
    const cleaned = String(raw).replace(/[\s-]/g, "");
    if (/^\+92\d{10}$/.test(cleaned)) return "0" + cleaned.slice(3);
    if (/^0\d{10}$/.test(cleaned)) return cleaned;
    return null;
  }

  function checkedPhone(raw) {
    const phone = normalizePhone(raw);
    if (phone === null) {
      showMessage("Phone must be 11 digits starting with 0, or +92 followed by 10 digits.", true);
    }
    return phone;
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(khata.getData()));
    } catch (e) {
      // If storage is unavailable the app still works for this session.
    }
  }

  function formatRupees(amount) {
    return "Rs " + Number(amount).toLocaleString("en-US");
  }

  function findCustomer(phone) {
    return khata.getData().customers.find(function (c) { return c.phone === phone; });
  }

  // R1: offer existing customers on the udhaar and payment forms.
  function renderPhoneChoices() {
    phoneChoices.textContent = "";
    khata.getData().customers.forEach(function (customer) {
      const option = document.createElement("option");
      option.value = customer.phone;
      option.label = customer.name;
      phoneChoices.appendChild(option);
    });
  }

  // R3: show each customer once with their derived balance and their limit.
  function render() {
    list.textContent = "";
    const customers = khata.getData().customers;
    if (customers.length === 0) {
      const empty = document.createElement("p");
      empty.className = "empty";
      empty.textContent = "No customers yet. Add one above to get started.";
      list.appendChild(empty);
      return;
    }
    customers.forEach(function (customer) {
      const balance = khata.getBalance(customer.phone);
      const row = document.createElement("button");
      row.type = "button";
      row.className = "customer" + (openPhone === customer.phone ? " selected" : "");
      row.setAttribute("aria-label", customer.name + ", owes " + formatRupees(balance) + ". Show khata history.");

      const info = document.createElement("span");
      info.className = "customer-info";

      const name = document.createElement("strong");
      name.textContent = customer.name;
      info.appendChild(name);

      const phone = document.createElement("span");
      phone.className = "phone";
      phone.textContent = customer.phone;
      info.appendChild(phone);

      const limit = document.createElement("span");
      limit.className = "limit";
      limit.textContent = "Limit " + formatRupees(customer.limit);
      info.appendChild(limit);

      if (balance > 0 && balance >= customer.limit * NEAR_LIMIT_RATIO) {
        const hint = document.createElement("span");
        hint.className = "near-limit";
        hint.textContent = "Near limit";
        info.appendChild(hint);
      }

      const balanceEl = document.createElement("span");
      balanceEl.className = "balance " + (balance > 0 ? "positive" : "zero");
      balanceEl.textContent = "Owes " + formatRupees(balance);

      row.appendChild(info);
      row.appendChild(balanceEl);
      row.addEventListener("click", function () { openHistory(customer.phone); });
      list.appendChild(row);
    });
  }

  // R8: read-only history with a running balance from logic.js.
  function renderHistory() {
    if (openPhone === null) return;
    const customer = findCustomer(openPhone);
    if (!customer) {
      closeHistory();
      return;
    }
    historyTitle.textContent = customer.name + "'s khata";
    historySubtitle.textContent = customer.phone + "  ·  Limit " + formatRupees(customer.limit);
    historyList.textContent = "";

    const history = khata.getHistory(openPhone);
    if (history.length === 0) {
      const empty = document.createElement("p");
      empty.className = "empty";
      empty.textContent = "No udhaar or payments recorded yet.";
      historyList.appendChild(empty);
      return;
    }

    history.forEach(function (entry) {
      const row = document.createElement("div");
      row.className = "entry";

      const date = document.createElement("span");
      date.className = "date";
      date.textContent = entry.date || "";

      const type = document.createElement("span");
      type.className = "type " + entry.type;
      type.textContent = entry.type === "udhaar" ? "Udhaar" : "Payment";

      const amount = document.createElement("span");
      amount.className = "amount";
      amount.textContent = (entry.type === "udhaar" ? "+ " : "\u2212 ") + formatRupees(entry.amount);

      const running = document.createElement("span");
      running.className = "running";
      running.textContent = formatRupees(entry.balance);

      row.appendChild(date);
      row.appendChild(type);
      row.appendChild(amount);
      row.appendChild(running);
      historyList.appendChild(row);
    });
  }

  function openHistory(phone) {
    openPhone = phone;
    historySection.hidden = false;
    render();
    renderHistory();
    historySection.scrollIntoView({ block: "nearest" });
  }

  function closeHistory() {
    openPhone = null;
    historySection.hidden = true;
    historyList.textContent = "";
    render();
  }

  // R6: clear the shared area on every action, then show error or success.
  function handle(result, successText) {
    if (!result.ok) {
      showMessage(result.error, true);
      return false;
    }
    save();
    renderPhoneChoices();
    render();
    renderHistory();
    showMessage(successText, false);
    return true;
  }

  document.getElementById("customer-form").addEventListener("submit", function (event) {
    event.preventDefault();
    clearMessage();
    const phone = checkedPhone(document.getElementById("customer-phone").value);
    if (phone === null) return;
    const result = khata.addCustomer({
      name: document.getElementById("customer-name").value,
      phone: phone,
      limit: Number(document.getElementById("customer-limit").value)
    });
    if (handle(result, "Customer added.")) event.target.reset();
  });

  document.getElementById("udhaar-form").addEventListener("submit", function (event) {
    event.preventDefault();
    clearMessage();
    const phone = checkedPhone(document.getElementById("udhaar-phone").value);
    if (phone === null) return;
    const result = khata.addUdhaar(
      phone,
      Number(document.getElementById("udhaar-amount").value),
      document.getElementById("udhaar-date").value
    );
    if (handle(result, "Udhaar added.")) event.target.reset();
  });

  document.getElementById("payment-form").addEventListener("submit", function (event) {
    event.preventDefault();
    clearMessage();
    const phone = checkedPhone(document.getElementById("payment-phone").value);
    if (phone === null) return;
    const result = khata.addPayment(
      phone,
      Number(document.getElementById("payment-amount").value),
      document.getElementById("payment-date").value
    );
    if (handle(result, "Payment added.")) event.target.reset();
  });

  historyClose.addEventListener("click", closeHistory);

  renderPhoneChoices();
  render();
})();
