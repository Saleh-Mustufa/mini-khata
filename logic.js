// logic.js: the rules only (R1 to R7). No DOM, no localStorage, no phone
// format check and no date validation.

function createKhata(savedData) {
  const customers = [];

  // R7: rebuild state from data returned by getData().
  if (savedData && Array.isArray(savedData.customers)) {
    for (const saved of savedData.customers) {
      customers.push({
        name: saved.name,
        phone: saved.phone,
        limit: saved.limit,
        entries: Array.isArray(saved.entries)
          ? saved.entries.map(function (e) {
              return { type: e.type, amount: e.amount, date: e.date };
            })
          : []
      });
    }
  }

  function findCustomer(phone) {
    return customers.find(function (c) { return c.phone === phone; });
  }

  // R3: balance is derived from entries, never stored, so it cannot go stale.
  function balanceOf(customer) {
    let balance = 0;
    for (const entry of customer.entries) {
      if (entry.type === "udhaar") balance += entry.amount;
      else if (entry.type === "payment") balance -= entry.amount;
    }
    return balance;
  }

  // R1, R2: whole rupees above 0.
  function isWholePositive(number) {
    return typeof number === "number" && Number.isInteger(number) && number > 0;
  }

  // R6: a refusal never changes state and always carries a clear message.
  function refused(error) {
    return { ok: false, error: error };
  }

  // R1, R6: name and phone present, whole-rupee limit above 0, phone unique.
  // Phone here is only "present and unique" — format is checked in ui.js.
  function addCustomer(customer) {
    const data = customer || {};
    if (!data.name || String(data.name).trim() === "") {
      return refused("A name is required.");
    }
    if (!data.phone || String(data.phone).trim() === "") {
      return refused("A phone number is required.");
    }
    if (!isWholePositive(data.limit)) {
      return refused("The udhaar limit must be a whole number of rupees above 0.");
    }
    if (findCustomer(data.phone)) {
      return refused("A customer with this phone number already exists.");
    }
    customers.push({ name: data.name, phone: data.phone, limit: data.limit, entries: [] });
    return { ok: true };
  }

  // R2, R3, R4, R6. The date is stored exactly as given; no date logic here.
  function addUdhaar(phone, amount, date) {
    const customer = findCustomer(phone);
    if (!customer) {
      return refused("No customer found with this phone number.");
    }
    if (!isWholePositive(amount)) {
      return refused("Udhaar must be a whole number of rupees above 0.");
    }
    if (balanceOf(customer) + amount > customer.limit) {
      return refused("This udhaar would take the balance above the limit.");
    }
    customer.entries.push({ type: "udhaar", amount: amount, date: date });
    return { ok: true };
  }

  // R2, R3, R5, R6. The date is stored exactly as given.
  function addPayment(phone, amount, date) {
    const customer = findCustomer(phone);
    if (!customer) {
      return refused("No customer found with this phone number.");
    }
    if (!isWholePositive(amount)) {
      return refused("Payment must be a whole number of rupees above 0.");
    }
    if (amount > balanceOf(customer)) {
      return refused("Payment cannot be more than the balance.");
    }
    customer.entries.push({ type: "payment", amount: amount, date: date });
    return { ok: true };
  }

  // R3: returns a number, and 0 for a phone with no customer.
  function getBalance(phone) {
    const customer = findCustomer(phone);
    return customer ? balanceOf(customer) : 0;
  }

  // R3, R8: read-only history with a running balance derived from the entries.
  function getHistory(phone) {
    const customer = findCustomer(phone);
    if (!customer) return [];
    let balance = 0;
    return customer.entries.map(function (entry) {
      if (entry.type === "udhaar") balance += entry.amount;
      else if (entry.type === "payment") balance -= entry.amount;
      return { type: entry.type, amount: entry.amount, date: entry.date, balance: balance };
    });
  }

  // R7: returns the data to save. A fresh copy is returned each time.
  function getData() {
    return {
      customers: customers.map(function (c) {
        return {
          name: c.name,
          phone: c.phone,
          limit: c.limit,
          entries: c.entries.map(function (e) {
            return { type: e.type, amount: e.amount, date: e.date };
          })
        };
      })
    };
  }

  return { addCustomer, addUdhaar, addPayment, getBalance, getData, getHistory };
}
