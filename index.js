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
    openDialog("Comptes", function (content) {
        content.appendChild(createElement("p", "dialog-intro", "Aperçu du compte courant"));
        const summaryGrid = createElement("div", "dialog-summary-grid");
        addSummary(summaryGrid, "Solde disponible", formatBalance(accountBalance));
        addSummary(summaryGrid, "Type de compte", "Compte courant");
        content.appendChild(summaryGrid);
        addNotice(content, "Voici l'aperçu de votre compte courant. Vous pouvez l'envoyer à tout moment.");
    });
}

function showBalanceEditor() {
    openDialog("Modifier le solde", function (content) {
        addNotice(content, "Démo uniquement. La modification met à jour le solde affiché sur cette page, sans affecter de véritable compte bancaire.");

        const form = createElement("form", "demo-transfer-form");
        const field = createElement("div", "form-field");
        const label = createElement("label", "", "Nouveau solde disponible (EUR)");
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

        const submit = createElement("button", "demo-primary-button", "Enregistrer le solde");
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
                result.textContent = "Saisissez un solde valide supérieur ou égal à zéro.";
                result.hidden = false;
                return;
            }

            accountBalance = newBalance;
            accountBalanceDisplay.textContent = formatBalance(accountBalance);
            result.textContent = "Solde de démonstration mis à jour : " + formatBalance(accountBalance) + ".";
            result.hidden = false;
        });
        content.appendChild(form);
    });
}

function showTransfer() {
    openDialog("Virement", function (content) {
        addNotice(content, "Vérifiez attentivement les coordonnées du bénéficiaire. Ceci est un aperçu : aucun argent ne sera transféré.");

        const form = createElement("form", "demo-transfer-form");
        const recipientField = createElement("div", "form-field");
        const recipientLabel = createElement("label", "", "Nom du bénéficiaire");
        recipientLabel.htmlFor = "transferRecipient";
        const recipientInput = createElement("input");
        recipientInput.id = "transferRecipient";
        recipientInput.name = "recipient";
        recipientInput.type = "text";
        recipientInput.autocomplete = "name";
        recipientInput.placeholder = "Saisissez le nom du bénéficiaire";
        recipientInput.required = true;
        recipientField.append(recipientLabel, recipientInput);

        const accountNumberField = createElement("div", "form-field");
        const accountNumberLabel = createElement("label", "", "Numéro de compte du bénéficiaire");
        accountNumberLabel.htmlFor = "transferAccountNumber";
        const accountNumberInput = createElement("input");
        accountNumberInput.id = "transferAccountNumber";
        accountNumberInput.name = "accountNumber";
        accountNumberInput.type = "text";
        accountNumberInput.autocomplete = "off";
        accountNumberInput.placeholder = "Saisissez le numéro de compte ou l'IBAN";
        accountNumberInput.required = true;
        accountNumberField.append(accountNumberLabel, accountNumberInput);

        const bankField = createElement("div", "form-field");
        const bankLabel = createElement("label", "", "Banque du bénéficiaire");
        bankLabel.htmlFor = "transferBank";
        const bankInput = createElement("input");
        bankInput.id = "transferBank";
        bankInput.name = "bank";
        bankInput.type = "text";
        bankInput.autocomplete = "off";
        bankInput.placeholder = "Saisissez le nom de la banque";
        bankInput.required = true;
        bankField.append(bankLabel, bankInput);

        const amountField = createElement("div", "form-field");
        const amountLabel = createElement("label", "", "Montant (EUR)");
        amountLabel.htmlFor = "transferAmount";
        const amountInput = createElement("input");
        amountInput.id = "transferAmount";
        amountInput.name = "amount";
        amountInput.type = "number";
        amountInput.min = "0.01";
        amountInput.step = "0.01";
        amountInput.placeholder = "0,00";
        amountInput.required = true;
        amountField.append(amountLabel, amountInput);

        const submit = createElement("button", "demo-primary-button", "Effectuer le virement");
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
                result.textContent = "Saisissez toutes les coordonnées du bénéficiaire et un montant valide.";
                result.hidden = false;
                return;
            }

            const normalizedAccountNumber = accountNumber.replace(/\s+/g, "");
            const accountEnding = normalizedAccountNumber.length > 4
                ? normalizedAccountNumber.slice(-4)
                : "****";
            const formattedAmount = new Intl.NumberFormat("fr-FR", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }).format(amount);
            result.textContent = "Simulation de virement vers " + recipient + " chez " + bank +
                ", compte se terminant par " + accountEnding + " : " + formattedAmount +
                " € seraient ajoutés à votre salaire. Aucun argent n'a été transféré.";
            result.hidden = false;
        });
        content.appendChild(form);
    });
}

