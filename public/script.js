// Sample data for initial load
const sampleTransactions = [
    {
        date: '2025-08-21',
        description: 'test',
        account: 'Business Checking - Chase',
        category: 'Uncategorized Income',
        trxNumber: 'TRX-2025-954096',
        amount: 100.00,
        isExpense: false
    },
    {
        date: '2025-08-19',
        description: 'Blue Shield of CA - EFT',
        account: 'Blue Shield',
        category: 'Uncategorized Income',
        trxNumber: '25231B10002554102834',
        amount: 225.00,
        isExpense: false
    },
    {
        date: '2025-08-19',
        description: 'DEA REGISTRATION 000ARLINGTON',
        account: 'CC - AMEX Blue Business Plus',
        category: 'Uncategorized Expense',
        trxNumber: 'TRX-2025-811290',
        amount: 888.00,
        isExpense: true
    },
    {
        date: '2025-08-19',
        description: 'Southwest Airlines',
        account: 'CC - AMEX Blue Business Plus',
        category: 'Travel Expense',
        trxNumber: 'TRX-2025-946336',
        amount: 243.60,
        isExpense: true
    },
    {
        date: '2025-08-19',
        description: 'ACR ASM 404-633-377ATLANTA',
        account: 'CC - AMEX Blue Business Plus',
        category: 'Uncategorized Expense',
        trxNumber: 'TRX-2025-391518',
        amount: 1350.00,
        isExpense: true
    },
    {
        date: '2025-08-18',
        description: 'ORIG CO NAME:BANKCARD DEP ORI',
        account: 'Business Checking - Chase',
        category: 'Uncategorized Income',
        trxNumber: 'TRX-2025-920247',
        amount: 605.91,
        isExpense: false
    },
    {
        date: '2025-08-18',
        description: 'ORIG CO NAME:AARP Supplementa',
        account: 'Business Checking - Chase',
        category: 'Uncategorized Income',
        trxNumber: 'TRX-2025-721455',
        amount: 30.46,
        isExpense: false
    },
    {
        date: '2025-08-18',
        description: 'ORIG CO NAME:BSC GOLDPLATINU',
        account: 'Business Checking - Chase',
        category: 'Uncategorized Income',
        trxNumber: 'TRX-2025-' + Math.floor(Math.random() * 1000000).toString().padStart(6, '0'),
        amount: 520.36,
        isExpense: false
    },
    {
        date: '2025-08-18',
        description: 'ORIG CO NAME:Elation Health P ORI',
        account: 'Business Checking - Chase',
        category: 'Uncategorized Income',
        trxNumber: 'TRX-2025-' + Math.floor(Math.random() * 1000000).toString().padStart(6, '0'),
        amount: 66.17,
        isExpense: false
    },
    {
        date: '2025-08-18',
        description: 'ORIG CO NAME:NORIDIAN S. CA ORI',
        account: 'Business Checking - Chase',
        category: 'Uncategorized Income',
        trxNumber: 'TRX-2025-' + Math.floor(Math.random() * 1000000).toString().padStart(6, '0'),
        amount: 90.56,
        isExpense: false
    },
    {
        date: '2025-08-18',
        description: 'REMOTE ONLINE DEPOSIT # 1',
        account: 'Business Checking - Chase',
        category: 'Uncategorized Income',
        trxNumber: 'TRX-2025-' + Math.floor(Math.random() * 1000000).toString().padStart(6, '0'),
        amount: 2475.00,
        isExpense: false
    }
];

let transactions = [];

// Load transactions on page load
document.addEventListener('DOMContentLoaded', async () => {
    await loadTransactions();
    setupEventListeners();
});

// Setup event listeners
function setupEventListeners() {
    // Select all checkbox
    document.getElementById('selectAll').addEventListener('change', (e) => {
        const checkboxes = document.querySelectorAll('tbody input[type="checkbox"]');
        checkboxes.forEach(cb => cb.checked = e.target.checked);
    });

    // Add transaction form
    document.getElementById('addTransactionForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        await addTransaction();
    });

    // Account filter
    document.getElementById('accountFilter').addEventListener('change', filterTransactions);
}

// Load transactions from server
async function loadTransactions() {
    try {
        const response = await fetch('/api/transactions');
        transactions = await response.json();
        
        // If no transactions, load sample data
        if (transactions.length === 0) {
            for (const trans of sampleTransactions) {
                await fetch('/api/transactions', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(trans)
                });
            }
            // Reload after adding sample data
            const newResponse = await fetch('/api/transactions');
            transactions = await newResponse.json();
        }
        
        displayTransactions(transactions);
    } catch (error) {
        console.error('Error loading transactions:', error);
    }
}

