# Samiti Portal — Enterprise Financial Record Management

> **Production-grade, multi-tenant financial record and ledger management application replacing fragile spreadsheet workflows for community committees.**

[![React](https://img.shields.io/badge/React-19-20232A?style=flat-square&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-Bundler-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL_%2B_RLS-3ECF8E?style=flat-square&logo=supabase&logoColor=white)](https://supabase.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![AG Grid](https://img.shields.io/badge/AG_Grid-High_Performance-E0234E?style=flat-square)](https://www.ag-grid.com/)

---

## 📌 Problem & Context

Community-based committees and financial committees (*Samitis*) traditionally rely on manual, error-prone desktop spreadsheets (`.xls`/`.xlsx`) to track membership contributions, multi-year savings balances, loan disbursements, repayments, interest accruals, and dividend bonuses. 

These legacy workflows suffer from:
* **Zero data integrity & accidental overwrites** across distributed Excel sheets.
* **No concurrency control or role-based access** — anyone with the file can alter ledger entries.
* **Complex legacy encoding barriers** — data frequently typed in non-standard Hindi fonts (e.g., Kruti Dev) that break modern search and indexing.
* **Absence of verifiable audit trails** across fiscal years.

**Samiti Portal** solves these challenges by providing a secure, cloud-backed web application built on **React 19, TypeScript, and Supabase (PostgreSQL with Row-Level Security)**, offering high-performance tabular financial data management, real-time validations, and native bilingual localization.

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    REACT 19 FRONTEND                        │
│  - AG-Grid Virtualized Data Tables (Instant sorting/filter) │
│  - Framer Motion Fluid UX & Responsive Sidebar Navigation   │
│  - Bilingual i18n Localization Engine (Hindi / English)     │
│  - Zustand State Store + Dexie IndexedDB Local Cache        │
└─────────────────────────────────────────────────────────────┘
                              │
                    HTTPS / WebSocket
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                 SUPABASE PLATFORM ENGINE                    │
│  - Supabase Auth (JWT-based session authentication)         │
│  - PostgreSQL Relational Core with Foreign Key Cascades     │
│  - Row-Level Security (RLS) enforcing RBAC Roles            │
│    [ Admin (Read/Write) | Manager (Write) | Viewer (Read) ] │
└─────────────────────────────────────────────────────────────┘
                              │
                    Data Pipelines & ETL
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                 DATA MIGRATION SUBSYSTEM                    │
│  - Python & Node.js Spreadsheet Ingestion Scripts           │
│  - Custom Kruti-Dev to Unicode Transliteration Engine       │
│  - Staged JSON Verification & Automated Schema Upserts      │
└─────────────────────────────────────────────────────────────┘
```

---

## ✨ Core Features & Technical Capabilities

### 1. Robust Fiscal Year & Member Management
* **Multi-Year Support:** Seamless transition across fiscal calendar years (e.g., `2024-2025`, `2025-2026`) with historical ledger immutability.
* **Member Profiling:** Unique membership identifiers, contact records, joining dates, and dual-script naming (Hindi + English).

### 2. Double-Entry Style Ledgers & Loan Calculations
* **Monthly Ledgers:** Records monthly deposits, membership fees, contribution returns, loan installments, penalty/late fees, and grand totals.
* **Loan Lifecycle Engine:** Tracks principal disbursements, repayment schedules, interest accrual algorithms, and remaining liabilities.
* **Yearly Balance Summaries:** Automated roll-ups of opening balance, cumulative deposits, bonus/dividend distributions, and final net balance.

### 3. High-Performance AG-Grid UI
* Handles hundreds of concurrent member financial records with zero UI lag via virtualized DOM rendering.
* Column grouping, floating filters, CSV/Excel export, and instant inline status indicators.

### 4. Bilingual Localization (Hindi & English)
* Full support for Hindi and English interfaces powered by `i18next`.
* In-app transliteration helpers for legacy fonts and Unicode script conversion.

### 5. Enterprise Security & Access Control
* **Row-Level Security (RLS):** Database policies guarantee that viewers cannot manipulate ledger records.
* **Strict Role Hierarchy:** `admin`, `manager`, and `viewer` permissions authenticated via Supabase JWTs.

---

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Frontend Framework** | React 19 + TypeScript | Type-safe declarative UI components |
| **Build & Tooling** | Vite 8 + Babel React Compiler | Sub-second HMR and optimized production bundles |
| **Grid & Tables** | AG-Grid React 35 | Enterprise-grade virtualized financial data grids |
| **Styling** | Tailwind CSS v4 | High-contrast, clean modern design system |
| **Database & Auth** | Supabase (PostgreSQL 15) | Relational persistence, Auth JWTs, and RLS |
| **State & Cache** | Zustand + Dexie (IndexedDB) | Global application state and client-side offline cache |
| **Localization** | i18next + react-i18next | Seamless runtime switching between Hindi and English |
| **Testing** | Vitest + Testing Library | Unit tests for calculation engines and balance logic |

---

## 📂 Repository Structure

```
SAMITI_PORTAL/
├── scripts/                    # Migration & ingestion pipelines
│   ├── migrate.cjs             # Excel-to-JSON parser
│   └── upload.cjs              # Staged JSON Supabase upsert tool
├── src/
│   ├── components/             # Reusable UI cards, modals, selectors
│   ├── hooks/                  # Custom lifecycle & modal hooks
│   ├── layouts/                # App layout, header, navigation shell
│   ├── lib/
│   │   ├── calculations/       # Financial formulas (balance, bonus, loans)
│   │   ├── migration/          # Kruti Dev font to Unicode converter
│   │   └── supabase.ts         # Supabase client singleton
│   ├── pages/                  # Dashboard, Yearly, Monthly, Loans, Members
│   ├── store/                  # Zustand authentication & state slices
│   └── translations/           # Hindi & English i18n locales
├── supabase_schema.sql         # Complete PostgreSQL DDL with RLS policies
└── tailwind.config.js          # Tailwind styling configuration
```

---

## 🚀 Getting Started

### Prerequisites
* Node.js 18+ and npm
* A Supabase project (or local Supabase CLI instance)

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/DIVYANSHU178/SAMITI_PORTAL.git
cd SAMITI_PORTAL
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the root directory:
```env
VITE_SUPABASE_URL=https://your-supabase-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### 3. Database Initialization
Execute `supabase_schema.sql` inside your Supabase project's SQL Editor to instantiate the schema, indexes, and Row-Level Security policies.

### 4. Run Development Server
```bash
npm run dev
```

---

## 🧪 Testing

Run automated tests for financial calculations and balance equations:
```bash
npm run test
```

---

## 📄 License
This project is developed for organizational management and private community deployment.
