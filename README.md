# CampusConnect: University Event Management and Scheduling Platform

CampusConnect is an institutional event management and notification system designed for universities. It provides a centralized directory for students to view academic calendars and register for events, an organizer dashboard for faculty and department coordinators to manage RSVPs and QR check-ins, and an administrative approval workflow for event submissions.

---

## Key Features

* **Institutional Design System**: Clean high-contrast typography, compliant accessibility standards, dark and light theme support, and responsive layouts.
* **Event Listing and Search**: Search, filter, and review approved campus events by academic department and category.
* **Campus Interactive Map**: Precise building coordinates, venue pins, and location mapping using Leaflet.
* **Capacity and Attendance Tracking**: Real-time RSVP monitoring, seat capacity controls, and waitlist management.
* **QR Check-in**: On-site verification with check-in scanning and timestamped attendee logging.
* **Administrative Approvals**: Moderation dashboard for department heads and administrators to review and approve proposed events.
* **Institutional Governance**: Dedicated Privacy Policy and Terms and Conditions pages for compliance.

---

## Technology Stack

### Frontend
* Framework: React (TypeScript) with Vite
* Routing: Wouter
* State Management: TanStack Query (React Query)
* UI Components: Tailwind CSS with Shadcn UI
* Mapping: Leaflet with React Leaflet

### Backend
* Runtime: Node.js and Express
* Database ORM: Drizzle ORM
* Database: PostgreSQL (with built-in in-memory fallback for local development)
* Authentication: Session and JWT cookies with bcryptjs password hashing

---

## Getting Started

### Prerequisites
* Node.js (v18 or higher)
* npm or yarn

### Installation and Setup

1. Clone the repository:
   ```bash
   git clone https://github.com/rehan-rathod/campus-connect-platform.git
   cd campus-connect-platform
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```
   The application will start on port 5000: [http://localhost:5000](http://localhost:5000).

---

## Seed Accounts for Verification

| Role | Email | Password | Permissions |
| :--- | :--- | :--- | :--- |
| **Student (Attendee)** | `dave@university.edu` | `password123` | Browse events, reserve seats, view registered tickets |
| **Organizer (Faculty)** | `jane@university.edu` | `password123` | Create event proposals, manage attendee check-ins |
| **Approver (Admin)** | `sarah@university.edu` | `password123` | Review, approve, or reject event submissions |

---

## Production Build & Custom Domain

Refer to `CUSTOM_DOMAIN_SETUP.md` for DNS and SSL instructions.

To compile production bundles:
```bash
npm run build
npm run start
```
