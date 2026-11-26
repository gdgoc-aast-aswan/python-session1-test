# Python From Zero — Session 1 Exam

Production-ready, mobile-first exam web application for university students taking **"Python From Zero — Session 1 Exam"** hosted by **GDGoC AAST Aswan — Data Science**.

- **Frontend**: Vite + React + Tailwind CSS (Static site hosted on GitHub Pages)
- **Backend**: Google Apps Script Web App (Grades submissions and stores data in Google Sheets)
- **Python Runtime**: Pyodide v0.26.4 in a dedicated Web Worker (isolated sandboxed execution with a 5s timeout)
- **Security**: Complete server-side grading; zero answer keys or model solutions in the frontend bundle.

---

## 🚀 Step-by-Step Deployment Instructions

### 1. Google Sheets & Apps Script Setup

1. Open [Google Sheets](https://sheets.new) and create a new spreadsheet named:
   `GDGoC AAST Aswan - Python Session 1 Exam`
2. In the top menu, navigate to **Extensions > Apps Script**.
3. In the Apps Script editor:
   - Rename `Code.gs` and paste the contents of `apps-script/Code.gs`.
   - Click the **+** button next to Files, choose **Script**, name it `AnswerKey`, and paste the contents of `apps-script/AnswerKey.gs`.
4. In the toolbar, select the `setup` function from the dropdown and click **Run**.
   - Grant the required permissions.
   - This creates the `Attempts` and `Results` sheets with formatted header rows.

### 2. Deploying the Apps Script Web App

1. In the Apps Script editor, click **Deploy > New deployment** (or **Deploy > Manage deployments > Edit > New version** if updating).
2. Click the gear icon next to "Select type" and choose **Web app**.
3. Configure the settings:
   - **Description**: `Session 1 Exam API v2 (Hardened for Concurrency)`
   - **Execute as**: **Me (your Google account)**
   - **Who has access**: **Anyone** *(Crucial: must be "Anyone" so university students do not encounter Google sign-in)*
4. Click **Deploy**, then copy the generated **Web app URL** (`https://script.google.com/macros/s/.../exec`).

> ⚠️ **IMPORTANT FOR UPDATES & EXAM DAY**:
> - Whenever `apps-script/Code.gs` is modified, you **MUST** deploy a **New Version** (`Deploy > Manage deployments > Edit > Version: New version > Deploy`). Google Apps Script web apps do NOT serve changes to `Code.gs` until a new version is explicitly published!
> - Run the `setup()` function from the Apps Script editor once after updating `Code.gs`. It is safe to re-run on existing spreadsheets: it ensures all 9 columns and applies whole-column Plain Text (`@`) formatting.
> - Ensure all old test rows (e.g. from `selfTest` or load tests) are cleared from `Attempts` and `Results` before students begin the real exam. Run `cleanupLoadTest()` from `apps-script/LoadTestCleanup.gs` or manually remove test rows.

### 3. Local Configuration & Environment

1. In the project root, create a `.env` file based on `.env.example`:
   ```bash
   cp .env.example .env
   ```
2. Paste your Google Apps Script Web App URL into `.env`:
   ```env
   VITE_SCRIPT_URL=https://script.google.com/macros/s/AKfycb.../exec
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```

*(Note: In development mode, if `VITE_SCRIPT_URL` is empty, a DEV-only mock activates automatically to allow full UI testing without network calls).*

### 4. Organizer Guide: How to Reset a Student

If a student encounters a technical emergency or needs their attempt reset:
1. Open the Google Sheet.
2. Switch to the **Attempts** sheet.
3. Locate the student's row by their `RegistrationID` or `Name`.
4. Delete the entire row.
5. The student can now re-register with that ID.

---

## 🌐 Deploying Frontend to GitHub Pages

Follow these exact steps to publish the exam frontend onto GitHub Pages:

### Step 1: Create a GitHub Repository & Push Code
1. On GitHub, create a new repository (e.g., `python-session1-exam`).
2. In your local terminal, add the remote and push your code:
   ```bash
   git remote add origin https://github.com/<your-username>/<your-repo-name>.git
   git branch -M main
   git add .
   git commit -m "feat: complete production-ready Python Session 1 Exam"
   git push -u origin main
   ```

> ⚠️ **CRITICAL SECURITY WARNING**:
> The `apps-script/` directory and `AnswerKey.txt` are strictly ignored by `.gitignore`. **NEVER** force-add or commit `apps-script/` or any answer files to Git. The GitHub repository and public GitHub Pages site must remain 100% free of answers and server keys.

### Step 2: Configure the Secret in GitHub Repository
1. On GitHub, go to your repository **Settings > Secrets and variables > Actions**.
2. Click **New repository secret** (or New repository variable):
   - **Name**: `VITE_SCRIPT_URL`
   - **Value**: Your Google Apps Script Web App URL (`https://script.google.com/macros/s/.../exec`)
3. Click **Add secret**.

### Step 3: Enable GitHub Pages with GitHub Actions
1. In your GitHub repository, go to **Settings > Pages**.
2. Under **Build and deployment > Source**, select:
   **GitHub Actions** (do NOT choose "Deploy from a branch").
3. Go to the **Actions** tab in your repository:
   - The workflow `Deploy to GitHub Pages` runs automatically on push.
   - Once completed (takes ~1 minute), your site URL will be displayed:
     `https://<your-username>.github.io/<your-repo-name>/`

---

## 🧪 Backend Test Checklist (Post-Deployment Verification)

Follow these 6 steps by hand after deploying the Web App to confirm backend integrity:

1. **Register a new ID**:
   - Open the web app, enter a new ID (e.g., `21100999`), and click "Continue to Exam".
   - **Expected**: Accepted. A token is received and a row is appended to `Attempts` with status `STARTED`.
2. **Register the same ID from another browser / Incognito**:
   - Open a private/incognito window, go to the site, and try registering with `21100999`.
   - **Expected**: Rejected with friendly alert: *"This Registration ID has already been used. Each student can take the exam once. Contact the organizers if this is a mistake."*
3. **Refresh mid-exam on the same browser**:
   - In the original browser window from step 1, refresh the page.
   - **Expected**: Resumes exam automatically with previously saved answers and questions intact.
4. **Submit the exam**:
   - Fill in answers and click "Submit Exam".
   - **Expected**: Submission succeeds. A new row is appended to `Results` containing student details, MCQ score (/15), Code score (/5), Total (/20), individual answers, and code outputs.
5. **Attempt double submission**:
   - Attempt to resubmit or click retry.
   - **Expected**: In-flight locking and server-side state prevent duplicate rows.
6. **Register the same ID after submission**:
   - Try registering `21100999` again.
   - **Expected**: Rejected immediately with status `SUBMITTED`.

---

## 🎨 Color Palette & Lint Rules

Strictly adheres to the 8 approved GDG colors and opacities:
- Primary Blue `#1A73E8`
- Dark Blue `#113285`
- Red `#EA4335`
- Yellow `#FBBC04`
- Green `#34A853`
- Light Blue `#8AB4F8`
- Dark Gray `#202124`
- White `#FFFFFF`

### Automated Build Checks
- `npm run check:tokens`: Scans source files to ban arbitrary hex colors or forbidden Tailwind color utilities.
- `npm run check:security`: Confirms zero answer keys, secrets, or model solutions appear in `dist/`.
- `npm run test:solutions`: Executes all 5 model solutions against Pyodide 0.26.4 in Node.
- `npm run build`: Executes all checks, builds the production bundle, and validates the output.
