# JAL-SETU
> **Bridging schools to a healthier tomorrow.**

**JALSETU** is a multi-school web platform for monitoring school drinking-water, sanitation, and hygiene (WASH) facilities. It provides role-adaptive experiences for State & District Administrators, School Administrators, Teachers / Field Inspectors, and Maintenance Staff.

---

## 🌟 Key Features

- **Role-Adaptive Interface**: Tailored workspaces and navigational flows for:
  - **Organization Administrator**: Multi-school cluster oversight, high-level metrics, and work order assignment.
  - **School Administrator**: Campus asset registry, facility tracking, and maintenance dispatching.
  - **Teacher / Field Inspector**: Mobile-first 5-step checklist walkthroughs with local evidence photography.
  - **Maintenance Staff**: Dedicated technician workbench (`/work`) for tracking assigned repairs, acknowledging work orders, submitting progress updates, and completion evidence.
- **WASH Facility Asset Registry**: Categorized management for:
  - 🚰 Drinking-water points
  - 🧼 Handwashing stations
  - 🚻 Sanitation / Latrine blocks
  - 🛢️ Water storage tanks
- **Inspection Engine**: Standardized category-specific audit checklists aligned with UNICEF & WHO WASH in Schools indicators, featuring conservative status evaluation algorithms.
- **Issue Tracking & Finding Severity**: Automated, deterministic finding extraction (`Critical`, `High`, `Medium`, `Low`) linked immutably to historical audit records.
- **Maintenance Dispatch & Lifecycle Management**:
  - Full repair lifecycle: `Open` → `Assigned` → `Acknowledged` → `In Progress` → `Completed` → `Verified` → `Resolved`.
  - Built-in audit compliance guard barring technicians from self-verifying completed repairs.
  - Administrative verification sign-off and rework loops.

---

## 🛠️ Technology Stack

- **Frontend Core**: React 19, TypeScript, Vite
- **Styling & Design Tokens**: Tailwind CSS v4 (`@tailwindcss/vite`)
- **Routing**: React Router v7
- **Icons & Graphics**: Lucide React + Custom SVG Brand Illustrations
- **Typography**: Fraunces (Headings) & DM Sans (Body)

---

## 🚀 Getting Started

### Prerequisites

- Node.js (v18+)
- npm / pnpm / yarn

### Installation & Local Run

```bash
# Clone the repository
git clone https://github.com/harshithGowda735/JAL-SETU.git
cd JAL-SETU

# Install dependencies
npm install

# Start local development server
npm run dev
```

### Production Build

```bash
# Type check and build
npm run build

# Preview build locally
npm run preview
```

---

## 📄 License

This project is licensed under the MIT License.
