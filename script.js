"use strict";

const currentEl = document.getElementById("current");
const previousEl = document.getElementById("previous");

let current = "0";
let storedValue = null;
let pendingOperator = null;
let replaceCurrent = false;
let justCalculated = false;

function updateDisplay() {
  currentEl.textContent = current;
}

function inputNumber(number) {
  if (current === "Error" || replaceCurrent || justCalculated) {
    current = number;
    replaceCurrent = false;
    justCalculated = false;
  } else {
    current = current === "0" ? number : current + number;
  }
  updateDisplay();
}

function inputDecimal() {
  if (current === "Error" || replaceCurrent || justCalculated) {
    current = "0.";
    replaceCurrent = false;
    justCalculated = false;
  } else if (!current.includes(".")) {
    current += ".";
  }
  updateDisplay();
}

function formatResult(number) {
  return Number.isFinite(number)
    ? String(Number(number.toPrecision(12)))
    : "Error";
}

function showError(message) {
  current = "Error";
  previousEl.textContent = message;
  storedValue = null;
  pendingOperator = null;
  replaceCurrent = true;
  justCalculated = false;
  updateDisplay();
}

function calculate(a, b, operator) {
  let result;
  switch (operator) {
    case "+": result = a + b; break;
    case "−": result = a - b; break;
    case "×": result = a * b; break;
    case "÷":
      if (b === 0) {
        showError("Cannot divide by zero");
        return null;
      }
      result = a / b;
      break;
    default: return b;
  }
  if (!Number.isFinite(result)) {
    showError("Result is out of range");
    return null;
  }
  return result;
}

function chooseOperator(operator) {
  if (current === "Error") return;
  const value = Number(current);

  if (pendingOperator && !replaceCurrent) {
    const result = calculate(storedValue, value, pendingOperator);
    if (result === null) return;
    current = formatResult(result);
    storedValue = result;
  } else {
    storedValue = value;
  }

  pendingOperator = operator;
  previousEl.textContent = `${formatResult(storedValue)} ${operator}`;
  replaceCurrent = true;
  justCalculated = false;
  updateDisplay();
}

function equals() {
  if (pendingOperator === null || storedValue === null || current === "Error") return;

  const first = storedValue;
  const second = Number(current);
  const operator = pendingOperator;
  const result = calculate(first, second, operator);
  if (result === null) return;

  previousEl.textContent = `${formatResult(first)} ${operator} ${formatResult(second)} =`;
  current = formatResult(result);
  storedValue = null;
  pendingOperator = null;
  replaceCurrent = true;
  justCalculated = true;
  updateDisplay();
}

function clearAll() {
  current = "0";
  storedValue = null;
  pendingOperator = null;
  replaceCurrent = false;
  justCalculated = false;
  previousEl.textContent = "";
  updateDisplay();
}

function deleteLast() {
  if (current === "Error" || replaceCurrent || justCalculated) {
    current = "0";
    replaceCurrent = false;
    justCalculated = false;
  } else {
    current = current.length > 1 ? current.slice(0, -1) : "0";
    if (current === "-" || current === "") current = "0";
  }
  updateDisplay();
}

function toggleSign() {
  if (current === "Error" || current === "0") return;
  current = current.startsWith("-") ? current.slice(1) : "-" + current;
  updateDisplay();
}

function percent() {
  if (current === "Error") return;
  current = formatResult(Number(current) / 100);
  updateDisplay();
}

document.querySelector(".keys").addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.dataset.number !== undefined) inputNumber(button.dataset.number);
  else if (button.dataset.operator) chooseOperator(button.dataset.operator);
  else {
    switch (button.dataset.action) {
      case "clear": clearAll(); break;
      case "delete": deleteLast(); break;
      case "decimal": inputDecimal(); break;
      case "sign": toggleSign(); break;
      case "percent": percent(); break;
      case "equals": equals(); break;
    }
  }
});

document.addEventListener("keydown", (event) => {
  if (/^[0-9]$/.test(event.key)) inputNumber(event.key);
  else if (event.key === ".") inputDecimal();
  else if (event.key === "+") chooseOperator("+");
  else if (event.key === "-") chooseOperator("−");
  else if (event.key === "*") chooseOperator("×");
  else if (event.key === "/") {
    event.preventDefault();
    chooseOperator("÷");
  } else if (event.key === "Enter" || event.key === "=") {
    event.preventDefault();
    equals();
  } else if (event.key === "Backspace") deleteLast();
  else if (event.key === "Escape") clearAll();
  else if (event.key === "%") percent();
});
