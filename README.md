<div align="center">

# 🏭 WIS Sheet Generator

**An AI-powered full-stack application that converts machine manual PDFs into structured Work Instruction Sheet Excel files**

<img src="https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB"/>
<img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white"/>
<img src="https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white"/>
<img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white"/>
<img src="https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white"/>

<br/>

<img src="https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white"/>
<img src="https://img.shields.io/badge/Redis-DC382D?style=for-the-badge&logo=redis&logoColor=white"/>
<img src="https://img.shields.io/badge/BullMQ-FF0000?style=for-the-badge"/>
<img src="https://img.shields.io/badge/Gemini_AI-4285F4?style=for-the-badge&logo=google&logoColor=white"/>
<img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white"/>

<br/>

![Input](https://img.shields.io/badge/Input-Machine_Manual_PDF-blue?style=flat)
![Output](https://img.shields.io/badge/Output-WIS_Excel_File-green?style=flat)
![Queue](https://img.shields.io/badge/Queue-BullMQ_%2B_Redis-red?style=flat)
![License](https://img.shields.io/badge/License-MIT-brightgreen?style=flat)

<br/>

> **Upload a machine manual PDF + a sample WIS template → AI extracts and structures content → download a ready-to-use Work Instruction Sheet Excel file.**

</div>

---

## 📑 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [System Architecture](#-system-architecture)
- [Generation Pipeline](#-generation-pipeline)
- [API Endpoints](#-api-endpoints)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [Future Improvements](#-future-improvements)
- [Author](#-author)

---

## 📖 Overview

**WIS Sheet Generator** is a full-stack AI-powered application built for industrial and manufacturing use cases. Users upload a **machine manual PDF** alongside a **sample WIS (Work Instruction Sheet) template** — the system uses a Large Language Model to parse, understand, and extract structured content from the manual, then outputs a properly formatted **Excel WIS file** that mirrors the original template's column structure.

The backend uses **BullMQ + Redis** for asynchronous job queuing, allowing long-running AI generation tasks to run in the background while the frontend polls for real-time progress updates. All job metadata and results are persisted in **MongoDB**.

---

## ✨ Features

| Feature | Description |
|---|---|
| 📄 Dual PDF Upload | Upload a machine manual PDF and a sample WIS template together |
| 🤖 AI-Powered Extraction | LLM reads and understands the manual content |
| 📊 Excel Output | Generates a structured WIS Excel file preserving template column structure |
| 🌐 Bilingual Output | Inline English / Hindi translation in generated WIS entries |
| ⚙️ Async Job Queue | BullMQ + Redis handles long-running generation tasks in the background |
| 📡 Real-Time Progress | Frontend polls `/api/status/:id` for live stage and progress updates |
| 🗄️ MongoDB Persistence | All job records and results stored in MongoDB |
| 📥 One-Click Download | Generated WIS file available via direct download endpoint |
| 🎨 Modern UI | React 19 + Vite + TypeScript + Tailwind CSS frontend |
| 🔀 Mock Mode | Frontend includes built-in mock API for development without backend |

---

## 🛠 Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, TypeScript, Vite, Tailwind CSS |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB, Mongoose |
| **Job Queue** | BullMQ, Redis |
| **AI / LLM** | Google Gemini API |
| **File Processing** | Multer (PDF upload), PDF parsing, ExcelJS (XLSX output) |

---

## 📁 Project Structure

```bash
WIS_Sheet_Generator/
│
├── frontend/                         # React 19 + Vite + TypeScript + Tailwind
│   ├── src/
│   │   ├── components/               # UI components
│   │   ├── services/
│   │   │   └── api.ts                # API service — toggle USE_MOCKS here
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── vite.config.ts
│   └── package.json
│
├── backend/                          # Node + Express + MongoDB + BullMQ
│   ├── queue/
│   │   └── worker.js                 # BullMQ worker — runs AI generation pipeline
│   ├── routes/                       # Express route handlers
│   ├── models/                       # Mongoose schemas
│   ├── uploads/                      # Temporary uploaded PDF storage
│   ├── outputs/                      # Generated Excel files
│   ├── server.js                     # Express server entry point
│   ├── .env.example
│   └── package.json
│
└── README.md
```

---

## 🏗 System Architecture

```mermaid
flowchart TD
    U[👤 User] --> FE[⚛️ React Frontend\nReact 19 + Vite + TypeScript]
    FE -->|POST multipart PDF| API[🚀 Express.js Server]
    API -->|Store files| UP[📁 Uploads Directory]
    API -->|Save job record| DB[(🗄️ MongoDB)]
    API -->|Enqueue job| Q[📋 BullMQ Queue\nRedis-backed]
    Q --> W[⚙️ BullMQ Worker]
    W -->|Parse PDF| P[📄 PDF Parser]
    P -->|Send content| AI[🤖 Gemini AI LLM]
    AI -->|Structured WIS data| XL[📊 Excel Generator\nExcelJS]
    XL -->|Save .xlsx| OUT[📁 Outputs Directory]
    OUT -->|Update job status| DB
    FE -->|Poll GET /status/:id| API
    API -->|progress + stage| FE
    FE -->|GET /download/:id| API
    API -->|Stream Excel file| FE
```

---

## 🔄 Generation Pipeline

```mermaid
flowchart TD
    A[📤 Upload Manual PDF + WIS Template] --> B[📦 Multer — Store Files]
    B --> C[🗄️ Create Job Record in MongoDB]
    C --> D[📋 Enqueue Job in BullMQ]
    D --> E[⚙️ Worker Picks Up Job]
    E --> F[📄 Parse Machine Manual PDF]
    F --> G[🤖 Send Content to Gemini AI]
    G --> H[📋 AI Extracts WIS Entries\nEnglish + Hindi inline]
    H --> I[📊 Generate Excel — Match Template Columns]
    I --> J[💾 Save .xlsx to Outputs]
    J --> K[✅ Update Job Status → Complete]
    K --> L[📥 User Downloads WIS Excel]
```

---

## 📡 API Endpoints

| Method | Endpoint | Payload | Response | Description |
|---|---|---|---|---|
| `POST` | `/api/upload` | `multipart: manual, wis` | `{ uploadId }` | Upload both PDFs and create a job record |
| `POST` | `/api/generate` | `{ uploadId }` | `{ status: "processing" }` | Enqueue the WIS generation job |
| `GET` | `/api/status/:id` | — | `{ progress, stage }` | Poll real-time job progress |
| `GET` | `/api/download/:id` | — | `.xlsx` file | Download the generated WIS Excel file |

### Status Response Example

```json
{
  "progress": 72,
  "stage": "Generating WIS entries via AI..."
}
```

### Upload Response Example

```json
{
  "uploadId": "64f3a9c12e4b7d001c8a91f3"
}
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- MongoDB (local or Atlas)
- Redis (local or hosted)
- Google Gemini API Key

### 1. Clone the Repository

```bash
git clone https://github.com/ChainForgeX/WIS_Sheet_Generator.git
cd WIS_Sheet_Generator
```

### 2. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Fill in environment variables (see below)
npm run dev
```

Backend starts on `http://localhost:5003`

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend starts on `http://localhost:5173`

### 4. Connect Frontend to Backend

In `frontend/src/services/api.ts`:

```ts
// Switch from mock to real backend
const USE_MOCKS = false;
```

Or add a Vite dev proxy in `frontend/vite.config.ts`:

```ts
server: {
  proxy: {
    '/api': 'http://localhost:5003'
  }
}
```

---

## 🔑 Environment Variables

Create a `.env` file in `/backend`:

```env
MONGO_URI=your_mongodb_connection_string
GEMINI_API_KEY=your_gemini_api_key
REDIS_URL=your_redis_url
PORT=5003
```

---

## 🔮 Future Improvements

- [ ] User Authentication & Job History Dashboard
- [ ] Support for multiple WIS template formats
- [ ] Batch processing of multiple manuals
- [ ] PDF preview before generation
- [ ] Editable WIS output before download
- [ ] Email notification on job completion
- [ ] Docker Compose setup for one-command deployment

---

## 👤 Author

**Jeevan Yadav**

*B.Tech CSE · Full Stack · Blockchain · AI*

[![Portfolio](https://img.shields.io/badge/Portfolio-000?style=flat&logo=vercel&logoColor=white)](https://jeevan-yadav.vercel.app/)
[![GitHub](https://img.shields.io/badge/GitHub-Jeevan9898-181717?style=flat&logo=github)](https://github.com/Jeevan9898)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Jeevan_Yadav-0077B5?style=flat&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/jeevan-yadav-b664952b5)

---

<div align="center">

**⭐ If this project helped you, consider giving it a star.**

</div>
