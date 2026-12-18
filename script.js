
// SuruVault - Income and Expense Tracker

const STORAGE_KEY = "suruVaultTransactions";
const OLD_STORAGE_KEY = "pennyPlanTransactions";

// Load saved transactions from localStorage
function loadTransactions() {
  try {
    let savedData = localStorage.getItem(STORAGE_KEY);

    // Keep existing PennyPlan data if the old version was used
    if (savedData === null) {
      savedData = localStorage.getItem(OLD_STORAGE_KEY);

      if (savedData !== null) {
        localStorage.setItem(STORAGE_KEY, savedData);
      }
    }

    const parsedData = JSON.parse(savedData || "[]");
    return Array.isArray(parsedData) ? parsedData : [];

  } catch (error) {
    console.error("Unable to load transactions:", error);
    return [];
  }
}

let transactions = loadTransactions();

// HTML elements
const form = document.getElementById("transactionForm");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");
const formMessage = document.getElementById("formMessage");
const transactionList = document.getElementById("transactionList");
const filterType = document.getElementById("filterType");
const themeToggle = document.getElementById("themeToggle");

// Currency format
const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2
});

// Get today's date in local time
function getTodayDate() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// Save transactions
function saveTransactions() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
    return true;
  } catch (error) {
    console.error("Unable to save transactions:", error);
    showMessage("Unable to save data. Check your browser storage.");
    return false;
  }
}

// Calculate income and expenses
function getTotals() {
  return transactions.reduce((totals, item) => {
    if (item.type === "income") {
      totals.income += item.amount;
    } else if (item.type === "expense") {
      totals.expense += item.amount;
    }

    return totals;
  }, {
    income: 0,
    expense: 0
  });
}

// Update dashboard summary
function updateSummary() {
  const { income, expense } = getTotals();
  const balance = income - expense;

  document.getElementById("totalIncome").textContent =
    currency.format(income);

  document.getElementById("totalExpenses").textContent =
    currency.format(expense);

  document.getElementById("balance").textContent =
    currency.format(balance);

  document.getElementById("transactionCount").textContent =
    `${transactions.length} ${
      transactions.length === 1 ? "entry" : "entries"
    }`;

  // Calculate savings rate
  const savingsRate = income > 0
    ? Math.round((balance / income) * 100)
    : null;

  document.getElementById("savingsRate").textContent =
    savingsRate === null ? "—" : `${savingsRate}%`;

  // Display financial insight
  const insightTitle = document.getElementById("insightTitle");
  const insightText = document.getElementById("insightText");

  if (transactions.length === 0) {
    insightTitle.textContent = "Your money snapshot";
    insightText.textContent =
      "Your financial summary will appear here when you add transactions.";

  } else if (balance > 0) {
    insightTitle.textContent =
      "You're keeping a positive balance!";

    insightText.textContent =
      `You have ${currency.format(balance)} remaining after recorded expenses.`;

  } else if (balance < 0) {
    insightTitle.textContent =
      "Your expenses are higher than your income";

    insightText.textContent =
      "Review your spending categories and keep tracking your money.";

  } else {
    insightTitle.textContent =
      "Your income and expenses are balanced";

    insightText.textContent =
      "Your recorded income and spending are currently equal.";
  }

  renderCategoryBreakdown();
}

// Display spending category breakdown
function renderCategoryBreakdown() {
  const container = document.getElementById("categoryBreakdown");

  const categoryTotals = transactions
    .filter(item => item.type === "expense")
    .reduce((totals, item) => {
      totals[item.category] =
        (totals[item.category] || 0) + item.amount;

      return totals;
    }, {});

  const categories = Object.entries(categoryTotals)
    .sort((a, b) => b[1] - a[1]);

  if (categories.length === 0) {
    container.innerHTML = `
      <p class="chart-empty">
        Your category breakdown will appear here after you add expenses.
      </p>
    `;
    return;
  }

  const highest = categories[0][1];

  container.innerHTML = categories.slice(0, 5).map(([name, amount]) => {
    const percentage = (amount / highest) * 100;

    return `
      <div class="category-row">
        <span class="category-name">${escapeHTML(name)}</span>

        <div
          class="bar-track"
          role="img"
          aria-label="${escapeHTML(name)}: ${Math.round(percentage)} percent of highest category"
        >
          <div
            class="bar-fill"
            style="width: ${percentage}%"
          ></div>
        </div>

        <span class="category-total">
          ${currency.format(amount)}
        </span>
      </div>
    `;
  }).join("");
}

// Format date
function formatDate(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);

  return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

// Prevent HTML injection
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

// Display form messages
function showMessage(message) {
  formMessage.textContent = message;
}

