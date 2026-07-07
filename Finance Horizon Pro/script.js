// Variables keeping track of current application state
let dailyAllowance = 0;
let totalSpent = 0;
let currentCurrency = "৳";
let currentLanguage = "en";

// Global database storage to save added log entries
const masterLedgerArray = [];

// Dictionary holding perfect language translations maps
const locales = {
    en: {
        title: "Finance Horizon Pro",
        subtitle: "Track balances, timeline logs, and optimize cash flow smartly",
        setBtn: "Set Budget",
        limitMsg: "Your safe daily limit is:",
        logBtn: "Log Expense",
        totalSpentLbl: "Total Spending",
        emptyMsg: "Waiting for input logs to build your financial statement rows...",
        alertNeutral: "Set your budget target above to analyze spending habits.",
        alertSuccess: "Awesome! You are currently {{val}} under your safe daily limit.",
        alertDanger: "Watch out! You've overspent by {{val}} past your daily limit!",
        inputError: "Check entered text fields or cost inputs values!",
        thItem: "Item Name", thCost: "Cost Amount", thTime: "Date & Time", thAction: "Modify",
        allTime: "All Time", byMonth: "By Month Slider", timelineLbl: "Timeline History Filter",
        placeItem: "What did you pay for?", placeAmount: "Cost Amount", placeBudget: "Total Monthly Budget", placeDays: "Days count",
        footerDesc: "Finance Horizon Pro signifies a professional financial tool that expands the user's financial planning horizon, allowing them to visualize their future economic outlook clearly.",
        alertNoData: "There are no transaction records to export!",
        pdfTitle: "Statement Report - Finance Horizon Pro",
        pdfHeader: "Official Statement of Expense",
        pdfFooter: "Generated via Finance Horizon Pro Desktop"
    },
    bn: {
        title: "Finance Horizon Pro",
        subtitle: "দৈনন্দিন খরচ ব্যালেন্স ট্র্যাক করুন এবং টাইমলাইন সহজে গুছিয়ে রাখুন",
        setBtn: "বাজেট সেট করুন",
        limitMsg: "আপনার আজকের সেফ খরচের লিমিট:",
        logBtn: "খরচ জমা করুন",
        totalSpentLbl: "মোট খরচ হিসাব",
        emptyMsg: "টেবিল ভিউ তৈরি করতে উপরে খরচের এন্ট্রি ইনপুট দিন...",
        alertNeutral: "আপনার খরচ বিশ্লেষণ করতে উপরে আপনার বাজেট সেট করুন।",
        alertSuccess: "দারুণ! আপনি আপনার দৈনিক সেফ লিমিট থেকে আরও {{val}} সাশ্রয় করেছেন।",
        alertDanger: "সতর্কতা! আপনি আপনার নির্ধারিত দৈনিক লিমিট থেকে ইতিমধ্যে {{val}} বেশি খরচ করেছেন!",
        inputError: "দয়া করে সঠিক নাম এবং পজিটিভ সংখ্যা ইনপুট হিসেবে ব্যবহার করুন!",
        thItem: "খরচের খাত", thCost: "খরচের পরিমাণ", thTime: "তারিখ ও সময়", thAction: "পরিবর্তন",
        allTime: "সব হিসাব একসাথে", byMonth: "মাসিক স্লাইডার ভিউ", timelineLbl: "টাইমলাইন ইতিহাস ফিল্টার",
        placeItem: "কিসের পেছনে খরচ করলেন?", placeAmount: "টাকার পরিমাণ", placeBudget: "এই মাসের মোট বাজেট?", placeDays: "মাস কত দিনের?",
        footerDesc: "ফাইন্যান্স হরাইজন প্রো: ভবিষ্যৎ আর্থিক ব্যবস্থাপনার এক পেশাদার ও উন্নত দিগন্ত।",
        alertNoData: "পিডিএফ এক্সপোর্ট করার জন্য কোনো খরচের হিসাব নেই!",
        pdfTitle: "ফাইন্যান্সিয়াল স্টেটমেন্ট রিপোর্ট",
        pdfHeader: "অফিসিয়াল খরচ ও বাজেট বিবরণী",
        pdfFooter: "ফাইন্যান্স হরাইজন প্রো ডেস্কটপ দ্বারা জেনারেট করা হয়েছে"
    }
};

