const dialog = document.getElementById("dashboardDialog");
const dialogTitle = document.getElementById("dialogTitle");
const dialogContent = document.getElementById("dialogContent");
const notificationButton = document.getElementById("notificationBtn");
const notificationDot = document.getElementById("notificationDot");
const accountCard = document.querySelector(".account-card");
const accountBalanceDisplay = document.getElementById("accountBalance");
let accountBalance = 8523.75;

function formatBalance(amount) {
    return new Intl.NumberFormat("fr-FR", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount) + " €";
}

function createElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
}

function openDialog(title, renderContent) {
    dialogTitle.textContent = title;
    dialogContent.replaceChildren();
    renderContent(dialogContent);
    if (!dialog.open) dialog.showModal();
    document.getElementById("closeDialog").focus();
}

function addNotice(parent, text) {
    parent.appendChild(createElement("p", "demo-notice", text));
}

function addSummary(parent, label, value) {
    const item = createElement("div", "dialog-summary");
    item.appendChild(createElement("span", "", label));
    item.appendChild(createElement("strong", "", value));
    parent.appendChild(item);
}

function addMenuButton(parent, label, action) {
    const button = createElement("button", "dialog-menu-button", label);
    button.type = "button";
    button.addEventListener("click", function () {
        handleAction(action);
    });
    parent.appendChild(button);
}

function showAccounts() {
    openDialog("Accounts", function (content) {
        content.appendChild(createElement("p", "dialog-intro", "Current account overview"));
        const summaryGrid = createElement("div", "dialog-summary-grid");
        addSummary(summaryGrid, "Available balance", formatBalance(accountBalance));
        addSummary(summaryGrid, "Account type", "Current account");
        content.appendChild(summaryGrid);
        addNotice(content, "This is your current account overview. This can be sent out at any time.");
    });
}

function showBalanceEditor() {
    openDialog("Edit balance", function (content) {
        addNotice(content, "Demo only. Changes update this page's displayed balance and do not affect a real bank account.");

        const form = createElement("form", "demo-transfer-form");
        const field = createElement("div", "form-field");
        const label = createElement("label", "", "New available balance (EUR)");
        label.htmlFor = "newAccountBalance";

        const input = createElement("input");
        input.id = "newAccountBalance";
        input.name = "balance";
        input.type = "number";
        input.min = "0";
        input.step = "0.01";
        input.value = accountBalance.toFixed(2);
        input.required = true;
        field.append(label, input);

        const submit = createElement("button", "demo-primary-button", "Save balance");
        submit.type = "submit";
        const result = createElement("p", "demo-result");
        result.setAttribute("role", "status");
        result.hidden = true;

        form.append(field, submit, result);
        form.addEventListener("submit", function (event) {
            event.preventDefault();
            if (!form.reportValidity()) return;

            const newBalance = Number(input.value);
            if (!Number.isFinite(newBalance) || newBalance < 0) {
                result.textContent = "Enter a valid balance of zero or more.";
                result.hidden = false;
                return;
            }

            accountBalance = newBalance;
            accountBalanceDisplay.textContent = formatBalance(accountBalance);
            result.textContent = "Demo balance updated to " + formatBalance(accountBalance) + ".";
            result.hidden = false;
        });
        content.appendChild(form);
    });
}

