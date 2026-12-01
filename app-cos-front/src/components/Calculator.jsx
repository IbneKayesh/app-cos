import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import cx from "../lib/cx";
import { IconCalculator, IconClock, IconClose, IconTrash } from "../icons";
import { amountInWords } from "../utils/ntw";

/**
 * Arithmetic on rationals backed by BigInt, so working values stay exact while
 * results display as plain decimals rounded to 16 significant digits — the
 * precision the Windows 11 calculator uses (7500 ÷ 35 -> "214.2857142857143").
 * 0.1 + 0.2 is exactly 3/10, never the float artifact 0.30000000000000004.
 */
const gcd = (a, b) => {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y) {
    const remainder = x % y;
    x = y;
    y = remainder;
  }
  return x || 1n;
};

const reduce = ({ n, d }) => {
  const sign = d < 0n ? -1n : 1n;
  const num = n * sign;
  const den = d * sign;
  const divisor = gcd(num, den);
  return { n: num / divisor, d: den / divisor };
};

/** Significant digits kept in a result, matching the Windows calculator. */
const SIGNIFICANT_DIGITS = 16;

/** Matches a plain decimal token ("12", "-1.5", "0."). */
const DECIMAL_TOKEN = /^-?(\d+(\.\d*)?|\.\d+)$/;

/** Parses a plain decimal token exactly; null for anything else (e.g. "Error"). */
const parseToken = (text) => {
  if (!DECIMAL_TOKEN.test(text)) return null;

  const negative = text.startsWith("-");
  const body = negative ? text.slice(1) : text;
  const [whole = "0", fraction = ""] = body.split(".");
  const digits = `${whole}${fraction}`.replace(/^0+(?=\d)/, "");
  const n = BigInt(digits === "" ? "0" : digits);
  const d = 10n ** BigInt(fraction.length);
  return reduce({ n: negative ? -n : n, d });
};

const addRational = (a, b) =>
  reduce({ n: a.n * b.d + b.n * a.d, d: a.d * b.d });
const subRational = (a, b) =>
  reduce({ n: a.n * b.d - b.n * a.d, d: a.d * b.d });
const mulRational = (a, b) => reduce({ n: a.n * b.n, d: a.d * b.d });
const divRational = (a, b) =>
  b.n === 0n ? null : reduce({ n: a.n * b.d, d: a.d * b.n });

/** Arithmetic for each operator key, over exact rationals. */
const OPERATORS = {
  "+": addRational,
  "-": subRational,
  "×": mulRational,
  "÷": divRational,
};

/** How many finished calculations the history panel remembers. */
const HISTORY_LIMIT = 50;

/** Gap kept between the window and the viewport edges while dragging. */
const EDGE = 8;

const isOperator = (token) =>
  Object.prototype.hasOwnProperty.call(OPERATORS, token);

/** floor(log10(n / d)) for positive integers n and d. */
const floorLog10 = (n, d) => {
  let exponent = n.toString().length - d.toString().length;
  const atLeast =
    exponent >= 0
      ? n >= d * 10n ** BigInt(exponent)
      : n * 10n ** BigInt(-exponent) >= d;
  if (!atLeast) exponent -= 1;
  return exponent;
};

/**
 * Renders a rational the way the Windows calculator shows results: integers
 * as-is, everything else as a plain decimal rounded (half-up) to 16
 * significant digits. 7500 ÷ 35 -> "214.2857142857143", 1 ÷ 3 ->
 * "0.3333333333333333".
 */
const formatNumber = (result) => {
  if (result === null || result === "Error") return "Error";

  const negative = result.n < 0n;
  const n = negative ? -result.n : result.n;
  const d = result.d;
  const sign = negative ? "-" : "";

  if (n === 0n) return "0";
  if (d === 1n) return `${sign}${n.toString()}`;

  // Round n/d to SIGNIFICANT_DIGITS significant digits.
  let exponent = floorLog10(n, d);
  const places = SIGNIFICANT_DIGITS - 1 - exponent;

  let numerator = n;
  let denominator = d;
  if (places >= 0) numerator = n * 10n ** BigInt(places);
  else denominator = d * 10n ** BigInt(-places);

  let quotient = numerator / denominator;
  if ((numerator % denominator) * 2n >= denominator) quotient += 1n;

  // Rounding can carry into an extra digit (9.99... -> 10).
  if (quotient.toString().length > SIGNIFICANT_DIGITS) {
    quotient /= 10n;
    exponent += 1;
  }

  // value = quotient * 10^(exponent - SIGNIFICANT_DIGITS + 1)
  const pointShift = exponent - SIGNIFICANT_DIGITS + 1;
  let text = quotient.toString();

  if (pointShift >= 0) {
    text += "0".repeat(pointShift);
  } else {
    const decimals = -pointShift;
    if (decimals >= text.length) {
      text = `0.${"0".repeat(decimals - text.length)}${text}`;
    } else {
      const cut = text.length - decimals;
      text = `${text.slice(0, cut)}.${text.slice(cut)}`;
    }
    // Trailing zeros are just padding from the rounding.
    text = text.replace(/0+$/, "").replace(/\.$/, "");
  }

  return `${sign}${text}`;
};