// Grabbing visual HTML DOM Elements we'll need to interact with
const elBody = document.body;
const elThemeToggleBtn = document.getElementById('theme-toggle-btn');
const elLangSelect = document.getElementById('lang-select');
const elCurrencySelect = document.getElementById('currency-select');
const elSetBudgetBtn = document.getElementById('set-budget-btn');
const elMonthlyBudgetInput = document.getElementById('monthly-budget');
const elDaysInMonthInput = document.getElementById('days-in-month');
const elDailyLimitDisplay = document.getElementById('daily-limit-display');
const elDailyAllowanceVal = document.getElementById('daily-allowance-val');
const elExpenseSection = document.getElementById('expense-section');
const elAddExpenseBtn = document.getElementById('add-expense-btn');
const elExpenseItemInput = document.getElementById('expense-item');
const elExpenseAmountInput = document.getElementById('expense-amount');
const elTableBody = document.getElementById('table-body');
const elTableEmptyMsg = document.getElementById('table-empty-msg');
const elTotalSpentDisplay = document.getElementById('total-spent-display');
const elBudgetStatusAlert = document.getElementById('budget-status-alert');

const elFilterRadios = document.querySelectorAll('input[name="view-filter"]');
const elSliderContainer = document.getElementById('slider-container');
const elMonthSlider = document.getElementById('month-slider');
const elActiveMonthViewText = document.getElementById('txt-active-month-view');
const elExportPdfBtn = document.getElementById('export-pdf-btn');

// Simple function to switch between dark and light modes
elThemeToggleBtn.addEventListener('click', function() {
    if (elBody.classList.contains('dark-mode')) {
        elBody.classList.remove('dark-mode');
        elBody.classList.add('light-mode');
    } else {
        elBody.classList.remove('light-mode');
        elBody.classList.add('dark-mode');
    }
});

// Listener to handle language dropdown changes
elLangSelect.addEventListener('change', function() {
    currentLanguage = this.value;
    applyLanguagePacks();
    updateDashboardMetrics();
});

// Listener to update currency icons dynamically across the page
elCurrencySelect.addEventListener('change', function() {
    currentCurrency = this.value;
    document.querySelectorAll('.curr-symbol').forEach(node => node.innerText = currentCurrency);
    renderTableRowsGrid();
    updateDashboardMetrics();
});

// Calculate and set daily budget targets
elSetBudgetBtn.addEventListener('click', function() {
    const budget = parseFloat(elMonthlyBudgetInput.value);
    const days = parseInt(elDaysInMonthInput.value);

    if (isNaN(budget) || budget <= 0 || isNaN(days) || days <= 0) {
        alert(locales[currentLanguage].inputError);
        return;
    }

    dailyAllowance = budget / days;
    elDailyAllowanceVal.innerText = dailyAllowance.toFixed(2);
    elDailyLimitDisplay.classList.remove('hidden');

    updateDashboardMetrics();
});

