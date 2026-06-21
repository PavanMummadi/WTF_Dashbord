const { categorize } = require("./categorize");

function splitCsvLine(line) {
  const cells = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === "," && !inQuotes) {
      cells.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  cells.push(cur.trim());
  return cells;
}

function normalizeDate(raw) {
  const trimmed = raw.trim();
  const isoMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) return trimmed.slice(0, 10);

  const usMatch = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})$/);
  if (usMatch) {
    let [, m, d, y] = usMatch;
    if (y.length === 2) y = `20${y}`;
    return `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
  }

  const parsed = new Date(trimmed);
  if (!isNaN(parsed.getTime())) {
    return parsed.toISOString().slice(0, 10);
  }
  return null;
}

function parseCsv(text) {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    throw new Error("CSV file is empty");
  }

  const header = splitCsvLine(lines[0]).map((h) => h.toLowerCase());
  const dateIdx = header.findIndex((h) => h.includes("date"));
  const descIdx = header.findIndex((h) => h.includes("desc") || h.includes("merchant") || h.includes("memo"));
  const amountIdx = header.findIndex((h) => h.includes("amount") || h.includes("value"));

  if (dateIdx === -1 || descIdx === -1 || amountIdx === -1) {
    throw new Error(
      "CSV must have columns for date, description, and amount (header row required)"
    );
  }

  const transactions = [];
  const errors = [];

  for (let i = 1; i < lines.length; i++) {
    const cells = splitCsvLine(lines[i]);
    if (cells.length < header.length) continue;

    const date = normalizeDate(cells[dateIdx] || "");
    const description = (cells[descIdx] || "").trim();
    const amount = parseFloat((cells[amountIdx] || "").replace(/[^0-9.-]/g, ""));

    if (!date || !description || isNaN(amount)) {
      errors.push(`Row ${i + 1}: could not parse "${lines[i]}"`);
      continue;
    }

    transactions.push({
      date,
      description,
      amount,
      category: categorize(description, amount),
    });
  }

  if (transactions.length === 0) {
    throw new Error("No valid transaction rows found in CSV");
  }

  return { transactions, errors };
}

module.exports = { parseCsv };