const negate = (text) => (text.startsWith("-") ? text.slice(1) : `-${text}`);

/**
 * Evaluates a token list left to right, the way a simple pocket calculator
 * works (1 + 2 × 3 = 9). A trailing operator is ignored so a partial
 * expression still shows the running result. Returns an exact rational, the
 * string "Error" for division by zero, or null for an empty list.
 */
const evaluate = (tokens) => {
  let total = null;
  let pending = null;

  for (const token of tokens) {
    if (isOperator(token)) {
      pending = token;
      continue;
    }

    const value = parseToken(token);
    if (value === null) return "Error";

    if (total === null) {
      total = value;
      continue;
    }

    if (pending) {
      total = OPERATORS[pending](total, value);
      if (total === null) return "Error";
      pending = null;
    }
  }

  return total;
};

/**
 * Calculator — a utility calculator opened from the topbar.
 *
 *   <Calculator />   // renders the calculator icon button and its window
 *
 * The trigger sits in `topbar-right`. Unlike a modal it opens as a floating
 * window: there is no backdrop, so the page behind stays fully usable, and the
 * window can be dragged by its header. The display keeps the whole calculation
 * visible on top ("12 + 34 × 5") with the current entry / running result
 * underneath, its amount in words below that, and a History button recalling
 * the last 50 finished calculations. While the window holds focus the keypad
 * also answers the keyboard (digits, + - * / %, Enter, Backspace, Esc, C).
 */
