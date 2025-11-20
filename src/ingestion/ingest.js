const fs = require("fs");
const path = require("path");
const csv = require("csv-parser");
const xml2js = require("xml2js");
const parquet = require("parquetjs-lite");
const xlsx = require("xlsx");
const mongoose = require("mongoose");

const normalize = require("./helpers/normalize");
const detectFormat = require("./helpers/detectFormat");

// MongoDB Connect
mongoose.connect(process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/netwit", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

const Master = mongoose.model(
  "Master",
  new mongoose.Schema({}, { strict: false, timestamps: true })
);

async function ingestFile(fileName) {
  const filePath = path.join(__dirname, "..", "..", "raw_data", fileName);
  const format = detectFormat(fileName);

  let records = [];

  if (format === "csv") {
    await new Promise((resolve) => {
      fs.createReadStream(filePath)
        .pipe(csv())
        .on("data", (row) => records.push(row))
        .on("end", resolve);
    });
  } else if (format === "json") {
    const data = JSON.parse(fs.readFileSync(filePath));
    records = Array.isArray(data) ? data : [data];
  } else if (format === "xml") {
    const xmlData = fs.readFileSync(filePath, "utf8");
    records = await xml2js.parseStringPromise(xmlData).then((res) => {
      // attempt common structures
      if (res && res.root && res.root.record) return res.root.record;
      if (res && res.records && res.records.record) return res.records.record;
      return res && res.root ? res.root : [];
    });
  } else if (format === "parquet") {
    const reader = await parquet.ParquetReader.openFile(filePath);
    const cursor = reader.getCursor();
    let row;
    while ((row = await cursor.next())) {
      records.push(row);
    }
  } else if (format === "excel") {
    const workbook = xlsx.readFile(filePath);
    const sheetName = workbook.SheetNames[0];
    records = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);
  } else {
    console.log(`Skipping unsupported file: ${fileName}`);
    return;
  }

  records = records.map((r) => normalize(r, fileName));

  // Duplicate removal (by record_id)
  const unique = {};
  records.forEach((r) => (unique[r.record_id] = r));

  const finalData = Object.values(unique);

  if (finalData.length > 0) {
    await Master.insertMany(finalData);
  }

  console.log(`✔ Ingested: ${fileName} → ${finalData.length} records`);
}

async function main() {
  const rawDir = path.join(__dirname, "..", "..", "raw_data");
  const files = fs.existsSync(rawDir) ? fs.readdirSync(rawDir) : [];

  console.log("Starting ingestion...");
  for (const file of files) {
    try {
      await ingestFile(file);
    } catch (err) {
      console.error("Error ingesting", file, err.message);
    }
  }

  console.log("🎉 Ingestion Completed Successfully!");
  process.exit();
}

if (require.main === module) main();
module.exports = { ingestFile };
