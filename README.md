# Policy Management API (Node.js + MongoDB)

Imports XLSX/XLS/CSV rows into six MongoDB collections using a **Worker Thread**:
`agents`, `users`, `useraccounts`, `lobs`, `carriers`, and `policies`.

## Requirements
- Node.js 18+
- MongoDB running locally or a MongoDB Atlas connection string

## Setup
```bash
npm install
cp .env.example .env
# Set MONGODB_URI in .env
npm run dev
```

## APIs

### 1. Upload spreadsheet
`POST /api/upload`

Use `multipart/form-data` with file field name **file**. Supported: `.xlsx`, `.xls`, `.csv`.
The HTTP request delegates parsing and database writes to `src/workers/import.worker.js`.
The worker returns row-level errors (up to 100) and imported/skipped counts.

### 2. Search policies by username
`GET /api/policies/search?username=john`

`username` currently matches an exact user first name (case-insensitive) or email address.
If your assessment defines username differently, adjust the search criteria in `policy.routes.js`.

### 3. Aggregate policies by user
`GET /api/policies/aggregated-by-user`

Returns one record per user with policy count and an array of their policy numbers/dates and related IDs.

### Health
`GET /health`

## Spreadsheet header mapping
Header matching ignores spaces, underscores, and letter case. The importer recognizes common variants:

| Collection / field | Accepted headers |
|---|---|
| Agent.agentName | Agent Name, Agent, agentName |
| User.firstName | first name, firstName, User First Name, username |
| User.dob | DOB, Date of Birth, dob |
| User.address | address, User Address |
| User.phoneNumber | phone number, phoneNumber, Phone |
| User.state | state, State |
| User.zipCode | zip code, zipCode, Zip |
| User.email | email, Email Address |
| User.gender | gender, Gender |
| User.userType | userType, user type, User Type |
| UserAccount.accountName | Account Name, accountName |
| Lob.categoryName | category_name, Policy Category(LOB), LOB, Category Name |
| Carrier.companyName | company_name, Policy Carrier, Carrier, Company Name |
| Policy.policyNumber | policy number, policyNumber, Policy No |
| Policy.policyStartDate | policy start date, policyStartDate, start date |
| Policy.policyEndDate | policy end date, policyEndDate, end date |

## Design notes / assumptions
- The source is assumed to be a flattened spreadsheet: one policy per row, with user/agent/account/LOB/carrier details repeated as needed.
- A policy number is treated as the unique policy key. Re-uploading a policy updates its details instead of creating a duplicate.
- Users are matched by email when available; otherwise by first name + phone number. If your sheet has a stable user ID, use it as the upsert key instead.
- Agent, account, LOB and carrier are upserted by their displayed names.
- Policy references store MongoDB ObjectIds, not raw collection IDs from the spreadsheet. If the sample uses pre-existing collection IDs, map those IDs explicitly before import.
- For production, add authentication/authorization, rate limiting, import job tracking, file scanning, stricter schema validation, and transactional/bulk-write handling as appropriate.
- Upload response waits for the worker to finish. For very large files, use a job queue/status endpoint instead of keeping the HTTP request open.
