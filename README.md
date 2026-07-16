# Solis: Autonomous Refund Agent & Observability Studio

Solis is a premium e-commerce refund validation support chatbot and real-time observability control panel. Built with Next.js (App Router), Prisma ORM, SQLite, and the Vercel AI SDK, it utilizes an autonomous LLM agent loop that dynamically calls database tools to validate refund eligibility rules against customer purchase history.

This project was built to showcase production-grade Next.js development patterns, custom styled UI components, secure backend APIs, and real-time data streaming for a **Next.js Developer Intern** position.

---

## 🚀 Key Features

### 1. Branded Solis Customer Chat Portal
- **Autonomous Agent Loop:** Uses the Vercel AI SDK with `gemini-3.1-flash-lite` (or GPT-4o-mini) to dynamically call database tools (`getCustomerOrders`, `getOrderDetails`, `processRefundDecision`) depending on customer conversation intent.
- **Timezone-Consistent Date Validation:** Injects dynamic Indian Standard Time (IST) system dates into the AI prompt to prevent timezone drift, ensuring order age calculations (30-day limits) are evaluated with absolute reliability.
- **E-Commerce Refund Policy Safeguards:** Enforces strict policy rules:
  1. Items delivered more than **30 days ago** are non-refundable.
  2. **Digital products** (`isDigital: true`) are strictly non-refundable.
  3. **Clearance products** (`isClearance: true`) are strictly non-refundable.
  4. Already refunded or denied orders are locked and cannot be modified.

### 2. Observability Studio & CRM Directory (`/admin`)
- **Credentials-Protected Gate:** Protected by login validation (using `admin@solis.com` / `admin123`).
- **Interactive Business Metrics:** Displays active chat conversations, total Prisma DB operations, business refund rate, and decision breakdown charts.
- **Click-to-Drill-Down Data Ledgers:** 
  - Clicking **Business Refund Rate** reveals the mathematical formula calculation alongside a listing of all refunded orders.
  - Clicking **Refund Decision Breakdown** reveals a tabbed data grid categorized into **Approved**, **Denied**, and **Delivered (Fulfilled)** order categories.
- **15-Profile CRM Directory:** Lists 15 seeded customer profiles, displaying active order lists, contextual status badges (**DELIVERED** or **UNDELIVERED**), and a detailed policy checkpoint checklist showing why each item is eligible or ineligible.
- **Custom React Select Components:** Avoids native, unstyled HTML select elements. Built fully styled, absolute-floating dropdown selects with hover states and chevron toggle animations.
- **Live Observability Stream:** Streams raw chatbot agent logs in real time, filterable by text search and dynamic chat session tokens.

### 3. Security & Code Robustness
- **API Endpoint Protection:** Secured `/api/logs` against unauthorized scraping. The API expects a Bearer token verification (`Authorization: Bearer solis-admin-secret-2026`) and returns `401 Unauthorized` for public queries.
- **Exception Guards:** Wrap incoming API request parsing (`req.json()`) inside try-catch blocks to prevent malformed payload server crashes.
- **Build Optimization:** Configured endpoints with `export const dynamic = 'force-dynamic'` to prevent Next.js build-time static page generation errors.

---

## 🛠️ Technology Stack

- **Framework:** Next.js (App Router, Tailwind CSS, Turbopack compiler)
- **AI Toolkit:** Vercel AI SDK (Core, Zod Schema tools, Model messages translation)
- **Database & ORM:** Prisma ORM with SQLite database
- **Icons & Visuals:** Lucide Icons & Custom SVG logo assets
- **Validation:** Zod schemas for input validation

---

## ⚙️ Installation & Setup

### 1. Clone & Install Dependencies
```bash
git clone <repository-url>
cd ai-refund-agent
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the root directory:
```env
# Database Path
DATABASE_URL="file:./dev.db"

# Gemini API Key (Preferred)
GEMINI_API_KEY="your-gemini-api-key-here"

# Fallback: OpenAI API Key (or OpenRouter key starting with sk-or-)
OPENAI_API_KEY="your-openai-api-key-here"
```

### 3. Initialize Database & Seed CRM Profiles
This command resets the SQLite database schema and seeds it with **15 clean customer profiles** containing diverse test orders (clearance, digital, expired, refunded, and undelivered items):
```bash
npm run seed
```

### 4. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) for the customer portal and [http://localhost:3000/admin](http://localhost:3000/admin) for the Observability Studio.

### 5. Build for Production
Confirm compiling correctness:
```bash
npm run build
```

---

## 📂 Core Directory Structure

```
├── prisma/
│   ├── schema.prisma   # SQLite Database Schema (Customer, Order, AgentLog)
│   └── seed.ts         # Database reset & 15 CRM profiles seeder script
├── src/
│   ├── app/
│   │   ├── admin/      # Observability Studio panel frontend (/admin)
│   │   ├── api/
│   │   │   ├── chat/   # Chatbot agent loop tool executions (/api/chat)
│   │   │   └── logs/   # Secured statistics & CRM endpoints (/api/logs)
│   │   ├── icon.svg    # Solis tab favicon asset
│   │   ├── layout.tsx  # Next.js Root Layout (Title: Solis)
│   │   └── page.tsx    # Customer Support Interface (/)
│   └── lib/
│       └── prisma.ts   # Prisma client instantiation
```