function showCards() {
    openDialog("Mes cartes", function (content) {
        addNotice(content, "Les commandes de carte ne modifient que cet aperçu ; aucune carte réelle n'est connectée.");

        const card = createElement("div", "demo-card-preview");
        card.appendChild(createElement("span", "demo-card-label", "CARTE DÉMO"));
        card.appendChild(createElement("span", "demo-card-number", "****  ****  ****  0000"));
        const footer = createElement("div", "demo-card-footer");
        footer.appendChild(createElement("span", "", "Titulaire"));
        footer.appendChild(createElement("strong", "", "Utilisateur démo"));
        card.appendChild(footer);
        content.appendChild(card);

        const status = createElement("p", "dialog-intro", "État de la carte (démo) : Active");
        const toggle = createElement("button", "demo-secondary-button", "Verrouiller la carte dans l'aperçu");
        toggle.type = "button";
        let isFrozen = false;
        toggle.addEventListener("click", function () {
            isFrozen = !isFrozen;
            status.textContent = "État de la carte (démo) : " + (isFrozen ? "Verrouillée" : "Active");
            toggle.textContent = isFrozen
                ? "Déverrouiller la carte dans l'aperçu"
                : "Verrouiller la carte dans l'aperçu";
        });
        content.append(status, toggle);
    });
}

function showStatements() {
    openDialog("Relevés", function (content) {
        content.appendChild(createElement("p", "dialog-intro", "Aperçu de l'espace des relevés"));
        const list = createElement("div", "dialog-list");
        list.appendChild(createElement("div", "dialog-list-item", "Relevé mensuel - aperçu uniquement"));
        list.appendChild(createElement("div", "dialog-list-item", "Le téléchargement des relevés n'est pas disponible dans cette démo."));
        content.appendChild(list);
        addNotice(content, "Aucun document ni aucune donnée de compte ne sont récupérés.");
    });
}

function showSavings() {
    openDialog("Épargne", function (content) {
        content.appendChild(createElement("p", "dialog-intro", "Découvrez un aperçu d'objectif d'épargne."));
        const summaryGrid = createElement("div", "dialog-summary-grid");
        addSummary(summaryGrid, "Objectif", "Constituer votre épargne");
        addSummary(summaryGrid, "Statut", "Non configuré");
        content.appendChild(summaryGrid);
        addNotice(content, "Cet aperçu n'ouvre aucun compte et ne transfère aucun argent.");
    });
}

function showHelp() {
    openDialog("Aide et assistance", function (content) {
        content.appendChild(createElement("p", "dialog-intro", "Comment pouvons-nous vous aider ?"));
        content.appendChild(createElement("p", "", "Ce tableau de bord est une démo de l'interface. Aucun compte, aucune carte ni aucun service de virement réel n'y est connecté."));
        addNotice(content, "Pour toute question concernant un véritable compte bancaire, utilisez les coordonnées indiquées par votre banque sur son site ou dans son application officielle.");
    });
}

function showMore() {
    openDialog("Plus de services", function (content) {
        content.appendChild(createElement("p", "dialog-intro", "Choisissez une fonctionnalité à prévisualiser."));
        const list = createElement("div", "dialog-menu-list");
        addMenuButton(list, "Aperçu du compte", "Accounts");
        addMenuButton(list, "Virement", "Transfer");
        addMenuButton(list, "Mes cartes", "Cards");
        addMenuButton(list, "Relevés", "Statements");
        addMenuButton(list, "Épargne", "Savings");
        addMenuButton(list, "Aide et assistance", "Help");
        content.appendChild(list);
    });
}

function showNotifications() {
    notificationDot.hidden = true;
    notificationButton.setAttribute("aria-label", "Notifications. Aucune nouvelle alerte.");
    notificationButton.setAttribute("aria-expanded", "true");
    openDialog("Notifications", function (content) {
        content.appendChild(createElement("p", "dialog-intro", "Vous êtes à jour."));
        addNotice(content, "Vous n'avez aucune nouvelle notification. Cette boîte de réception fait partie de l'aperçu du tableau de bord.");
    });
}

function showTransaction(transaction) {
    const name = transaction.querySelector(".transaction-details h3");
    const date = transaction.querySelector(".transaction-details p");
    const amount = transaction.querySelector(".credit, .debit");
    const transactionName = name ? name.textContent.trim() : "Transaction";

    openDialog("Détails de la transaction", function (content) {
        content.appendChild(createElement("p", "dialog-intro", transactionName));
        const summaryGrid = createElement("div", "dialog-summary-grid");
        addSummary(summaryGrid, "Montant", amount ? amount.textContent.trim() : "Non disponible");
        addSummary(summaryGrid, "Date", date ? date.textContent.trim() : "Non disponible");
        content.appendChild(summaryGrid);
        addNotice(content, "Cet historique de transactions est présenté à titre d'exemple uniquement.");
    });
}

function showAllTransactions() {
    const transactions = Array.from(document.querySelectorAll(".transaction"));
    openDialog("Transactions récentes", function (content) {
        content.appendChild(createElement("p", "dialog-intro", "Sélectionnez une opération pour en voir les détails."));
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
        addNotice(content, "Activité fictive uniquement. Aucune transaction réelle n'est affichée.");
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
