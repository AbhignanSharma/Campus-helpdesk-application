# Online Help Desk (OHD) for Campus — Project Requirements

## Project Overview

An **Intranet-based Online Help Desk** system for automating the workflow of service requests across various campus facilities. Registered users can raise, track, and manage requests. Facility heads can assign and oversee requests. Assignees can update work progress.

---

## Users / Roles

| Role | Description |
|---|---|
| **Request Creator** | Students, faculty, lab-assistants, and other campus members who raise service requests |
| **Facility Head** | Head of each facility; receives requests, assigns them to staff, oversees resolution |
| **Assignee** | Staff member assigned to resolve a request |
| **Administrator** | System-wide admin managing users, facilities, and system configuration |

---

## Functional Requirements

### All Logged-in Users
- Login to the system via the application's first page
- Change password after login
- View status of own requests: `Unassigned → Assigned → Work In Progress → Closed / Rejected`
- View list of all requests (open and closed) created by them
- Create a new request by specifying:
  - Facility (classroom, lab, hostel, mess, canteen, gymnasium, computer center, faculty club, etc.)
  - Severity level (e.g., Low / Medium / High / Critical)
  - Brief description
- Close a self-created request with a reason
- View requests assigned to them and update the status after working on them
- Access in-app Help/Documentation on how to use OHD features

### Automated Email Alerts
- Email sent to **request creator** and **facility head** upon request creation (with full request details)
- Email sent to **request creator** and **facility head** on every status change
- Periodic **summary report** emailed to every facility head (open vs. serviced requests)

---

## Modules

| Module | Description |
|---|---|
| **a. Login & Registration** | Auth, role-based access, password change |
| **b. Requests Module** | Create, view, update, close requests |
| **c. Facilities Module** | Manage campus facilities and their heads |
| **d. Request Tracker** | Real-time status tracking for all stakeholders |
| **e. Assignees Module** | Assign requests to staff, update work progress |
| **f. Administrator** | User management, facility config, system settings |
| **g. Reports** | Summary reports, request analytics |
| **h. Email Alerts** | Automated notifications on create/status-change/periodic reports |
| **i. Help** | In-app documentation and usage guide |

---

## Tech Stack

### Backend
- **Java 17+**
- **Spring Boot 3.x** (Spring MVC, Spring Security, Spring Data JPA)
- **Hibernate** (ORM via Spring Data JPA)
- **Maven** (build tool)
- **JWT** for stateless auth (or Spring Session)
- **JavaMailSender** for email alerts
- **Scheduled Tasks** (`@Scheduled`) for periodic reports

### Frontend
- **React 18+** (Vite or Create React App)
- **React Router** for navigation
- **Axios** for API calls
- **TailwindCSS** or **Material UI** for styling

### Database
- **PostgreSQL** hosted on **Supabase** (free tier, no local install)
- Access via **Spring Data JPA** + **PostgreSQL JDBC Driver**

### Dev Tools
- **Swagger/OpenAPI** for API documentation
- **Lombok** (reduce boilerplate)
- **Docker** (optional, for local dev)

---

## Application Architecture

```
┌──────────────────────────────────────────┐
│              React Frontend              │
│  (Vite + React Router + Axios + UI lib)  │
└─────────────────┬────────────────────────┘
                  │ HTTP/REST (JSON)
┌─────────────────▼────────────────────────┐
│           Spring Boot Backend            │
│                                          │
│  ┌─────────────┐   ┌──────────────────┐  │
│  │  Controllers│   │  Spring Security │  │
│  │  (REST API) │   │  (JWT / Roles)   │  │
│  └──────┬──────┘   └──────────────────┘  │
│         │                                │
│  ┌──────▼──────┐   ┌──────────────────┐  │
│  │  Services   │   │  Mail Service    │  │
│  │  (Business  │   │  (JavaMailSender)│  │
│  │   Logic)    │   └──────────────────┘  │
│  └──────┬──────┘                         │
│         │                                │
│  ┌──────▼──────┐   ┌──────────────────┐  │
│  │ Repositories│   │  Scheduled Tasks │  │
│  │ (Spring Data│   │  (Periodic mails)│  │
│  │    JPA)     │   └──────────────────┘  │
│  └──────┬──────┘                         │
└─────────┼────────────────────────────────┘
          │ PostgreSQL JDBC Driver
┌─────────▼────────────────────────────────┐
│     PostgreSQL on Supabase (cloud)       │
└──────────────────────────────────────────┘
```

---

## Key Entities (Preliminary)

- `User` — id, name, email, password, role, department
- `Facility` — id, name, description, facilityHead (User)
- `ServiceRequest` — id, creator (User), facility (Facility), severity, description, status, createdAt, updatedAt
- `Assignment` — id, request (ServiceRequest), assignee (User), assignedAt
- `StatusHistory` — id, request, oldStatus, newStatus, changedBy, changedAt, remark
- `EmailLog` — id, recipient, subject, body, sentAt, status

---

## Request Status Flow

```
[Created] → Unassigned → Assigned → Work In Progress → Closed
                                                      ↘ Rejected
```

---

## Severity Levels

| Level | Description |
|---|---|
| Low | Minor inconvenience, can wait |
| Medium | Affects work but workaround exists |
| High | Significantly impacts operations |
| Critical | Complete blockage, immediate attention needed |

---

## Development Plan (Block-by-Block)

1. Project setup (Spring Boot + React scaffolding + DB config)
2. User Auth (Registration, Login, JWT, Role-based access)
3. Facilities Module (CRUD for facilities and facility heads)
4. Requests Module (Create, List, Update, Close requests)
5. Request Tracker (Status history, tracking view)
6. Assignees Module (Assign requests, update status)
7. Email Alerts (On create, on status change)
8. Reports Module (Summary generation)
9. Admin Module (User & facility management)
10. Help Module (In-app documentation)
11. UI polish + testing + final integration

---

*Document version: 1.0 — to be updated as decisions are finalized.*