// Log a new expense to our list
elAddExpenseBtn.addEventListener('click', function() {
    const itemLabel = elExpenseItemInput.value.trim();
    const itemCost = parseFloat(elExpenseAmountInput.value);

    // Block invalid empty strings or zero numbers
    if (itemLabel === "" || isNaN(itemCost) || itemCost <= 0) {
        alert(locales[currentLanguage].inputError);
        return;
    }

    // Creating human-readable timestamp showing date and time
    const currentClockDate = new Date();
    const formattedTimestamp = currentClockDate.toLocaleDateString() + ' @ ' + currentClockDate.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});

    // A fun student-dev logic to automatically group items into months based on item counts
    const calculatedTargetMonthIndex = Math.min(12, Math.floor(masterLedgerArray.length / 4) + 1);

    // Save transaction object to array
    masterLedgerArray.push({
        id: Date.now(),
        name: itemLabel,
        amount: itemCost,
        timestamp: formattedTimestamp,
        assignedMonth: calculatedTargetMonthIndex
    });

    // Clear input fields for easier typing
    elExpenseItemInput.value = "";
    elExpenseAmountInput.value = "";

    renderTableRowsGrid();
    updateDashboardMetrics();
});

// Handles switching filters (All Time vs Monthly Slider)
elFilterRadios.forEach(radio => {
    radio.addEventListener('change', function() {
        if (this.value === 'slider') {
            elSliderContainer.classList.remove('hidden');
        } else {
            elSliderContainer.classList.add('hidden');
        }
        renderTableRowsGrid();
        updateDashboardMetrics();
    });
});

// Listener for active slider adjustments
elMonthSlider.addEventListener('input', function() {
    const currentSelectedValue = this.value;
    elActiveMonthViewText.innerText = currentLanguage === 'en' 
        ? `Showing Data: Month ${currentSelectedValue} Dashboard View` 
        : `প্রদর্শিত হচ্ছে: মাস ${currentSelectedValue} এর ড্যাশবোর্ড ডাটা`;
    
    renderTableRowsGrid();
    updateDashboardMetrics();
});

// Function to redraw the entire table list depending on filters
function renderTableRowsGrid() {
    elTableBody.innerHTML = "";
    
    const selectedFilterMode = document.querySelector('input[name="view-filter"]:checked').value;
    const targetMonthFilter = parseInt(elMonthSlider.value);

    // Find records that match our filter choice
    const filteredRecords = masterLedgerArray.filter(entry => {
        if (selectedFilterMode === 'slider') {
            return entry.assignedMonth === targetMonthFilter;
        }
        return true;
    });

    if (filteredRecords.length === 0) {
        elTableEmptyMsg.classList.remove('hidden');
        return;
    }
    elTableEmptyMsg.classList.add('hidden');

    // Create a new row in the HTML table for each matching expense
    filteredRecords.forEach(entry => {
        const tr = document.createElement('tr');
        tr.dataset.id = entry.id;

        tr.innerHTML = `
            <td class="cell-name" contenteditable="false">${entry.name}</td>
            <td class="cell-amount" contenteditable="false">${entry.amount.toFixed(2)}</td>
            <td><span class="timestamp-text">⏱️ ${entry.timestamp}</span></td>
            <td><button class="edit-action-btn" onclick="toggleTableRowEdit(this)">${currentLanguage === 'en' ? "Edit" : "সংশোধন"}</button></td>
        `;
        elTableBody.appendChild(tr);
    });
}

// Inline Editing Logic (Lets users change item name/cost inside the table directly)
function toggleTableRowEdit(buttonElement) {
    const parentRowNode = buttonElement.closest('tr');
    const targetRecordId = parseInt(parentRowNode.dataset.id);
    
    const cellNameNode = parentRowNode.querySelector('.cell-name');
    const cellAmountNode = parentRowNode.querySelector('.cell-amount');
    
    // Find the original data in our main array
    const matchedObject = masterLedgerArray.find(obj => obj.id === targetRecordId);

    if (buttonElement.innerText === "Edit" || buttonElement.innerText === "সংশোধন") {
        // Switch editing mode ON
        cellNameNode.setAttribute('contenteditable', 'true');
        cellAmountNode.setAttribute('contenteditable', 'true');
        cellNameNode.focus();
        
        buttonElement.innerText = currentLanguage === 'en' ? "Save" : "সংরক্ষণ";
        buttonElement.classList.add('saving-mode');
    } else {
        // Save Mode clicked - validate modified changes
        const parsedNewAmount = parseFloat(cellAmountNode.innerText);
        const parsedNewName = cellNameNode.innerText.trim();

        if (parsedNewName === "" || isNaN(parsedNewAmount) || parsedNewAmount <= 0) {
            alert(locales[currentLanguage].inputError);
            cellNameNode.innerText = matchedObject.name;
            cellAmountNode.innerText = matchedObject.amount.toFixed(2);
        } else {
            // Write changes to database
            matchedObject.name = parsedNewName;
            matchedObject.amount = parsedNewAmount;
        }

        // Lock edit state back to read-only
        cellNameNode.setAttribute('contenteditable', 'false');
        cellAmountNode.setAttribute('contenteditable', 'false');
        
        buttonElement.innerText = currentLanguage === 'en' ? "Edit" : "সংশোধন";
        buttonElement.classList.remove('saving-mode');

        renderTableRowsGrid();
        updateDashboardMetrics();
    }
}

