# BugFlow — Intelligent Bug Tracking and Resolution Management System

BugFlow is a full-stack MERN application designed to streamline software bug reporting, assignment, tracking, resolution and verification. It integrates intelligent bug analysis techniques to improve report quality, recommend priorities and identify potentially duplicate bug reports.

Developed as part of the Software Developer Internship Assessment for Frigga Cloud Labs.

## 1. Problem Statement

Software development teams frequently encounter incomplete bug reports, duplicate issues, inconsistent prioritization and inefficient communication between developers and testers.

BugFlow addresses these challenges through a centralized, role-based platform that manages the complete bug lifecycle while providing intelligent recommendations and analytical insights.

## 2. Key Features

### Authentication and Authorization

- Secure user registration and login.
- JWT-based authentication.
- Password hashing using bcrypt.
- Role-based access control.
- Protected frontend routes and backend APIs.
- Authentication rate limiting.

### Admin

- Dedicated administrative dashboard.
- User and role management.
- Project creation and member management.
- Bug assignment to developers.
- Developer workload monitoring.
- GitHub issue import.
- Project and bug analytics.

### Developer

- Personalized developer dashboard.
- View assigned bugs.
- Update bug progress.
- Submit resolution notes.
- Resolve assigned bugs.
- View reopened issues.

### Tester

- Personalized tester dashboard.
- Report bugs with reproduction steps.
- Upload screenshot evidence.
- View report quality scores.
- Receive automatic priority recommendations.
- Identify potentially duplicate reports.
- Verify, close or reopen resolved bugs.

### Additional Features

- Bug searching and filtering.
- Comments and activity history.
- Interactive analytics dashboards.
- Real-world GitHub issue integration.
- Responsive user interface.

## 3. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| API Communication | Axios |
| Routing | React Router |
| Visualization | Chart.js, React Chart.js 2 |
| UI Icons | Lucide React |
| Notifications | React Hot Toast |
| Testing | Node.js Test Runner |
| Development Assistance | Code0 VS Code Extension |
| External Data | GitHub REST API |
| Version Control | Git and GitHub |

## 4. System Architecture

BugFlow follows a modular client-server architecture with separation of responsibilities.

```text
React Frontend
      |
      | REST API / JSON / JWT
      |
Express.js Backend
      |
      +-- Authentication Middleware
      +-- Role-Based Authorization
      +-- Routes
      +-- Controllers
      +-- Intelligent Bug Analysis
      +-- GitHub API Integration
      |
Mongoose Models
      |
MongoDB Database
```

The frontend handles user interaction and visualization. The backend manages business logic, authentication, validation, authorization and database operations.

## 5. Intelligent Bug Analysis

### 5.1 Bug Report Quality Scoring

BugFlow evaluates the completeness of bug reports using a weighted scoring mechanism.

| Parameter | Weight |
|---|---:|
| Bug Title | 10 |
| Description | 15 |
| Reproduction Steps | 25 |
| Expected Behaviour | 15 |
| Actual Behaviour | 15 |
| Environment Information | 10 |
| Screenshot Evidence | 10 |
| Total | 100 |

The quality score encourages testers to submit complete and reproducible bug reports.

### 5.2 Automatic Priority Recommendation

Bug priority is recommended using severity and user impact.

Both parameters are assigned numerical weights from 1 to 4.

Priority Score = Severity Score + User Impact Score

| Combined Score | Recommended Priority |
|---|---|
| 2 | Low |
| 3–4 | Medium |
| 5–6 | High |
| 7–8 | Critical |

This rule-based mechanism provides consistent priority recommendations.

### 5.3 Duplicate Bug Detection

BugFlow uses Term Frequency–Inverse Document Frequency (TF-IDF) and cosine similarity to identify potentially duplicate bug reports.

The process includes:

1. Combining bug titles and descriptions.
2. Text normalization and tokenization.
3. Stop-word removal.
4. TF-IDF vector generation.
5. Cosine similarity calculation.
6. Ranking similar bug reports.

The system compares a new report against up to 100 recent reports from the same project and returns up to five suggestions meeting the configured similarity threshold.

Duplicate suggestions assist users without automatically rejecting their reports.

## 6. Bug Lifecycle

```text
Reported
    |
Assigned
    |
In Progress
    |
Resolved
    |
Tester Verification
    |
    +-- Closed
    |
    +-- Reopened
           |
       In Progress
```

The backend enforces valid status transitions and role-specific permissions.

## 7. Real-World GitHub Data Integration

BugFlow integrates the GitHub REST API to import actual public software issues from repositories such as:

- microsoft/vscode
- nodejs/node

Imported information includes issue titles, descriptions, repository names, issue numbers, status, labels, comments count and original GitHub URLs.

Duplicate imports are prevented using repository and issue number as a unique identifier.

Imported GitHub issues are maintained separately from internally reported bugs.

## 8. Project Structure

```text
BugFlow/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── scripts/
│   ├── tests/
│   ├── utils/
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   └── styles/
│   ├── .env.example
│   └── package.json
├── docs/
│   └── code0-usage.md
├── screenshots/
├── .gitignore
└── README.md
```

## 9. Installation and Setup

### Prerequisites

- Node.js compatible with the project's Vite version
- npm
- MongoDB Community Server or MongoDB Atlas
- Git

### Step 1: Clone the Repository

```bash
git clone https://github.com/Shravani270805/BugFlow.git
cd BugFlow
```

