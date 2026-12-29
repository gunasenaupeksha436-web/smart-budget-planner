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

let expenses = JSON.parse(localStorage.getItem('smartBudgetExpenses')) || [];
let savedIncome = localStorage.getItem('smartBudgetIncome') || '';

if (savedIncome) {
  incomeInput.value = savedIncome;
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
  localStorage.setItem('smartBudgetIncome', income);
  localStorage.setItem('smartBudgetExpenses', JSON.stringify(expenses));

  expenseList.innerHTML = '';
  let totalExpense = 0;

  // Category Totals Object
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
      <span><strong>${item.name}</strong> <small style="color:#64748b;">(${item.category})</small></span>
      <span>
        ${item.amount.toLocaleString()}
        <button onclick="deleteExpense(${index})" style="background:#ef4444; padding:3px 8px; font-size:11px; margin-left:8px;">✕</button>
      </span>
    `;
    expenseList.appendChild(li);
  });

  const netSavings = income - totalExpense;
  totalExpenseDisplay.textContent = totalExpense.toLocaleString();
  netSavingsDisplay.textContent = netSavings.toLocaleString();

  // Donut Chart & Savings %
  if (income > 0) {
    let savedRatio = Math.max(0, Math.min(100, Math.round((netSavings / income) * 100)));
    savingsPercent.textContent = `${savedRatio}%`;
    donutChart.style.background = `conic-gradient(#10b981 0% ${savedRatio}%, #f43f5e ${savedRatio}% 100%)`;

    if (netSavings < 0) {
      healthTip.textContent = '⚠️ Warning: Your expenses exceed your income! Cut down non-essential spending.';
      healthTip.style.background = '#fef2f2';
      healthTip.style.color = '#991b1b';
    } else if (savedRatio >= 20) {
      healthTip.textContent = `🌟 Great job! You are saving ${savedRatio}% of your income (above the 20% rule).`;
      healthTip.style.background = '#ecfdf5';
      healthTip.style.color = '#065f46';
    } else {
      healthTip.textContent = `💡 Tip: Try to aim for at least 20% savings by reducing small daily expenses.`;
      healthTip.style.background = '#fffbeb';
      healthTip.style.color = '#92400e';
    }
  } else {
    savingsPercent.textContent = '0%';
    donutChart.style.background = 'conic-gradient(#cbd5e1 0% 100%)';
    healthTip.textContent = 'Enter your monthly income to calculate your savings ratio!';
  }

  // Render Category Progress Bars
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
    const barHTML = `
      <div class="cat-row">
        <div class="cat-label">
          <span>${cat}</span>
          <span>${val.toLocaleString()} (${pct}%)</span>
        </div>
        <div class="progress-bg">
          <div class="progress-fill" style="width: ${pct}%; background: ${colors[cat]};"></div>
        </div>
      </div>
    `;
    categoryBars.innerHTML += barHTML;
  }
}

updateDashboard();
