import JsBarcode from "jsbarcode";

export function generateBarcode128(pomNo) {
  if (!pomNo || !pomNo.trim()) {
    throw new Error("POM number cannot be empty.");
  }

  // Create an off-screen canvas
  const canvas = document.createElement("canvas");

  JsBarcode(canvas, pomNo, {
    format: "CODE128",
    width: 2,
    height: 50,
    margin: 0,
    displayValue: false,
  });

  // Returns: data:image/png;base64,...
  return canvas.toDataURL("image/png");
}

export function truncateString(value, maxLength = 50) {
  if (!value || value.length <= maxLength) return value;

  const availableLength = maxLength - 3;
  const firstLength = Math.ceil(availableLength / 2);
  const lastLength = Math.floor(availableLength / 2);

  return value.slice(0, firstLength) + "..." + value.slice(-lastLength);
}

export function toRound(value, dec = 2) {
  const num = Number(value);
  
  return Number.isFinite(num) ? num.toFixed(dec) : (0).toFixed(dec);
}