### Step 2: Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder using `.env.example` as a reference.

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/bugflow
JWT_SECRET=replace_with_a_secure_random_secret
CLIENT_URL=http://localhost:5173
ADMIN_EMAIL=admin@bugflow.local
ADMIN_PASSWORD=replace_with_a_secure_password
```

Generate a secure JWT secret using:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Ensure MongoDB is running.

### Step 3: Create Admin Account

From the backend directory, run:

```bash
node scripts/seedAdmin.js
```

The administrator account is created using the credentials configured in the environment file.

### Step 4: Start Backend

```bash
npm run dev
```

Backend URL:

http://localhost:5000

Health Check:

http://localhost:5000/api/health

### Step 5: Frontend Setup

Open a separate terminal.

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend folder.

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Frontend URL:

http://localhost:5173

## 10. Application Demonstration

1. Register two users through the registration page.
2. Login using the seeded administrator account.
3. Change one registered user's role to Developer.
4. Create a project and add the Developer and Tester as members.
5. Login as Tester and report a bug.
6. Observe the quality score and recommended priority.
7. Login as Admin and assign the bug.
8. Login as Developer and start working on the bug.
9. Submit resolution notes and mark the bug as resolved.
10. Login as Tester to verify and close or reopen the bug.
11. Observe the updated dashboards and activity history.

## 11. REST API Overview

| Method | Endpoint | Purpose |
|---|---|---|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Authenticate user |
| GET | /api/auth/profile | Retrieve authenticated user |
| GET | /api/users | Retrieve users |
| PATCH | /api/users/:id/role | Update user role |
| GET | /api/projects | Retrieve accessible projects |
| POST | /api/projects | Create project |
| PATCH | /api/projects/:id/members | Add project member |
| GET | /api/bugs | Retrieve accessible bugs |
| POST | /api/bugs | Report bug |
| GET | /api/bugs/:id | Retrieve bug details |
| PATCH | /api/bugs/:id/assign | Assign developer |
| PATCH | /api/bugs/:id/status | Update bug status |
| POST | /api/bugs/:id/comments | Add comment |
| GET | /api/analytics | Retrieve analytics |
| POST | /api/github/import | Import GitHub issues |
| GET | /api/github/issues | Retrieve imported issues |
| GET | /api/health | Check backend health |

Protected endpoints require authentication and appropriate permissions.

## 12. Testing and Validation

The project includes automated backend tests covering schema validation and intelligent bug analysis.

Run the tests from the backend directory:

```bash
node --test tests/schema.test.js tests/bugAnalysis.test.js
```

### Automated Test Results

| Test Category | Tests Passed |
|---|---:|
| Schema Validation | 10 |
| Intelligent Bug Analysis | 14 |
| Total | 24 |

Manual verification includes authentication, role-based access, project management, bug reporting, assignment, resolution, reopening, screenshot validation, GitHub imports and analytics.

The frontend production build can be verified using:

```bash
npm run build
```

## 13. Security Measures

- JWT authentication with token expiration.
- Password hashing using bcrypt.
- Role-based authorization.
- Project membership validation.
- Request and schema validation.
- Authentication rate limiting.
- Screenshot format and size validation.
- Environment-based secret management.
- Centralized error handling.

## 14. Code0 Usage

The Code0 VS Code extension was used during five development activities:

1. Backend architecture review.
2. Database schema review and validation.
3. Authentication and security review.
4. User and project management review.
5. Bug lifecycle and intelligent analysis review.

Suggestions were evaluated and independently verified through automated tests and manual API testing.

Detailed prompts, observations, changes, verification results and limitations are documented in:

[Code0 Usage Documentation](docs/code0-usage.md)

## 15. Application Screenshots

### Admin Dashboard

![Admin Dashboard](screenshots/admin-dashboard.png)

### Developer Dashboard

![Developer Dashboard](screenshots/developer-dashboard.png)

### Tester Dashboard

![Tester Dashboard](screenshots/tester-dashboard.png)

### Project Management

![Project Management](screenshots/project-management.png)

### Bug Reporting

![Bug Reporting](screenshots/report-bug-form.png)

### Duplicate Detection

![Duplicate Detection](screenshots/duplicate-detection-ui.png)

### Bug Assignment

![Bug Assignment](screenshots/bug-assignment.png)

### Bug Resolution

![Bug Resolution](screenshots/bug-resolution.png)

### GitHub Issues

![GitHub Issues](screenshots/github-issues.png)

### Backend Test Results

![Backend Tests](screenshots/final-backend-tests.png)

## 16. Current Limitations

- Quality scoring measures report completeness rather than factual accuracy.
- Priority recommendation uses predefined rules rather than a trained machine learning model.
- TF-IDF similarity may not identify semantically similar reports that use different terminology.
- Duplicate detection is limited to recent reports from the same project.
- GitHub imports depend on external API availability and rate limits.
- GitHub issues represent imported snapshots rather than continuously synchronized data.
- Authentication rate limiting uses in-memory storage.
- Automated tests primarily cover schema validation and analysis utilities.

## 17. Future Enhancements

- Semantic duplicate detection using text embeddings.
- Email and real-time notifications.
- Advanced pagination and search.
- Automated integration and end-to-end tests.
- Cloud deployment and centralized rate limiting.

## 18. Conclusion

BugFlow demonstrates full-stack application development, secure API design, database management, intelligent text analysis, external API integration and software testing.

The application provides a structured approach to managing software bugs from initial reporting to final verification.

## Developer

**Shravani Nimbalkar**

B.E. Artificial Intelligence and Data Science

Developed for the Frigga Cloud Labs Software Developer Internship Assessment.