// Display transactions in table
function displayTransactions(transactionsToShow) {
    const tbody = document.getElementById('transactionsList');
    tbody.innerHTML = '';
    
    transactionsToShow.forEach(transaction => {
        const row = document.createElement('tr');
        const date = new Date(transaction.date).toLocaleDateString('en-US', { 
            month: 'short', 
            day: 'numeric', 
            year: 'numeric' 
        });
        
        const amountClass = transaction.isExpense ? 'negative' : 'positive';
        const amountSign = transaction.isExpense ? '-' : '';
        const categoryClass = transaction.isExpense ? 'expense' : 'income';
        
        row.innerHTML = `
            <td><input type="checkbox" data-id="${transaction._id}"></td>
            <td>${date}</td>
            <td>${transaction.description}</td>
            <td>${transaction.account}</td>
            <td>
                <span class="category-badge ${categoryClass}">
                    ${transaction.isExpense ? '●' : ''} ${transaction.category}
                </span>
            </td>
            <td class="trx-number">${transaction.trxNumber || 'TRX-' + new Date().getFullYear() + '-' + Math.floor(Math.random() * 1000000).toString().padStart(6, '0')}</td>
            <td class="amount ${amountClass}">
                ${amountSign}${Math.abs(transaction.amount).toFixed(2)}
            </td>
            <td>
                <button class="action-btn" onclick="editTransaction('${transaction._id}')">✏️</button>
                <button class="action-btn" onclick="deleteTransaction('${transaction._id}')">🗑️</button>
            </td>
        `;
        tbody.appendChild(row);
    });
    
    updateTotals();
}

// Filter transactions by account
function filterTransactions() {
    const filter = document.getElementById('accountFilter').value;
    
    if (filter === 'all') {
        displayTransactions(transactions);
    } else {
        const filtered = transactions.filter(t => {
            if (filter === 'checking') return t.account.includes('Business Checking');
            if (filter === 'credit') return t.account.includes('AMEX');
            return true;
        });
        displayTransactions(filtered);
    }
}

// Update account totals
function updateTotals() {
    const total = transactions.reduce((sum, t) => {
        return sum + (t.isExpense ? -t.amount : t.amount);
    }, 0);
    
    // Update the account selector option text
    const selector = document.getElementById('accountFilter');
    selector.options[0].text = `All accounts - $${total.toFixed(2)}`;
}

// Show add transaction modal
function showAddTransactionModal() {
    document.getElementById('addTransactionModal').classList.add('show');
    // Set today's date as default
    document.getElementById('transDate').value = new Date().toISOString().split('T')[0];
}

// Close add transaction modal
function closeAddTransactionModal() {
    document.getElementById('addTransactionModal').classList.remove('show');
    document.getElementById('addTransactionForm').reset();
}

// Add new transaction
async function addTransaction() {
    const transactionData = {
        date: document.getElementById('transDate').value,
        description: document.getElementById('transDescription').value,
        account: document.getElementById('transAccount').value,
        category: document.getElementById('transCategory').value,
        amount: parseFloat(document.getElementById('transAmount').value),
        isExpense: document.getElementById('transIsExpense').checked,
        trxNumber: 'TRX-' + new Date().getFullYear() + '-' + Math.floor(Math.random() * 1000000).toString().padStart(6, '0')
    };
    
    try {
        const response = await fetch('/api/transactions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(transactionData)
        });
        
        if (response.ok) {
            closeAddTransactionModal();
            await loadTransactions();
        } else {
            const error = await response.json();
            console.error('Server error:', error);
            alert('Error adding transaction: ' + (error.error || 'Unknown error'));
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error adding transaction: ' + error.message);
    }
}

// Delete transaction
async function deleteTransaction(id) {
    if (confirm('Are you sure you want to delete this transaction?')) {
        try {
            const response = await fetch(`/api/transactions/${id}`, {
                method: 'DELETE'
            });
            
            if (response.ok) {
                await loadTransactions();
            } else {
                alert('Error deleting transaction');
            }
        } catch (error) {
            console.error('Error:', error);
            alert('Error deleting transaction');
        }
    }
}

// Edit transaction (placeholder - you can implement a full edit modal)
function editTransaction(id) {
    alert('Edit functionality would open a modal to edit transaction: ' + id);
    // You can implement a full edit modal similar to the add modal
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('addTransactionModal');
    if (event.target === modal) {
        closeAddTransactionModal();
    }
}