function showTransfer() {
    openDialog("Transfer", function (content) {
        addNotice(content, "Check the recipient details carefully. This is a preview only; no money will be moved.");

        const form = createElement("form", "demo-transfer-form");
        const recipientField = createElement("div", "form-field");
        const recipientLabel = createElement("label", "", "Recipient name");
        recipientLabel.htmlFor = "transferRecipient";
        const recipientInput = createElement("input");
        recipientInput.id = "transferRecipient";
        recipientInput.name = "recipient";
        recipientInput.type = "text";
        recipientInput.autocomplete = "name";
        recipientInput.placeholder = "Enter a recipient";
        recipientInput.required = true;
        recipientField.append(recipientLabel, recipientInput);

        const accountNumberField = createElement("div", "form-field");
        const accountNumberLabel = createElement("label", "", "Recipient account number");
        accountNumberLabel.htmlFor = "transferAccountNumber";
        const accountNumberInput = createElement("input");
        accountNumberInput.id = "transferAccountNumber";
        accountNumberInput.name = "accountNumber";
        accountNumberInput.type = "text";
        accountNumberInput.autocomplete = "off";
        accountNumberInput.placeholder = "Enter account number or IBAN";
        accountNumberInput.required = true;
        accountNumberField.append(accountNumberLabel, accountNumberInput);

        const bankField = createElement("div", "form-field");
        const bankLabel = createElement("label", "", "Recipient bank");
        bankLabel.htmlFor = "transferBank";
        const bankInput = createElement("input");
        bankInput.id = "transferBank";
        bankInput.name = "bank";
        bankInput.type = "text";
        bankInput.autocomplete = "off";
        bankInput.placeholder = "Enter bank name";
        bankInput.required = true;
        bankField.append(bankLabel, bankInput);

        const amountField = createElement("div", "form-field");
        const amountLabel = createElement("label", "", "Amount (EUR)");
        amountLabel.htmlFor = "transferAmount";
        const amountInput = createElement("input");
        amountInput.id = "transferAmount";
        amountInput.name = "amount";
        amountInput.type = "number";
        amountInput.min = "0.01";
        amountInput.step = "0.01";
        amountInput.placeholder = "0.00";
        amountInput.required = true;
        amountField.append(amountLabel, amountInput);

        const submit = createElement("button", "demo-primary-button", "Transfer");
        submit.type = "submit";
        const result = createElement("p", "demo-result");
        result.setAttribute("role", "status");
        result.hidden = true;

        form.append(recipientField, accountNumberField, bankField, amountField, submit, result);
        form.addEventListener("submit", function (event) {
            event.preventDefault();
            if (!form.reportValidity()) return;

            const recipient = recipientInput.value.trim();
            const accountNumber = accountNumberInput.value.trim();
            const bank = bankInput.value.trim();
            const amount = Number(amountInput.value);
            if (!recipient || !accountNumber || !bank || !Number.isFinite(amount) || amount <= 0) {
                result.textContent = "Enter all recipient details and a valid amount.";
                result.hidden = false;
                return;
            }

            const normalizedAccountNumber = accountNumber.replace(/\s+/g, "");
            const accountEnding = normalizedAccountNumber.length > 4
                ? normalizedAccountNumber.slice(-4)
                : "****";
            result.textContent = "Transfer sent to " + recipient + " at " + bank +
                ", account ending in " + accountEnding + ": €" + amount.toFixed(2) +
                " would be added to your payroll.";
            result.hidden = false;
        });
        content.appendChild(form);
    });
}

function showCards() {
    openDialog("My cards", function (content) {
        addNotice(content, "Card controls only change this preview; no real card is connected.");

        const card = createElement("div", "demo-card-preview");
        card.appendChild(createElement("span", "demo-card-label", "DEMO CARD"));
        card.appendChild(createElement("span", "demo-card-number", "****  ****  ****  0000"));
        const footer = createElement("div", "demo-card-footer");
        footer.appendChild(createElement("span", "", "Cardholder"));
        footer.appendChild(createElement("strong", "", "Preview user"));
        card.appendChild(footer);
        content.appendChild(card);

        const status = createElement("p", "dialog-intro", "Preview status: Active");
        const toggle = createElement("button", "demo-secondary-button", "Freeze card in preview");
        toggle.type = "button";
        let isFrozen = false;
        toggle.addEventListener("click", function () {
            isFrozen = !isFrozen;
            status.textContent = "Preview status: " + (isFrozen ? "Frozen" : "Active");
            toggle.textContent = isFrozen ? "Unfreeze card in preview" : "Freeze card in preview";
        });
        content.append(status, toggle);
    });
}

function showStatements() {
    openDialog("Statements", function (content) {
        content.appendChild(createElement("p", "dialog-intro", "Statement center preview"));
        const list = createElement("div", "dialog-list");
        list.appendChild(createElement("div", "dialog-list-item", "Monthly statement - Preview only"));
        list.appendChild(createElement("div", "dialog-list-item", "Downloadable statements are not available in this demo."));
        content.appendChild(list);
        addNotice(content, "No documents or account data are being retrieved.");
    });
}

function showSavings() {
    openDialog("Savings", function (content) {
        content.appendChild(createElement("p", "dialog-intro", "Explore a savings goal preview."));
        const summaryGrid = createElement("div", "dialog-summary-grid");
        addSummary(summaryGrid, "Goal", "Build your savings");
        addSummary(summaryGrid, "Status", "Not set up");
        content.appendChild(summaryGrid);
        addNotice(content, "This preview does not open an account or move money.");
    });
}

function showHelp() {
    openDialog("Help & support", function (content) {
        content.appendChild(createElement("p", "dialog-intro", "How can we help?"));
        content.appendChild(createElement("p", "", "This dashboard is a front-end demo. No real account, card, or transfer services are connected."));
        addNotice(content, "For a real banking issue, use the contact details provided by your bank through its official website or app.");
    });
}