// Calculate total spending and compare it against the daily limit
function updateDashboardMetrics() {
    const selectedFilterMode = document.querySelector('input[name="view-filter"]:checked').value;
    const targetMonthFilter = parseInt(elMonthSlider.value);

    const filteredRecords = masterLedgerArray.filter(entry => {
        if (selectedFilterMode === 'slider') {
            return entry.assignedMonth === targetMonthFilter;
        }
        return true;
    });

    totalSpent = filteredRecords.reduce((sum, item) => sum + item.amount, 0);
    elTotalSpentDisplay.innerText = `${totalSpent.toFixed(2)}`;

    // If budget isn't set yet, show a clean helper advice message instead of blocking the app
    if (dailyAllowance === 0) {
        elBudgetStatusAlert.className = "status-alert alert-neutral";
        elBudgetStatusAlert.innerText = locales[currentLanguage].alertNeutral;
        return;
    }

    elBudgetStatusAlert.className = "status-alert";
    const variance = dailyAllowance - totalSpent;
    const pack = locales[currentLanguage];

    if (variance >= 0) {
        elBudgetStatusAlert.classList.add('alert-success');
        elBudgetStatusAlert.innerText = pack.alertSuccess.replace("{{val}}", `${currentCurrency} ${variance.toFixed(2)}`);
    } else {
        elBudgetStatusAlert.classList.add('alert-danger');
        elBudgetStatusAlert.innerText = pack.alertDanger.replace("{{val}}", `${currentCurrency} ${Math.abs(variance).toFixed(2)}`);
    }
}

// Inject selected language translations dynamically across all HTML fields
function applyLanguagePacks() {
    const p = locales[currentLanguage];

    document.getElementById('txt-title').innerText = p.title;
    document.getElementById('txt-subtitle').innerText = p.subtitle;
    elSetBudgetBtn.innerText = p.setBtn;
    document.getElementById('txt-limit-msg').innerText = p.limitMsg;
    elAddExpenseBtn.innerText = p.logBtn;
    document.getElementById('txt-timeline-lbl').innerText = p.timelineLbl;
    document.getElementById('txt-all-time').innerText = p.allTime;
    document.getElementById('txt-by-month').innerText = p.byMonth;
    document.getElementById('txt-total-spent-lbl').innerText = p.totalSpentLbl;
    document.getElementById('footer-desc').innerText = p.footerDesc;
    
    document.getElementById('th-item').innerText = p.thItem;
    document.getElementById('th-cost').innerText = p.thCost;
    document.getElementById('th-timestamp').innerText = p.thTime;
    document.getElementById('th-action').innerText = p.thAction;

    elExpenseItemInput.placeholder = p.placeItem;
    elExpenseAmountInput.placeholder = p.placeAmount;
    elMonthlyBudgetInput.placeholder = p.placeBudget;
    elDaysInMonthInput.placeholder = p.placeDays;

    renderTableRowsGrid();
}

