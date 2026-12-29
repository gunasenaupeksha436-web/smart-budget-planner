const incomeInput = document.getElementById('incomeInput');
const expenseName = document.getElementById('expenseName');
const expenseCategory = document.getElementById('expenseCategory');
const expenseAmount = document.getElementById('expenseAmount');
const expenseList = document.getElementById('expenseList');
const totalExpenseDisplay = document.getElementById('totalExpenseDisplay');
const netSavingsDisplay = document.getElementById('netSavingsDisplay');
const donutChart = document.getElementById('donutChart');
const savingsPercent = document.getElementById('savingsPercent');
const healthTip = document.getElementById('healthTip');
const categoryBars = document.getElementById('categoryBars');
const currencySelect = document.getElementById('currencySelect');
const themeBtn = document.getElementById('themeBtn');

let expenses = JSON.parse(localStorage.getItem('smartBudgetExpenses')) || [];
let savedIncome = localStorage.getItem('smartBudgetIncome') || '';
let savedCurrency = localStorage.getItem('smartBudgetCurrency') || 'Rs. ';
let isDark = localStorage.getItem('smartBudgetDark') === 'true';

if (savedIncome) incomeInput.value = savedIncome;
currencySelect.value = savedCurrency;
if (isDark) {
  document.body.classList.add('dark-mode');
  themeBtn.textContent = '☀️';
}

function toggleTheme() {
  isDark = !isDark;
  document.body.classList.toggle('dark-mode');
  themeBtn.textContent = isDark ? '☀️' : '🌙';
  localStorage.setItem('smartBudgetDark', isDark);
}

function resetAll() {
  if (confirm('Are you sure you want to clear all income and expense data?')) {
    expenses = [];
    incomeInput.value = '';
    localStorage.removeItem('smartBudgetExpenses');
    localStorage.removeItem('smartBudgetIncome');
    updateDashboard();
  }
}

function addExpense() {
  const name = expenseName.value.trim();
  const category = expenseCategory.value;
  const amount = parseFloat(expenseAmount.value);

  if (name === '' || isNaN(amount) || amount <= 0) {
    alert('Please enter a valid expense name and amount!');
    return;
  }

  expenses.push({ name, category, amount });
  expenseName.value = '';
  expenseAmount.value = '';
  updateDashboard();
}

function deleteExpense(index) {
  expenses.splice(index, 1);
  updateDashboard();
}

function updateDashboard() {
  const income = parseFloat(incomeInput.value) || 0;
  const curr = currencySelect.value;

  localStorage.setItem('smartBudgetIncome', income);
  localStorage.setItem('smartBudgetCurrency', curr);
  localStorage.setItem('smartBudgetExpenses', JSON.stringify(expenses));

  expenseList.innerHTML = '';
  let totalExpense = 0;

  const categoryTotals = {
    Food: 0,
    Bills: 0,
    Education: 0,
    Personal: 0,
    Other: 0
  };

  expenses.forEach((item, index) => {
    totalExpense += item.amount;
    if (categoryTotals[item.category] !== undefined) {
      categoryTotals[item.category] += item.amount;
    }

    const li = document.createElement('li');
    li.innerHTML = `
      <span><strong>${item.name}</strong> <small style="color:var(--text-muted);">(${item.category})</small></span>
      <span>
        ${curr}${item.amount.toLocaleString()}
        <button onclick="deleteExpense(${index})" style="background:#ef4444; color:white; border:none; border-radius:6px; padding:3px 8px; font-size:11px; margin-left:8px; cursor:pointer;">✕</button>
      </span>
    `;
    expenseList.appendChild(li);
  });

  const netSavings = income - totalExpense;
  totalExpenseDisplay.textContent = `${curr}${totalExpense.toLocaleString()}`;
  netSavingsDisplay.textContent = `${curr}${netSavings.toLocaleString()}`;

  if (income > 0) {
    let savedRatio = Math.max(0, Math.min(100, Math.round((netSavings / income) * 100)));
    savingsPercent.textContent = `${savedRatio}%`;
    donutChart.style.background = `conic-gradient(#10b981 0% ${savedRatio}%, #f43f5e ${savedRatio}% 100%)`;

    if (netSavings < 0) {
      healthTip.textContent = '⚠️ Warning: Expenses exceed income! Cut down non-essential spending.';
    } else if (savedRatio >= 20) {
      healthTip.textContent = `🌟 Great job! You are saving ${savedRatio}% of your income (above the 20% rule).`;
    } else {
      healthTip.textContent = `💡 Tip: Aim for at least 20% savings by reducing small daily expenses.`;
    }
  } else {
    savingsPercent.textContent = '0%';
    donutChart.style.background = 'conic-gradient(#94a3b8 0% 100%)';
    healthTip.textContent = 'Enter your monthly income to calculate your savings ratio!';
  }

  const colors = {
    Food: '#f59e0b',
    Bills: '#3b82f6',
    Education: '#8b5cf6',
    Personal: '#ec4899',
    Other: '#64748b'
  };

  categoryBars.innerHTML = '';
  for (const [cat, val] of Object.entries(categoryTotals)) {
    const pct = totalExpense > 0 ? Math.round((val / totalExpense) * 100) : 0;
    categoryBars.innerHTML += `
      <div class="cat-row">
        <div class="cat-label">
          <span>${cat}</span>
          <span>${curr}${val.toLocaleString()} (${pct}%)</span>
        </div>
        <div class="progress-bg">
          <div class="progress-fill" style="width: ${pct}%; background: ${colors[cat]};"></div>
        </div>
      </div>
    `;
  }
}

function downloadReport() {
  const income = parseFloat(incomeInput.value) || 0;
  let csvContent = "data:text/csv;charset=utf-8,";
  csvContent += "Description,Category,Amount\n";

  expenses.forEach(item => {
    csvContent += `"${item.name}","${item.category}",${item.amount}\n`;
  });

  const totalExp = expenses.reduce((sum, item) => sum + item.amount, 0);
  const savings = income - totalExp;

  csvContent += `\nMonthly Income,,${income}\n`;
  csvContent += `Total Expenses,,${totalExp}\n`;
  csvContent += `Net Savings,,${savings}\n`;

  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", "My_Monthly_Budget_Report.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

updateDashboard();
