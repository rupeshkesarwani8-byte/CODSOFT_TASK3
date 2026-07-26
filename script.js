const form = document.getElementById("transaction-form");
const transactionList = document.getElementById("transaction-list");

const totalIncomeEl = document.getElementById("total-income");
const totalExpenseEl = document.getElementById("total-expense");
const balanceEl = document.getElementById("balance");

const filterCategory = document.getElementById("filter-category");

let transactions =
  JSON.parse(localStorage.getItem("transactions")) || [];

let editId = null;

/* Save Data */
function saveTransactions() {
  localStorage.setItem(
    "transactions",
    JSON.stringify(transactions)
  );
}

/* Update Summary */
function updateSummary() {
  const income = transactions
    .filter(item => item.type === "income")
    .reduce((acc, item) => acc + item.amount, 0);

  const expense = transactions
    .filter(item => item.type === "expense")
    .reduce((acc, item) => acc + item.amount, 0);

  const balance = income - expense;

  totalIncomeEl.textContent = `₹${income}`;
  totalExpenseEl.textContent = `₹${expense}`;
  balanceEl.textContent = `₹${balance}`;
}

/* Display Transactions */
function displayTransactions(category = "All") {

  transactionList.innerHTML = "";

  let filteredTransactions = transactions;

  if (category !== "All") {
    filteredTransactions = transactions.filter(
      item =>
        item.type === "expense" &&
        item.category === category
    );
  }

  filteredTransactions.forEach(transaction => {

    const row = document.createElement("tr");

    row.innerHTML = `
      <td>${transaction.date}</td>
      <td>${transaction.type}</td>
      <td>${transaction.category}</td>
      <td>₹${transaction.amount}</td>
      <td>
        <button class="edit-btn"
          onclick="editTransaction(${transaction.id})">
          Edit
        </button>

        <button class="delete-btn"
          onclick="deleteTransaction(${transaction.id})">
          Delete
        </button>
      </td>
    `;

    transactionList.appendChild(row);
  });

  updateSummary();
}

/* Add / Update Transaction */

form.addEventListener("submit", function (e) {

  e.preventDefault();

  const type = document.getElementById("type").value;
  const amount = Number(
    document.getElementById("amount").value
  );
  const category =
    document.getElementById("category").value;
  const date = document.getElementById("date").value;
  const description =
    document.getElementById("description").value;

  if (
    !type ||
    !amount ||
    !category ||
    !date
  ) {
    alert("Please fill all fields");
    return;
  }

  if (editId !== null) {

    transactions = transactions.map(item =>
      item.id === editId
        ? {
            ...item,
            type,
            amount,
            category,
            date,
            description
          }
        : item
    );

    editId = null;

  } else {

    transactions.push({
      id: Date.now(),
      type,
      amount,
      category,
      date,
      description
    });

  }

  saveTransactions();
  displayTransactions(filterCategory.value);

  form.reset();
});

/* Delete */

function deleteTransaction(id) {

  const confirmDelete = confirm(
    "Delete this transaction?"
  );

  if (!confirmDelete) return;

  transactions = transactions.filter(
    item => item.id !== id
  );

  saveTransactions();
  displayTransactions(filterCategory.value);
}

/* Edit */

function editTransaction(id) {

  const transaction = transactions.find(
    item => item.id === id
  );

  document.getElementById("type").value =
    transaction.type;

  document.getElementById("amount").value =
    transaction.amount;

  document.getElementById("category").value =
    transaction.category;

  document.getElementById("date").value =
    transaction.date;

  document.getElementById("description").value =
    transaction.description;

  editId = id;

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

/* Filter */

filterCategory.addEventListener("change", () => {
  displayTransactions(filterCategory.value);
});

/* Initial Load */

displayTransactions();