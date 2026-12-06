const { parentPort, workerData } = require("worker_threads");
const mongoose = require("mongoose");
const XLSX = require("xlsx");
const fs = require("fs");
const path = require("path");

function clean(value) {
  if (value === undefined || value === null) return "";
  return String(value).trim();
}
function normalizeKey(value) {
  return String(value || "").toLowerCase().replace(/[^a-z0-9]/g, "");
}
function get(row, aliases) {
  const keys = Object.keys(row);
  for (const alias of aliases) {
    const match = keys.find(key => normalizeKey(key) === normalizeKey(alias));
    if (match && row[match] !== undefined && row[match] !== null && clean(row[match]) !== "") return row[match];
  }
  return "";
}
function parseDate(value) {
  if (!value) return undefined;
  if (value instanceof Date && !Number.isNaN(value.getTime())) return value;
  if (typeof value === "number") {
    const parsed = XLSX.SSF.parse_date_code(value);
    if (parsed) return new Date(Date.UTC(parsed.y, parsed.m - 1, parsed.d));
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}
async function upsert(Model, filter, update) {
  return Model.findOneAndUpdate(filter, { $set: update }, { upsert: true, new: true, setDefaultsOnInsert: true });
}
async function run() {
  await mongoose.connect(workerData.mongoUri);
  const ext = path.extname(workerData.filePath).toLowerCase();
  let rows;
  if (ext === ".csv") {
    const { parse } = require("csv-parse/sync");
    const csv = fs.readFileSync(workerData.filePath, "utf8");
    rows = parse(csv, { columns: true, skip_empty_lines: true, bom: true, trim: true });
  } else {
    const workbook = XLSX.readFile(workerData.filePath, { cellDates: true });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    rows = XLSX.utils.sheet_to_json(sheet, { defval: "" });
  }
  if (!rows.length) throw new Error("The uploaded file has no data rows.");

  const Agent = require("../models/Agent");
  const User = require("../models/User");
  const UserAccount = require("../models/UserAccount");
  const Lob = require("../models/Lob");
  const Carrier = require("../models/Carrier");
  const Policy = require("../models/Policy");

  let imported = 0, skipped = 0;
  const errors = [];
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    try {
      const agentName = clean(get(row, ["Agent Name", "Agent", "agentName"]));
      const firstName = clean(get(row, ["first name", "firstName", "User First Name", "username"]));
      const policyNumber = clean(get(row, ["policy number", "policyNumber", "Policy No"]));
      const accountName = clean(get(row, ["Account Name", "accountName"]));
      const categoryName = clean(get(row, ["category_name", "Policy Category(LOB)", "LOB", "Category Name"]));
      const companyName = clean(get(row, ["company_name", "Policy Carrier", "Carrier", "Company Name"]));

      if (!firstName || !policyNumber) {
        skipped++;
        errors.push({ row: i + 2, message: "Missing required first name or policy number." });
        continue;
      }

      const userData = {
        firstName,
        dob: parseDate(get(row, ["DOB", "Date of Birth", "dob"])),
        address: clean(get(row, ["address", "User Address"])),
        phoneNumber: clean(get(row, ["phone number", "phoneNumber", "Phone"])),
        state: clean(get(row, ["state", "State"])),
        zipCode: clean(get(row, ["zip code", "zipCode", "Zip"])),
        email: clean(get(row, ["email", "Email Address"])).toLowerCase(),
        gender: clean(get(row, ["gender", "Gender"])),
        userType: clean(get(row, ["userType", "user type", "User Type"]))
      };
      const userFilter = userData.email ? { email: userData.email } : {
        firstName: userData.firstName,
        phoneNumber: userData.phoneNumber
      };
      const user = await upsert(User, userFilter, userData);

      let agent;
      if (agentName) agent = await upsert(Agent, { agentName }, { agentName });
      let account;
      if (accountName) account = await upsert(UserAccount, { accountName }, { accountName });
      let lob;
      if (categoryName) lob = await upsert(Lob, { categoryName }, { categoryName });
      let carrier;
      if (companyName) carrier = await upsert(Carrier, { companyName }, { companyName });

      const policyData = {
        policyNumber,
        policyStartDate: parseDate(get(row, ["policy start date", "policyStartDate", "start date"])),
        policyEndDate: parseDate(get(row, ["policy end date", "policyEndDate", "end date"])),
        userId: user._id,
        ...(agent && { agentId: agent._id }),
        ...(account && { accountId: account._id }),
        ...(lob && { lobId: lob._id }),
        ...(carrier && { carrierId: carrier._id })
      };
      await upsert(Policy, { policyNumber }, policyData);
      imported++;
    } catch (error) {
      skipped++;
      errors.push({ row: i + 2, message: error.message });
    }
  }
  await mongoose.disconnect();
  return { success: true, message: "Import completed.", totalRows: rows.length, imported, skipped, errors: errors.slice(0, 100) };
}

run().then(result => parentPort.postMessage(result)).catch(async error => {
  try { await mongoose.disconnect(); } catch (_) {}
  parentPort.postMessage({ success: false, message: error.message });
});
