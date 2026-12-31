# Subsidy Disbursement Management System (SDMS)

A full-stack web platform that tracks government subsidy applications from registration to staged payout, with role-based access, multi-level verification and AI-assisted document checks.

> SDMS records approvals and payment status. It does not transfer real money.

## Live demo

**https://sdms-app.onrender.com**

The first request may take about a minute while the server wakes up.

| Role | Username | Password |
|---|---|---|
| Field Officer | `field1` | `Demo@123` |
| District Officer | `district1` | `Demo@123` |
| Finance Approver | `finance1` | `Demo@123` |
| Beneficiary | `anitha` | `Demo@123` |

## Screenshots

### Login
![Login page](docs/screenshots/login.png)

### Dashboard
![Dashboard](docs/screenshots/dashboard.png)

### Officer queue
![Applications](docs/screenshots/applications.png)

### AI document verification
![Application detail](docs/screenshots/detail.png)

### Disbursements
![Disbursements](docs/screenshots/disbursements.png)

## Features

- Beneficiary self-registration and staff-assisted registration
- Scheme management with eligibility checks and budget enforcement
- Three-level approval: Field Officer, District Officer, Finance Approver
- Staged disbursement (40% / 30% / 30%) with failure and retry handling
- Document upload and download with ownership checks
- AI verification of names and income on documents, using Google Gemini
- AI-generated case summaries for officers
- Analytics dashboard and audit logs
- JWT authentication and role-based access control

## Roles

| Role | Main actions |
|---|---|
| Admin | Manages schemes and staff users, views audit logs |
| Field Officer | Registers beneficiaries, creates and verifies applications |
| District Officer | Second-level verification |
| Finance Approver | Final approval and payment release |
| Beneficiary | Registers, applies, uploads documents, tracks status |

## Application flow

`Submitted → Field verified → District verified → Approved → Disbursed`

Officers can reject an application with a reason. AI results only flag mismatches; the officer makes the decision.

## Tech stack

- **Backend:** Java, Spring Boot 4, Spring Security, Spring Data JPA, MySQL, Maven
- **Frontend:** React, Vite, Tailwind CSS, React Router, Axios
- **AI:** Google Gemini API
- **API docs:** Swagger UI (springdoc-openapi)

## Architecture

A modular monolith, packaged by feature: `auth`, `scheme`, `beneficiary`, `application`, `disbursement`, `document`, `ai`, `analytics` and `audit`. This keeps approval, audit and disbursement creation inside a single database transaction, while leaving clear boundaries for splitting out services later.

## Getting started

**Prerequisites:** Java 17 or later, Maven, MySQL, Node.js 20.19 or later, and a Gemini API key.

1. Clone the repository.
   ```bash
   git clone https://github.com/Harshith-A-N/SDMS.git
   cd SDMS
   ```
2. Create the database.
   ```sql
   CREATE DATABASE sdms_db;
   ```
3. Copy `src/main/resources/application.properties.example` to `application.properties` and fill in your values.
4. Start the backend (port 8082).
   ```bash
   mvn spring-boot:run
   ```
5. Start the frontend.
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
6. Open http://localhost:5173. API documentation is at http://localhost:8082/swagger-ui.html.

Sign in with the admin account from your configuration, then create staff users and schemes.

## Future enhancements

- Google sign-in
- District-wise access for District Officers
- Fraud and anomaly detection across applications
- Re-verify documents on demand, with background processing
- Email or SMS status notifications
- Long-term data archival
- AI module as a separate service

## License

MIT