const Calculator = () => {
  const [open, setOpen] = useState(false);
  // The typed calculation as alternating number / operator tokens.
  const [tokens, setTokens] = useState(["0"]);
  // True right after "=": the next digit starts a fresh calculation.
  const [settled, setSettled] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState([]);
  const historyId = useRef(0);

  const windowRef = useRef(null);
  const dragRef = useRef(null);
  const [position, setPosition] = useState(() => {
    if (typeof window === "undefined") return { x: 24, y: 72 };
    return { x: Math.max(EDGE, window.innerWidth - 328), y: 72 };
  });

  /** Keeps the window inside the viewport. */
  const clampPosition = useCallback((next) => {
    const node = windowRef.current;
    const width = node?.offsetWidth ?? 320;
    const height = node?.offsetHeight ?? 360;
    const maxX = Math.max(EDGE, window.innerWidth - width - EDGE);
    const maxY = Math.max(EDGE, window.innerHeight - height - EDGE);
    return {
      x: Math.min(Math.max(EDGE, next.x), maxX),
      y: Math.min(Math.max(EDGE, next.y), maxY),
    };
  }, []);

  // Focus the window when it opens so the keyboard works without stealing
  // keys from the page once focus moves elsewhere.
  useEffect(() => {
    if (!open) return undefined;
    const frame = window.requestAnimationFrame(() => {
      setPosition((current) => clampPosition(current));
      windowRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [open, clampPosition]);

  const handleDragStart = (event) => {
    if (event.button !== 0) return;
    event.preventDefault();
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: position.x,
      originY: position.y,
    };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const handleDragMove = (event) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    setPosition(
      clampPosition({
        x: drag.originX + (event.clientX - drag.startX),
        y: drag.originY + (event.clientY - drag.startY),
      }),
    );
  };

  const handleDragEnd = (event) => {
    if (dragRef.current?.pointerId !== event.pointerId) return;
    dragRef.current = null;
    event.currentTarget.releasePointerCapture?.(event.pointerId);
  };

  const reset = useCallback(() => {
    setTokens(["0"]);
    setSettled(false);
  }, []);

  const inputDigit = useCallback(
    (digit) => {
      if (settled) {
        setTokens([digit]);
        setSettled(false);
        return;
      }

      const last = tokens[tokens.length - 1];

      // Append to the number being typed, dropping a leading zero.
      if (!isOperator(last)) {
        const next = last === "0" ? digit : `${last}${digit}`;
        setTokens([...tokens.slice(0, -1), next]);
        return;
      }

      setTokens([...tokens, digit]);
    },
    [settled, tokens],
  );

  const inputDot = useCallback(() => {
    if (settled) {
      setTokens(["0."]);
      setSettled(false);
      return;
    }

    const last = tokens[tokens.length - 1];

    if (isOperator(last)) {
      setTokens([...tokens, "0."]);
      return;
    }

    if (!last.includes(".")) {
      setTokens([...tokens.slice(0, -1), `${last}.`]);
    }
  }, [settled, tokens]);

  const toggleSign = useCallback(() => {
    const last = tokens[tokens.length - 1];
    if (isOperator(last) || last === "0") return;
    setTokens([...tokens.slice(0, -1), negate(last)]);
  }, [tokens]);

  const applyPercent = useCallback(() => {
    const last = tokens[tokens.length - 1];
    if (isOperator(last)) return;
    const percent = parseToken(last);
    setTokens([
      ...tokens.slice(0, -1),
      formatNumber({ n: percent.n, d: percent.d * 100n }),
    ]);
  }, [tokens]);

  const backspace = useCallback(() => {
    if (settled) {
      setTokens(["0"]);
      setSettled(false);
      return;
    }

    const last = tokens[tokens.length - 1];

    // Delete the operator (or the whole last number when it is down to
    // a single character) instead of leaving a dangling token.
    if (isOperator(last) || last.length <= 1) {
      const next = tokens.slice(0, -1);
      setTokens(next.length > 0 ? next : ["0"]);
      return;
    }

    setTokens([...tokens.slice(0, -1), last.slice(0, -1)]);
  }, [settled, tokens]);

  const chooseOperator = useCallback(
    (operator) => {
      if (settled) {
        setTokens([tokens[tokens.length - 1], operator]);
        setSettled(false);
        return;
      }

      const last = tokens[tokens.length - 1];

      // A second operator press in a row swaps the operator.
      if (isOperator(last)) {
        setTokens([...tokens.slice(0, -1), operator]);
        return;
      }

      setTokens([...tokens, operator]);
    },
    [settled, tokens],
  );

  const equals = useCallback(() => {
    const result = evaluate(tokens);
    if (result === null) return;

    const formatted = formatNumber(result);

    setHistory((previous) => {
      historyId.current += 1;
      return [
        {
          id: historyId.current,
          expression: tokens.join(" "),
          result: formatted,
        },
        ...previous,
      ].slice(0, HISTORY_LIMIT);
    });

    setTokens([formatted]);
    setSettled(true);
  }, [tokens]);

  const recall = useCallback((result) => {
    setTokens([result]);
    setSettled(true);
    setShowHistory(false);
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    setShowHistory(false);
  }, []);

  const handleKeyDown = (event) => {
    const { key } = event;

    if (/^[0-9]$/.test(key)) {
      event.preventDefault();
      inputDigit(key);
      return;
    }

    switch (key) {
      case ".":
      case ",":
        event.preventDefault();
        inputDot();
        break;
      case "+":
        event.preventDefault();
        chooseOperator("+");
        break;
      case "-":
        event.preventDefault();
        chooseOperator("-");
        break;
      case "*":
      case "x":
      case "X":
        event.preventDefault();
        chooseOperator("×");
        break;
      case "/":
        event.preventDefault();
        chooseOperator("÷");
        break;
      case "%":
        event.preventDefault();
        applyPercent();
        break;
      case "Enter":
      case "=":
        event.preventDefault();
        equals();
        break;
      case "Backspace":
        event.preventDefault();
        backspace();
        break;
      case "c":
      case "C":
        event.preventDefault();
        reset();
        break;
      case "Escape":
        event.preventDefault();
        setOpen(false);
        break;
      default:
        break;
    }
  };

  const keys = [
    { label: "AC", variant: "danger", onClick: reset },
    {
      label: "⌫",
      variant: "danger",
      ariaLabel: "Backspace",
      onClick: backspace,
    },
    { label: "%", variant: "op", onClick: applyPercent },
    { label: "÷", variant: "op", onClick: () => chooseOperator("÷") },
    { label: "7", onClick: () => inputDigit("7") },
    { label: "8", onClick: () => inputDigit("8") },
    { label: "9", onClick: () => inputDigit("9") },
    { label: "×", variant: "op", onClick: () => chooseOperator("×") },
    { label: "4", onClick: () => inputDigit("4") },
    { label: "5", onClick: () => inputDigit("5") },
    { label: "6", onClick: () => inputDigit("6") },
    { label: "-", variant: "op", onClick: () => chooseOperator("-") },
    { label: "1", onClick: () => inputDigit("1") },
    { label: "2", onClick: () => inputDigit("2") },
    { label: "3", onClick: () => inputDigit("3") },
    { label: "+", variant: "op", onClick: () => chooseOperator("+") },
    { label: "±", ariaLabel: "Toggle sign", onClick: toggleSign },
    { label: "0", onClick: () => inputDigit("0") },
    { label: ".", ariaLabel: "Decimal point", onClick: inputDot },
    { label: "=", variant: "equals", onClick: equals },
  ];

  const last = tokens[tokens.length - 1];
  const value = isOperator(last) ? formatNumber(evaluate(tokens)) : last;
  // Keep the top line hidden for a bare number; show the full calculation as
  // soon as there is something to calculate, and "= " once it is settled.
  const expression =
    settled || tokens.length > 1
      ? `${tokens.join(" ")}${settled ? " =" : ""}`
      : "";
  const numericValue = Number(value);
  const words = Number.isFinite(numericValue) ? amountInWords(numericValue) : "";

  const trigger = (
    <button
      type="button"
      className="topbar-icon-btn"
      aria-label="Calculator"
      aria-haspopup="dialog"
      aria-expanded={open}
      title="Calculator"
      onClick={() => setOpen((current) => !current)}
    >
      <IconCalculator size={18} />
    </button>
  );

  if (!open) return trigger;

  const panel = (
    <div
      ref={windowRef}
      className="calculator-window"
      style={{ left: position.x, top: position.y }}
      role="dialog"
      aria-label="Calculator"
      tabIndex={-1}
      onKeyDown={handleKeyDown}
    >
      <div
        className="calculator-window-header"
        onPointerDown={handleDragStart}
        onPointerMove={handleDragMove}
        onPointerUp={handleDragEnd}
        onPointerCancel={handleDragEnd}
      >
        <span className="calculator-window-title">
          <IconCalculator size={15} />
          Calculator
        </span>
        <button
          type="button"
          className="calculator-window-close"
          aria-label="Close calculator"
          onPointerDown={(event) => event.stopPropagation()}
          onClick={() => setOpen(false)}
        >
          <IconClose size={14} />
        </button>
      </div>

      <div className="calculator-window-body">
        <div className="calculator">
          <div className="calculator-display">
            <span className="calculator-expression" title={expression}>
              {expression}
            </span>
            <span className="calculator-value" title={value}>
              {value}
            </span>
            {words && (
              <span className="calculator-words" title={words}>
                {words}
              </span>
            )}
          </div>

          <div className="calculator-keys">
            {keys.map((key) => (
              <button
                key={key.label}
                type="button"
                className={cx(
                  "calculator-key",
                  key.variant && `calculator-key-${key.variant}`,
                )}
                aria-label={key.ariaLabel || key.label}
                onClick={key.onClick}
              >
                {key.label}
              </button>
            ))}
          </div>

          {/* The history controls only appear once there is history to show. */}
          {history.length > 0 && (
            <div className="calculator-toolbar">
              {showHistory && (
                <button
                  type="button"
                  className="calculator-history-toggle calculator-history-clear"
                  onClick={clearHistory}
                >
                  <IconTrash size={13} />
                  Clear
                </button>
              )}

              <button
                type="button"
                className={cx(
                  "calculator-history-toggle calculator-history-button",
                  showHistory && "is-active",
                )}
                aria-expanded={showHistory}
                onClick={() => setShowHistory((shown) => !shown)}
              >
                <IconClock size={14} />
                History
                <span className="calculator-history-count">
                  {history.length}
                </span>
              </button>
            </div>
          )}

          {showHistory && history.length > 0 && (
            <ul className="calculator-history">
              {history.map((entry) => (
                <li key={entry.id}>
                  <button
                    type="button"
                    className="calculator-history-item"
                    title="Use this result"
                    onClick={() => recall(entry.result)}
                  >
                    <span className="calculator-history-expression">
                      {entry.expression}
                    </span>
                    <span className="calculator-history-result">
                      = {entry.result}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {trigger}
      {typeof document !== "undefined"
        ? createPortal(panel, document.body)
        : panel}
    </>
  );
};

export default Calculator;
