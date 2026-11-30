// =============================================
//  Calculator — script.js
// =============================================

// ---------- State ----------
let expression   = '';   // full expression string shown top
let currentNum   = '';   // number being typed right now
let resultShown  = false;// true right after = was pressed
let lastOperator = null; // tracks active operator button

// ---------- DOM References ----------
const exprEl   = document.getElementById('expression');
const resultEl = document.getElementById('result');

// ---------- Display ----------
function updateDisplay(mainText, subText = '') {
  resultEl.textContent = mainText;
  exprEl.textContent   = subText;

  // shrink font if number is long
  resultEl.classList.toggle('small', String(mainText).length > 10);
  resultEl.classList.toggle('error', mainText === 'Error');
}

// ---------- Highlight active operator ----------
function setActiveOp(op) {
  document.querySelectorAll('.btn.operator').forEach(b => b.classList.remove('active-op'));
  if (op) {
    document.querySelectorAll('.btn.operator').forEach(b => {
      if (b.dataset.value === op) b.classList.add('active-op');
    });
  }
  lastOperator = op;
}

// ---------- Append a digit or decimal ----------
function appendNumber(val) {
  // After = was pressed, start fresh on new digit
  if (resultShown) {
    expression  = '';
    currentNum  = '';
    resultShown = false;
  }

  // Block multiple decimals in one number
  if (val === '.' && currentNum.includes('.')) return;

  // If currentNum is empty and val is '.', prefix with '0'
  if (val === '.' && currentNum === '') currentNum = '0';

  currentNum += val;
  expression += val;
  setActiveOp(null); // clear operator highlight
  updateDisplay(currentNum, expression);
}

// ---------- Append an operator ----------
function appendOperator(op) {
  // If nothing typed yet, don't allow starting with operator
  if (expression === '' && currentNum === '') return;

  if (resultShown) resultShown = false;

  // Replace trailing operator if user taps another
  const lastChar = expression.slice(-1);
  if ('÷×−+'.includes(lastChar)) {
    expression = expression.slice(0, -1) + op;
    setActiveOp(op);
    updateDisplay(op, expression);
    return;
  }

  currentNum  = '';
  expression += op;
  setActiveOp(op);
  updateDisplay(op, expression);
}

// ---------- Calculate ----------
function calculate() {
  if (expression === '') return;

  // Don't evaluate if expression ends with an operator
  const lastChar = expression.slice(-1);
  if ('÷×−+'.includes(lastChar)) return;

  const displayedExpr = expression; // save for expression row

  // Replace display symbols with JS operators
  let evalStr = expression
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-');

  let result;
  try {
    // eslint-disable-next-line no-eval
    result = eval(evalStr);

    if (!isFinite(result)) {
      updateDisplay('Error', displayedExpr + ' =');
      expression  = '';
      currentNum  = '';
      resultShown = true;
      setActiveOp(null);
      return;
    }

    // Avoid floating-point noise (e.g. 0.1+0.2)
    result = parseFloat(result.toPrecision(12));

  } catch (e) {
    updateDisplay('Error', displayedExpr + ' =');
    expression  = '';
    currentNum  = '';
    resultShown = true;
    setActiveOp(null);
    return;
  }

  updateDisplay(result, displayedExpr + ' =');
  expression  = String(result);
  currentNum  = String(result);
  resultShown = true;
  setActiveOp(null);
}

// ---------- Clear All (AC) ----------
function clearAll() {
  expression  = '';
  currentNum  = '';
  resultShown = false;
  setActiveOp(null);
  updateDisplay('0', '');
}

// ---------- Delete last character (Backspace) ----------
function deleteLast() {
  if (resultShown) { clearAll(); return; }
  if (expression.length === 0) return;

  const removed = expression.slice(-1);
  expression = expression.slice(0, -1);

  if ('÷×−+'.includes(removed)) {
    // operator removed — restore last operator highlight if any
    const newLast = expression.slice(-1);
    setActiveOp('÷×−+'.includes(newLast) ? newLast : null);
    currentNum = '';
  } else {
    currentNum = currentNum.slice(0, -1);
    setActiveOp(null);
  }

  updateDisplay(expression === '' ? '0' : (currentNum || expression), expression);
}

// ---------- Toggle Sign (+/-) ----------
function toggleSign() {
  if (currentNum === '' || currentNum === '0') return;

  if (currentNum.startsWith('-')) {
    currentNum = currentNum.slice(1);
    expression = expression.slice(0, expression.lastIndexOf('-' + currentNum)) + currentNum;
  } else {
    currentNum = '-' + currentNum;
    // Replace last occurrence of the number in expression
    const idx = expression.lastIndexOf(currentNum.slice(1));
    expression = expression.slice(0, idx) + currentNum;
  }
  updateDisplay(currentNum, expression);
}

// ---------- Percentage ----------
function percentage() {
  if (currentNum === '') return;
  const val = parseFloat(currentNum) / 100;
  const valStr = String(parseFloat(val.toPrecision(10)));

  // Replace current number in expression
  const idx = expression.lastIndexOf(currentNum);
  expression = expression.slice(0, idx) + valStr;
  currentNum = valStr;
  updateDisplay(currentNum, expression);
}

// =============================================
//  Event Delegation — Button Clicks
// =============================================
document.querySelector('.buttons').addEventListener('click', e => {
  const btn = e.target.closest('.btn');
  if (!btn) return;

  const type  = btn.dataset.type;
  const value = btn.dataset.value;

  if (type === 'number')   appendNumber(value);
  if (type === 'operator') appendOperator(value);
  if (type === 'action') {
    switch (value) {
      case 'AC':  clearAll();    break;
      case '=':   calculate();   break;
      case '+/-': toggleSign();  break;
      case '%':   percentage();  break;
    }
  }
});

// =============================================
//  Keyboard Support
// =============================================
document.addEventListener('keydown', e => {
  const key = e.key;

  if (key >= '0' && key <= '9') { appendNumber(key); return; }
  if (key === '.')               { appendNumber('.'); return; }

  const opMap = { '+': '+', '-': '−', '*': '×', '/': '÷' };
  if (opMap[key])                { appendOperator(opMap[key]); return; }

  if (key === 'Enter' || key === '=') { e.preventDefault(); calculate(); return; }
  if (key === 'Escape' || key.toLowerCase() === 'c') { clearAll(); return; }
  if (key === 'Backspace')       { deleteLast(); return; }
  if (key === '%')               { percentage(); return; }
});

// =============================================
//  Init
// =============================================
updateDisplay('0', '');