function showMore() {
    openDialog("More services", function (content) {
        content.appendChild(createElement("p", "dialog-intro", "Choose a dashboard preview."));
        const list = createElement("div", "dialog-menu-list");
        addMenuButton(list, "Account overview", "Accounts");
        addMenuButton(list, "Transfer", "Transfer");
        addMenuButton(list, "My cards", "Cards");
        addMenuButton(list, "Statements", "Statements");
        addMenuButton(list, "Savings", "Savings");
        addMenuButton(list, "Help & support", "Help");
        content.appendChild(list);
    });
}

function showNotifications() {
    notificationDot.hidden = true;
    notificationButton.setAttribute("aria-label", "Notifications. No new alerts.");
    notificationButton.setAttribute("aria-expanded", "true");
    openDialog("Notifications", function (content) {
        content.appendChild(createElement("p", "dialog-intro", "You're all caught up."));
        addNotice(content, "There are no new notifications. This inbox is part of the dashboard preview.");
    });
}

function showTransaction(transaction) {
    const name = transaction.querySelector(".transaction-details h3");
    const date = transaction.querySelector(".transaction-details p");
    const amount = transaction.querySelector(".credit, .debit");
    const transactionName = name ? name.textContent.trim() : "Transaction";

    openDialog("Transaction details", function (content) {
        content.appendChild(createElement("p", "dialog-intro", transactionName));
        const summaryGrid = createElement("div", "dialog-summary-grid");
        addSummary(summaryGrid, "Amount", amount ? amount.textContent.trim() : "Not available");
        addSummary(summaryGrid, "Date", date ? date.textContent.trim() : "Not available");
        content.appendChild(summaryGrid);
        addNotice(content, "This is sample transaction history for display only.");
    });
}

function showAllTransactions() {
    const transactions = Array.from(document.querySelectorAll(".transaction"));
    openDialog("Recent transfers", function (content) {
        content.appendChild(createElement("p", "dialog-intro", "Select an item to see its preview details."));
        const list = createElement("div", "dialog-menu-list");
        transactions.forEach(function (transaction) {
            const name = transaction.querySelector(".transaction-details h3");
            const amount = transaction.querySelector(".credit, .debit");
            const label = (name ? name.textContent.trim() : "Transaction") + " | " +
                (amount ? amount.textContent.trim() : "");
            const button = createElement("button", "dialog-menu-button", label);
            button.type = "button";
            button.addEventListener("click", function () {
                showTransaction(transaction);
            });
            list.appendChild(button);
        });
        content.appendChild(list);
        addNotice(content, "Sample activity only. No live account transactions are shown.");
    });
}

function handleAction(action) {
    switch (action) {
        case "Accounts":
            showAccounts();
            break;
        case "Transfer":
        case "Transfers":
            showTransfer();
            break;
        case "My Cards":
        case "Cards":
            showCards();
            break;
        case "Statements":
            showStatements();
            break;
        case "Savings":
            showSavings();
            break;
        case "Help":
            showHelp();
            break;
        case "More":
            showMore();
            break;
        default:
            break;
    }
}

document.getElementById("closeDialog").addEventListener("click", function () {
    dialog.close();
});

dialog.addEventListener("click", function (event) {
    if (event.target === dialog) dialog.close();
});

dialog.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
        event.preventDefault();
        dialog.close();
    }
});

dialog.addEventListener("close", function () {
    notificationButton.setAttribute("aria-expanded", "false");
});

notificationButton.addEventListener("click", showNotifications);
document.getElementById("menuBtn").addEventListener("click", showMore);
document.getElementById("viewAll").addEventListener("click", showAllTransactions);
document.getElementById("learnMore").addEventListener("click", showSavings);
document.getElementById("balanceEditorTrigger").addEventListener("click", showBalanceEditor);

document.querySelectorAll(".action").forEach(function (button) {
    button.addEventListener("click", function () {
        handleAction(button.dataset.action);
    });
});

document.querySelectorAll(".transaction").forEach(function (transaction) {
    transaction.addEventListener("click", function () {
        showTransaction(transaction);
    });
    transaction.addEventListener("keydown", function (event) {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            showTransaction(transaction);
        }
    });
});

accountCard.addEventListener("click", showAccounts);
accountCard.addEventListener("keydown", function (event) {
    if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        showAccounts();
    }
});

document.querySelectorAll(".nav-item").forEach(function (button) {
    button.addEventListener("click", function () {
        document.querySelectorAll(".nav-item").forEach(function (item) {
            item.classList.remove("active");
        });
        button.classList.add("active");

        if (button.dataset.page === "Home") {
            if (dialog.open) dialog.close();
            window.scrollTo({ top: 0, behavior: "smooth" });
            return;
        }
        handleAction(button.dataset.page);
    });
});
