const transactionForm = document.getElementById("transactionForm");
const titleInput = document.getElementById("title");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");
const typeInput = document.getElementById("type");
const transactionsContainer = document.getElementById("transactions");
const balanceElement = document.getElementById("balance");
const incomeElement = document.getElementById("income");
const expenseElement = document.getElementById("expense");
const transactionCount = document.getElementById("transactionCount");
const emptyState = document.getElementById("emptyState");
const chartCanvas = document.getElementById("expenseChart");
const submitButton = transactionForm.querySelector("button");
const filterButtons = document.querySelectorAll(".filter-btn");

let transactions =
    JSON.parse(localStorage.getItem("transactions")) || [];

let editingId = null;
let currentFilter = "all";
let expenseChart = null;

/* ---------------- STORAGE ---------------- */

function saveTransactions() {

    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );

}

/* ---------------- HELPERS ---------------- */

function render() {

    saveTransactions();
    renderTransactions();
    updateSummary();
    renderChart();

}

function getTransaction(id) {

    return transactions.find(
        transaction => transaction.id === id
    );

}

function getFilteredTransactions() {

    if (currentFilter === "all") {
        return transactions;
    }

    return transactions.filter(
        transaction => transaction.type === currentFilter
    );

}

/* ---------------- CRUD ---------------- */

function addTransaction(
    title,
    amount,
    category,
    type
) {

    transactions.push({
        id: Date.now(),
        title,
        amount: Number(amount),
        category,
        type
    });

    render();

}

function updateTransaction(
    id,
    title,
    amount,
    category,
    type
) {

    const transaction = getTransaction(id);

    if (!transaction) return;

    transaction.title = title;
    transaction.amount = Number(amount);
    transaction.category = category;
    transaction.type = type;

    editingId = null;
    submitButton.textContent = "Add Transaction";

    render();

}

function deleteTransaction(id) {

    transactions = transactions.filter(
        transaction => transaction.id !== id
    );

    render();

}

/* ---------------- EDIT ---------------- */

function editTransaction(id) {

    const transaction = getTransaction(id);

    if (!transaction) return;

    titleInput.value = transaction.title;
    amountInput.value = transaction.amount;
    categoryInput.value = transaction.category;
    typeInput.value = transaction.type;

    editingId = id;

    submitButton.textContent = "Update Transaction";

    titleInput.focus();

}

/* ---------------- TRANSACTIONS ---------------- */

function renderTransactions() {

    const filteredTransactions =
        getFilteredTransactions();

    transactionsContainer.innerHTML = "";

    emptyState.style.display =
        filteredTransactions.length
            ? "none"
            : "block";

    filteredTransactions.forEach(transaction => {

        const item =
            document.createElement("div");

        item.className = "transaction";

        item.innerHTML = `
            <div class="transaction-left">

                <h3>${transaction.title}</h3>

                <p>${transaction.category}</p>

                <span class="category-badge">
                    ${transaction.type}
                </span>

            </div>

            <div class="transaction-right">

                <strong class="${
                    transaction.type === "income"
                        ? "amount-income"
                        : "amount-expense"
                }">

                    ${
                        transaction.type === "income"
                            ? "+"
                            : "-"
                    }

                    $${transaction.amount.toFixed(2)}

                </strong>

                <button
                    class="edit-btn"
                    data-id="${transaction.id}">
                    Edit
                </button>

                <button
                    class="delete-btn"
                    data-id="${transaction.id}">
                    Delete
                </button>

            </div>
        `;

        transactionsContainer.appendChild(item);

    });

}

/* ---------------- SUMMARY ---------------- */

function updateSummary() {

    let income = 0;
    let expenses = 0;

    transactions.forEach(transaction => {

        if (transaction.type === "income") {
            income += transaction.amount;
        } else {
            expenses += transaction.amount;
        }

    });

    balanceElement.textContent =
        `$${(income - expenses).toFixed(2)}`;

    incomeElement.textContent =
        `$${income.toFixed(2)}`;

    expenseElement.textContent =
        `$${expenses.toFixed(2)}`;

    transactionCount.textContent =
        `${getFilteredTransactions().length} Transactions`;

}

/* ---------------- CHART ---------------- */

function renderChart() {

    const totals = {};

    transactions
        .filter(
            transaction =>
                transaction.type === "expense"
        )
        .forEach(transaction => {

            totals[transaction.category] =
                (totals[transaction.category] || 0)
                + transaction.amount;

        });

    if (expenseChart) {

        expenseChart.destroy();

    }

    expenseChart = new Chart(chartCanvas, {

        type: "doughnut",

        data: {

            labels: Object.keys(totals),

            datasets: [{

                data: Object.values(totals),

                backgroundColor: [
                    "#4f46e5",
                    "#22c55e",
                    "#ef4444",
                    "#f59e0b",
                    "#06b6d4",
                    "#8b5cf6",
                    "#ec4899",
                    "#64748b"
                ]

            }]

        },

        options: {

            responsive: true,
            maintainAspectRatio: false,

            plugins: {

                legend: {
                    position: "bottom"
                }

            }

        }

    });

}

/* ---------------- FORM ---------------- */

transactionForm.addEventListener(
    "submit",
    event => {

        event.preventDefault();

        const title =
            titleInput.value.trim();

        const amount =
            Number(amountInput.value);

        const category =
            categoryInput.value;

        const type =
            typeInput.value;

        if (
            !title ||
            amount <= 0 ||
            !category
        ) {
            return;
        }

        if (editingId) {

            updateTransaction(
                editingId,
                title,
                amount,
                category,
                type
            );

        } else {

            addTransaction(
                title,
                amount,
                category,
                type
            );

        }

        transactionForm.reset();

    }
);

/* ---------------- ACTIONS ---------------- */

transactionsContainer.addEventListener(
    "click",
    event => {

        const id =
            Number(event.target.dataset.id);

        if (
            event.target.classList.contains("edit-btn")
        ) {

            editTransaction(id);

        }

        if (
            event.target.classList.contains("delete-btn")
        ) {

            deleteTransaction(id);

        }

    }
);

/* ---------------- FILTERS ---------------- */

filterButtons.forEach(button => {

    button.addEventListener("click", () => {

        filterButtons.forEach(btn =>
            btn.classList.remove("active")
        );

        button.classList.add("active");

        currentFilter =
            button.dataset.filter;

        renderTransactions();
        updateSummary();

    });

});

/* ---------------- INIT ---------------- */

render();