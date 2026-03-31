# GDGC Event Entry System 🎫

A professional, cyberpunk-themed QR/Barcode scanning system built for event check-ins. This project uses a lightweight HTML/JS frontend and a Google Apps Script backend to manage attendance directly in a Google Spreadsheet.

## 🚀 Features

- **Real-time Validation**: Instantly checks ticket status against a Google Sheet.
- **Multi-Format Support**: Scans QR codes and various barcode formats (Code 128, EAN, etc.).
- **Local Caching**: Loads ticket data locally for faster validation and reduced API calls.
- **Auto-Sync**: Automatically updates the spreadsheet with "USED" status and timestamps (IST).
- **Cyberpunk UI**: High-fidelity, neon-themed interface with dynamic animations and sound-ready states.

---

## 🛠️ Setup Instructions

### 1. Google Spreadsheet Configuration
1. Create a new Google Spreadsheet.
2. Rename a sheet (tab) to exactly `Form Responses 1` (or your preferred name).
3. Ensure the first row contains the following headers (order doesn't matter, but names must match):
   - `Full Name`
   - `Email`
   - `Ticket_ID`
   - `Status`
   - `Scan Time`
   - `T-Shirt Size` (Optional)

### 2. Google Apps Script Backend
1. In your spreadsheet, go to **Extensions** > **Apps Script**.
2. Copy the contents of `qrscaner/backend_script.gs` into the script editor.
3. Replace the `SHEET_ID` constant with your actual Spreadsheet ID (found in the URL).
4. **Deploy the script**:
   - Click **Deploy** > **New Deployment**.
   - Select **Web App**.
   - Description: `GDGC Scanner API`.
   - Execute as: `Me`.
   - **Who has access: Anyone**. (Critical for CORS).
5. Copy the **Web App URL** provided after deployment.

### 3. Frontend Configuration
1. Open `qrscaner/scanner.html`.
2. Locate the `API_URL` constant (around line 440).
3. Replace the placeholder URL with your **Web App URL** from the previous step.

---

## 🖥️ Usage

1. **Login**: Access the system via `index.html`.
   - **Default Username**: `GDGC`
   - **Default Password**: `gdgc@2026`
2. **Scanning**:
   - Allow camera access when prompted.
   - Point the camera at a QR code or Barcode.
   - If valid, the system will show the attendee details and sync with the sheet.
   - Click **DONE** to scan the next attendee.
3. **Troubleshooting**:
   - **CORS Error**: Ensure the Apps Script is deployed for **"Anyone"**.
   - **Camera Error**: Ensure you are using `HTTPS` (or `localhost`/`127.0.0.1`) as browsers block camera access on insecure origins.

---

## 📂 Project Structure

```text
├── qrscaner/
│   ├── index.html          # Cyberpunk Login Page
│   ├── scanner.html        # QR/Barcode Scanner Interface
│   └── backend_script.gs   # Google Apps Script Backend
└── Backend/                # (Optional) Node.js Notes Backend
```

## 🔒 Security Note
The client-side login is a basic protection layer. For production use, consider integrating a robust authentication provider.

---
*Built for GDGC Deploy Workshop*
# QrEntrySystem
