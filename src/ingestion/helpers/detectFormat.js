const path = require("path");
module.exports = function detectFormat(fileName) {
  const ext = path.extname(fileName).toLowerCase();
  if (ext === ".csv") return "csv";
  if (ext === ".json" || ext === ".jsonl") return "json";
  if (ext === ".xml") return "xml";
  if (ext === ".parquet") return "parquet";
  if (ext === ".xlsx" || ext === ".xls") return "excel";
  return "unknown";
};