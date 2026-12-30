const resultDisplay = document.querySelector('#result');
const expressionDisplay = document.querySelector('#expression');
const keypad = document.querySelector('.keypad');
const buttons = keypad.querySelectorAll('button');

let displayValue = '0';
let firstOperand = null;
let activeOperator = null;
let waitingForSecondOperand = false;
let expressionText = '';

function formatNumber(number) {
  if (!Number.isFinite(number)) return 'Error';
  if (Object.is(number, -0)) return '0';
  return String(Number(number.toPrecision(11)));
}

function operatorSymbol(operator) {
  if (operator === '*') return '×';
  if (operator === '/') return '÷';
  if (operator === '-') return '−';
  return '+';
}

function updateDisplay() {
  resultDisplay.textContent = displayValue;
  resultDisplay.classList.toggle('long-number', displayValue.length > 10);
  expressionDisplay.textContent = expressionText;

  for (const button of buttons) {
    const isSelected = button.dataset.action === 'operator'
      && button.dataset.value === activeOperator
      && waitingForSecondOperand;
    button.classList.toggle('is-selected', isSelected);
    if (button.dataset.action === 'operator') {
      button.setAttribute('aria-pressed', String(isSelected));
    }
  }
}

function calculate(first, second, operator) {
  if (operator === '+') return first + second;
  else if (operator === '-') return first - second;
  else if (operator === '*') return first * second;
  else if (operator === '/') {
    if (second === 0) return null;
    return first / second;
  }
  return second;
}

function showCalculationError() {
  displayValue = 'Cannot divide by 0';
  firstOperand = null;
  activeOperator = null;
  waitingForSecondOperand = true;
  expressionText = '';
}

function inputNumber(number) {
  if (waitingForSecondOperand || displayValue === 'Error' || displayValue === 'Cannot divide by 0') {
    if (activeOperator === null) expressionText = '';
    displayValue = number === '0' && waitingForSecondOperand && activeOperator !== null ? '0' : number;
    waitingForSecondOperand = false;
  } else if (displayValue === '0') {
    displayValue = number;
  } else if (displayValue === '-0') {
    displayValue = `-${number}`;
  } else if (displayValue.length < 14) {
    displayValue += number;
  }
  updateDisplay();
}

function inputDecimal() {
  if (waitingForSecondOperand || displayValue === 'Error' || displayValue === 'Cannot divide by 0') {
    if (activeOperator === null) expressionText = '';
    displayValue = '0.';
    waitingForSecondOperand = false;
  } else if (!displayValue.includes('.')) {
    displayValue += '.';
  }
  updateDisplay();
}

function inputOperator(nextOperator) {
  if (displayValue === 'Error' || displayValue === 'Cannot divide by 0') return;

  const inputValue = Number(displayValue);
  if (activeOperator !== null && !waitingForSecondOperand) {
    const calculated = calculate(firstOperand, inputValue, activeOperator);
    if (calculated === null) {
      showCalculationError();
      updateDisplay();
      return;
    }
    displayValue = formatNumber(calculated);
    firstOperand = calculated;
  } else if (firstOperand === null || activeOperator === null) {
    firstOperand = inputValue;
  }

  activeOperator = nextOperator;
  waitingForSecondOperand = true;
  expressionText = `${displayValue} ${operatorSymbol(activeOperator)}`;
  updateDisplay();
}

function inputEquals() {
  if (activeOperator === null || firstOperand === null || waitingForSecondOperand) return;

  const secondOperand = Number(displayValue);
  const shownFirst = formatNumber(firstOperand);
  const shownSecond = formatNumber(secondOperand);
  const calculated = calculate(firstOperand, secondOperand, activeOperator);

  if (calculated === null) {
    showCalculationError();
  } else {
    expressionText = `${shownFirst} ${operatorSymbol(activeOperator)} ${shownSecond} =`;
    displayValue = formatNumber(calculated);
    firstOperand = null;
    activeOperator = null;
    waitingForSecondOperand = true;
  }
  updateDisplay();
}

function changeSign() {
  if (displayValue === 'Error' || displayValue === 'Cannot divide by 0') return;
  if (waitingForSecondOperand) {
    displayValue = '-0';
    waitingForSecondOperand = false;
  } else if (displayValue.startsWith('-')) {
    displayValue = displayValue.slice(1);
  } else if (displayValue !== '0') {
    displayValue = `-${displayValue}`;
  }
  updateDisplay();
}

function inputPercent() {
  if (displayValue === 'Error' || displayValue === 'Cannot divide by 0') return;
  displayValue = formatNumber(Number(displayValue) / 100);
  waitingForSecondOperand = false;
  updateDisplay();
}

function deleteLastDigit() {
  if (displayValue === 'Error' || displayValue === 'Cannot divide by 0') {
    displayValue = '0';
  } else if (waitingForSecondOperand && activeOperator !== null) {
    return;
  } else if (displayValue.length <= 1 || (displayValue.length === 2 && displayValue.startsWith('-'))) {
    displayValue = '0';
  } else {
    displayValue = displayValue.slice(0, -1);
  }
  waitingForSecondOperand = false;
  if (activeOperator === null) expressionText = '';
  updateDisplay();
}

function clearCalculator() {
  displayValue = '0';
  firstOperand = null;
  activeOperator = null;
  waitingForSecondOperand = false;
  expressionText = '';
  updateDisplay();
}

function handleInput(action, value) {
  if (action === 'number') inputNumber(value);
  else if (action === 'decimal') inputDecimal();
  else if (action === 'operator') inputOperator(value);
  else if (action === 'equals') inputEquals();
  else if (action === 'sign') changeSign();
  else if (action === 'percent') inputPercent();
  else if (action === 'delete') deleteLastDigit();
  else if (action === 'clear') clearCalculator();
}

for (const button of buttons) {
  button.addEventListener('click', () => {
    handleInput(button.dataset.action, button.dataset.value);
  });
}

document.addEventListener('keydown', (event) => {
  const key = event.key;
  if (/^[0-9]$/.test(key)) handleInput('number', key);
  else if (key === '.') handleInput('decimal');
  else if (['+', '-', '*', '/'].includes(key)) handleInput('operator', key);
  else if (key === 'Enter' || key === '=') handleInput('equals');
  else if (key === 'Backspace') handleInput('delete');
  else if (key === 'Escape' || key === 'Delete') handleInput('clear');
  else if (key === '%') handleInput('percent');
  else return;
  event.preventDefault();
});

updateDisplay();
