// ui.js: buttons, forms, phone validation and normalization, rendering,
// the shared message area (R6) and saving/loading with localStorage (R7).
(function () {
  "use strict";

  const STORAGE_KEY = "mini-khata-data";

  const message = document.getElementById("message");
  const list = document.getElementById("customer-list");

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

  // R3: show each customer once with their derived balance.
  function render() {
    list.textContent = "";
    const data = khata.getData();
    if (data.customers.length === 0) {
      const empty = document.createElement("p");
      empty.textContent = "No customers yet.";
      list.appendChild(empty);
      return;
    }
    data.customers.forEach(function (customer) {
      const row = document.createElement("div");
      row.className = "customer";

      const name = document.createElement("strong");
      name.textContent = customer.name;

      const phone = document.createElement("span");
      phone.textContent = " (" + customer.phone + ")";

      const balance = document.createElement("span");
      balance.className = "balance";
      balance.textContent = "Owes: Rs " + khata.getBalance(customer.phone);

      row.appendChild(name);
      row.appendChild(phone);
      row.appendChild(balance);
      list.appendChild(row);
    });
  }

  // R6: clear the shared area on every action, then show error or success.
  function handle(result, successText) {
    if (!result.ok) {
      showMessage(result.error, true);
      return false;
    }
    save();
    render();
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

  render();
})();