// Export PDF functionality using standard document printing inside a styled printable popup template
elExportPdfBtn.addEventListener('click', function() {
    const selectedFilterMode = document.querySelector('input[name="view-filter"]:checked').value;
    const targetMonthFilter = parseInt(elMonthSlider.value);
    const p = locales[currentLanguage];

    const filteredRecords = masterLedgerArray.filter(entry => {
        if (selectedFilterMode === 'slider') {
            return entry.assignedMonth === targetMonthFilter;
        }
        return true;
    });

    if (filteredRecords.length === 0) {
        alert(p.alertNoData);
        return;
    }

    // Build the dynamic table rows inside printable popup window
    let rowsHtml = "";
    filteredRecords.forEach(item => {
        rowsHtml += `
            <tr>
                <td>${item.name}</td>
                <td>${currentCurrency} ${item.amount.toFixed(2)}</td>
                <td>${item.timestamp}</td>
            </tr>
        `;
    });

    const activeFilterText = selectedFilterMode === 'slider' 
        ? (currentLanguage === 'en' ? `Month ${targetMonthFilter} Report` : `মাসিক রিপোর্ট ${targetMonthFilter}`)
        : (currentLanguage === 'en' ? "All Time Report" : "সব হিসাব একসাথে");

    // Designing a professional printable statement layout
    const printWindow = window.open("", "_blank");
    printWindow.document.write(`
        <html>
        <head>
            <title>${p.pdfTitle}</title>
            <style>
                body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 40px; color: #1e293b; background-color: #fff; }
                .report-header { text-align: center; border-bottom: 2px solid #9292b7; padding-bottom: 20px; margin-bottom: 30px; }
                .report-header h1 { color: #4f46e5; margin: 0; font-size: 28px; }
                .report-header p { color: #64748b; font-size: 13px; margin: 5px 0 0 0; }
                .meta-table { width: 100%; margin-bottom: 25px; font-size: 14px; color: #475569; }
                .ledger-data-table { width: 100%; border-collapse: collapse; margin-top: 15px; }
                .ledger-data-table th { background-color: #f1f5f9; padding: 12px; font-weight: 600; text-align: left; border-bottom: 2px solid #cbd5e1; }
                .ledger-data-table td { padding: 12px; border-bottom: 1px solid #e2e8f0; font-size: 14px; }
                .total-footer { text-align: right; margin-top: 25px; font-size: 18px; font-weight: 700; color: #1e1b4b; border-top: 2px solid #e2e8f0; padding-top: 15px; }
                .brand-watermark { text-align: center; margin-top: 50px; font-size: 11px; color: #94a3b8; border-top: 1px dashed #cbd5e1; padding-top: 20px; }
                @media print {
                    body { padding: 0; }
                    button { display: none; }
                }
            </style>
        </head>
        <body>
            <div class="report-header">
                <h1>Finance Horizon Pro</h1>
                <p>${p.pdfHeader}</p>
            </div>
            
            <table class="meta-table">
                <tr>
                    <td><strong>Filter Range:</strong> ${activeFilterText}</td>
                    <td style="text-align: right;"><strong>Date Generated:</strong> ${new Date().toLocaleDateString()}</td>
                </tr>
            </table>

            <table class="ledger-data-table">
                <thead>
                    <tr>
                        <th>${p.thItem}</th>
                        <th>${p.thCost}</th>
                        <th>${p.thTime}</th>
                    </tr>
                </thead>
                <tbody>
                    ${rowsHtml}
                </tbody>
            </table>

            <div class="total-footer">
                ${p.totalSpentLbl}: ${currentCurrency} ${totalSpent.toFixed(2)}
            </div>

            <div class="brand-watermark">
                ${p.pdfFooter} &copy; 2026
            </div>

            <script>
                window.onload = function() {
                    window.print();
                    setTimeout(function() { window.close(); }, 500);
                }
            </script>
        </body>
        </html>
    `);
    printWindow.document.close();
});