// Display transactions
function renderTransactions() {
  const selectedType = filterType.value;

  const visibleTransactions = transactions
    .filter(item =>
      selectedType === "all" || item.type === selectedType
    )
    .sort((a, b) =>
      b.date.localeCompare(a.date) || b.id - a.id
    );

  if (visibleTransactions.length === 0) {
    const isEmpty = transactions.length === 0;

    transactionList.innerHTML = `
      <div class="empty-state">
        <span class="empty-icon">↗</span>

        <h3>
          ${isEmpty ? "Nothing here yet" : "No matching transactions"}
        </h3>

        <p>
          ${
            isEmpty
              ? "Your transactions will show up here. Add your first one!"
              : "Try selecting a different filter."
          }
        </p>
      </div>
    `;

    return;
  }

  transactionList.innerHTML = visibleTransactions.map(item => {
    const isIncome = item.type === "income";

    return `
      <article class="transaction-item">

        <span class="transaction-symbol ${item.type}" aria-hidden="true">
          ${isIncome ? "↗" : "↘"}
        </span>

        <div class="transaction-details">
          <div class="transaction-description">
            ${escapeHTML(item.description)}
          </div>

          <div class="transaction-meta">
            ${escapeHTML(item.category)} · ${formatDate(item.date)}
          </div>
        </div>

        <div class="transaction-right">
          <div class="transaction-amount ${item.type}">
            ${isIncome ? "+" : "−"}${currency.format(item.amount)}
          </div>

          <button
            class="delete-button"
            type="button"
            data-id="${item.id}"
            aria-label="Delete ${escapeHTML(item.description)}"
          >
            Delete
          </button>
        </div>

      </article>
    `;
  }).join("");
}
form.addEventListener("submit", function(event) {
  event.preventDefault();

  const description = descriptionInput.value.trim();
  const amount = Number(amountInput.value);

  const type = form.querySelector(
    'input[name="type"]:checked'
  ).value;

  const category = categoryInput.value;
  const date = dateInput.value;

  // Validate form fields
  if (!description || !amountInput.value || !category || !date) {
    showMessage("Please complete all fields before adding a transaction.");
    return;
  }

  if (!Number.isFinite(amount) || amount <= 0) {
    showMessage("Enter an amount greater than zero.");
    amountInput.focus();
    return;
  }

  if (description.length > 60) {
    showMessage("Description cannot exceed 60 characters.");
    descriptionInput.focus();
    return;
  }

  if (date > getTodayDate()) {
    showMessage("Please select today or an earlier date.");
    dateInput.focus();
    return;
  }
  const newTransaction = {
    id: Date.now(),
    description: description,
    amount: amount,
    type: type,
    category: category,
    date: date
  };

  transactions.push(newTransaction);

  if (!saveTransactions()) {
    transactions.pop();
    return;
  }

  updateSummary();
  renderTransactions();

  form.reset();
  dateInput.value = getTodayDate();

  showMessage("Transaction added successfully.");

  descriptionInput.focus();
});

// Delete a transaction
transactionList.addEventListener("click", function(event) {
  const button = event.target.closest(".delete-button");

  if (!button) {
    return;
  }

  const id = Number(button.dataset.id);
  const previousTransactions = [...transactions];

  transactions = transactions.filter(item => item.id !== id);

  if (!saveTransactions()) {
    transactions = previousTransactions;
    return;
  }

  updateSummary();
  renderTransactions();
});
filterType.addEventListener("change", function() {
  renderTransactions();
});
document.getElementById("exportButton").addEventListener("click", function() {
  if (transactions.length === 0) {
    showMessage("Add at least one transaction before exporting.");
    return;
  }

  const headers = [
    "Description",
    "Amount",
    "Type",
    "Category",
    "Date"
  ];

  const rows = transactions.map(item => [
    item.description,
    item.amount,
    item.type,
    item.category,
    item.date
  ]);

  const csv = [headers, ...rows]
    .map(row =>
      row.map(value =>
        `"${String(value).replace(/"/g, '""')}"`
      ).join(",")
    )
    .join("\n");

  const blob = new Blob(
    ["\uFEFF" + csv],
    { type: "text/csv;charset=utf-8;" }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "suruVault-transactions.csv";

  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
});
themeToggle.addEventListener("click", function() {
  document.body.classList.toggle("dark");

  const darkMode = document.body.classList.contains("dark");

  themeToggle.textContent = darkMode ? "☀" : "☾";

  themeToggle.setAttribute(
    "aria-label",
    darkMode ? "Switch to light theme" : "Switch to dark theme"
  );
});
document.getElementById("todayLabel").textContent =
  new Date().toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric"
  });
document.getElementById("year").textContent =
  new Date().getFullYear();
dateInput.value = getTodayDate();
updateSummary();
renderTransactions();
