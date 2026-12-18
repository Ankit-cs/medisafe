# Responsible AI Usage Documentation

## MediSafe 2.0 — Smart Family Medicine Reminder and Tracking System

**Developer:** Abhinaya Kuchi  
**Program:** She Builds — Team Everest  
**Project Type:** MERN Stack Capstone  
**AI Tool Used:** ChatGPT

---

## 1. Purpose of AI Assistance

Artificial Intelligence was used as a development, learning, and problem-solving assistant throughout the MediSafe project.

The primary objective of using AI was to understand software development concepts, improve implementation quality, identify technical issues, generate structured solutions, and support project verification.

AI assistance was incorporated across problem identification, solution design, development, testing, deployment, enhancement, and documentation.

AI-generated suggestions were reviewed, adapted, and tested according to the project requirements.

---

## 2. Actual Prompt Sessions, Implementation and Verification

The following prompt sessions are professionally reformulated summaries of the actual requests made during the development of MediSafe. They are not verbatim conversation transcripts.

### Prompt Session 1 — Project Planning and Full-Stack Development

**Prompt:**

Develop an advanced MERN stack medicine reminder application for my She Builds capstone project. Provide a structured implementation with frontend, backend, database management, authentication, authorization, REST APIs, testing, and deployment guidance.

**Implementation:**

- Established the React frontend and Express backend.
- Designed MongoDB data models.
- Implemented registration and login.
- Developed medicine CRUD operations.
- Integrated JWT authentication and bcrypt password hashing.
- Structured the project into reusable modules.

**Verification:**

- Started the frontend and backend locally.
- Established MongoDB connectivity.
- Verified registration and login.
- Accessed the medicine dashboard.
- Tested medicine management functionality.

**Learning Outcome:**

Understood MERN architecture, client-server communication, database integration, and authentication.

---

### Prompt Session 2 — Professional Dashboard Enhancement

**Prompt:**

Improve the MediSafe dashboard with a professional user interface that displays medicine schedules, reminder statuses, completion statistics, and accessible management controls.

**Implementation:**

- Redesigned the dashboard layout.
- Added status summary cards.
- Added completion progress indicators.
- Improved navigation and form organization.
- Introduced search and filtering controls.

**Verification:**

Application screenshots demonstrated the updated layout, summary counts, reminder classifications, and medicine management controls.

**Learning Outcome:**

Developed knowledge of React components, responsive design, UI state management, and data visualization.

---

### Prompt Session 3 — Dashboard Debugging and Reminder Classification

**Prompt:**

The dashboard does not update correctly after adding medicines, and all entries appear as Pending. Identify the issues and implement correct data refresh and reminder classification logic.

**Implementation:**

- Reviewed frontend and backend integration.
- Improved dashboard refresh behavior.
- Implemented Upcoming, Due Now, Missed, and Taken classifications.
- Introduced a 15-minute demonstration reminder window.
- Updated completion statistics based on recorded status.

**Verification:**

The revised dashboard displayed different reminder categories and completion counts based on scheduled times and recorded Taken status.

Automated tests were added for reminder classification and boundary conditions.

**Learning Outcome:**

Understood the difference between stored database status and dynamically calculated UI status, as well as frontend state synchronization.

---

### Prompt Session 4 — Swagger and REST API Documentation

**Prompt:**

Integrate Swagger and OpenAPI documentation into my existing MediSafe backend. Resolve the API endpoint not found issue and ensure that the application routes remain accessible.

**Implementation:**

- Added the OpenAPI specification.
- Integrated Swagger UI with Express.
- Documented authentication and medicine APIs.
- Configured API documentation routes.
- Extended the specification for V2 features.

**Verification:**

Swagger was opened successfully during the original project demonstration.

The V2 OpenAPI specification is included in the updated source code. Availability of all extended live routes depends on successful deployment of the updated backend.

**Learning Outcome:**

Understood OpenAPI specification, Swagger documentation, Express middleware ordering, and API route management.

---

### Prompt Session 5 — Family Profile Management

**Prompt:**

Extend MediSafe so that users can separately manage medicine schedules for themselves, their children, and both parents. Provide family profiles and family-specific reminder functionality.

**Implementation:**

- Created the FamilyMember data model.
- Added family profile management APIs.
- Introduced parent, child, and individual profile selection.
- Associated medicine records with family profiles.
- Applied authenticated ownership validation.
- Implemented profile archiving and restoration.

**Verification:**

The updated application screenshots demonstrated the My Family page, profile creation controls, family relationship selection, and family-specific dashboard views.

The supplied automated tests include family ownership and authorization checks.

**Learning Outcome:**

Developed understanding of document references, one-to-many relationships, modular APIs, and ownership-based authorization.

---

### Prompt Session 6 — Monthly Filtering and Analytical Features

**Prompt:**

Enhance the dashboard to display medicine schedules by current month, selected month, individual family member, children, and both parents. Suggest additional features that improve the usefulness of the application.

**Implementation:**

- Added current-month and selected-month filters.
- Combined family and date filtering.
- Added family completion analytics.
- Implemented recurring schedules.
- Added CSV export functionality.

**Verification:**

Dashboard screenshots showed the new family and month filtering controls.

Automated tests covered calendar month boundaries, recurring schedule generation, and family grouping.

**Learning Outcome:**

Understood date-range queries, combined filtering, data aggregation, derived analytics, and report generation.

---

### Prompt Session 7 — Notifications and Stock Management

**Prompt:**

Extend MediSafe with family reminder notifications and additional features for tracking sample medicine stock and refill requirements.

**Implementation:**

- Introduced notification management.
- Added notification history and read status.
- Implemented reminder event deduplication.
- Created an inventory management module.
- Added remaining-unit and low-stock threshold controls.

**Verification:**

The updated application displayed notification navigation and the Refill and Stock page.

The supplied automated tests covered notification deduplication and inventory API behavior using test models.

No claim is made that background notifications are guaranteed when the website is closed.

**Learning Outcome:**

Understood event-based application logic, inventory management, notification deduplication, and modular feature development.

---

### Prompt Session 8 — API Testing and Verification

**Prompt:**

Guide me through testing MediSafe using Postman. Verify authentication, CRUD operations, authorization, family profiles, monthly filters, notifications, and other updated endpoints. Help identify and resolve failed test assertions.

**Implementation:**

- Created and reviewed separate Postman collections.
- Added positive and negative API test cases.
- Used synthetic test accounts.
- Configured JWT authorization.
- Captured request and response assertions.
- Investigated duplicate registration and HTTP 404 failures.

**Verification:**

The original collection contains 27 requests and 40 test assertions.

The V2 collection contains 16 requests and 19 test assertions.

An earlier local Postman run recorded 40 passing assertions for the original collection.

The latest shared live run identified registration conflicts and unavailable V2 endpoints.

These issues were documented for correction and retesting rather than reported as successful tests.

**Learning Outcome:**

Understood HTTP status codes, response validation, test sequencing, collection variables, regression testing, and defect identification.

---

### Prompt Session 9 — Cloud Deployment Troubleshooting

**Prompt:**

Identify why my MediSafe Render deployment fails when connecting to MongoDB Atlas. Guide me through environment configuration, database authentication, deployment settings, and final application verification.

**Implementation:**

- Reviewed deployment logs.
- Identified database connectivity and authentication errors.
- Corrected MongoDB Atlas configuration.
- Reviewed private environment variables.
- Configured Render build and start commands.
- Verified the API health endpoint.
- Investigated Git synchronization and V2 deployment issues.

**Verification:**

The original MediSafe application was successfully deployed on Render.

The deployed health endpoint returned HTTP 200 during Postman testing.

The latest V2 feature deployment requires confirmation that all extended API routes are available.

**Learning Outcome:**

Developed practical knowledge of cloud deployment, environment configuration, database authentication, application startup, and deployment debugging.

---

## 3. AI Assistance Summary

| Development Phase | AI Contribution |
|---|---|
| Problem Identification | Problem analysis and solution planning |
| Solution Design | Architecture, requirements, and database design |
| Development | Code generation and implementation guidance |
| UI Enhancement | Dashboard and responsive layout improvements |
| Debugging | Error analysis and troubleshooting |
| Testing | Test case design and result interpretation |
| Deployment | Cloud configuration and deployment guidance |
| Documentation | README and technical documentation |
| Presentation | Structured presentation and demonstration planning |

---

## 4. Verification Evidence

The supplied MediSafe V2 automated testing record reports:

| Verification Area | Recorded Result |
|---|---|
| Frontend Automated Tests | 18 passed |
| Backend Automated Tests | 13 passed |
| Total Automated Tests | 31 passed |
| Production Build | Successful |
| Original Local Postman Assertions | 40 passed |
| Latest Live Original Collection | 37 of 40 passed |
| Latest Live V2 Collection | 6 of 19 passed |

Automated HTTP testing used test-only models. The live Postman failures require correction and retesting before final acceptance.

Additional evidence is available in the screenshots directory, API collections, technical documentation, and V2 test results.

---

## 5. Human Contribution

My responsibilities throughout the project included:

- Identifying the project requirements.
- Reviewing AI-generated suggestions.
- Understanding the implementation.
- Configuring the development environment.
- Managing database connectivity.
- Running application services.
- Performing manual application testing.
- Executing Postman collections.
- Reviewing deployment logs.
- Identifying and reporting errors.
- Capturing actual screenshots.
- Maintaining the GitHub repository.
- Preparing the project demonstration.

AI assistance supported these activities but did not replace human review, decision-making, learning, and verification.

---

## 6. Responsible AI Practices

The project followed these responsible development principles:

- Review and understand generated code before use.
- Validate AI suggestions against project requirements.
- Test generated implementations.
- Avoid publishing unverified claims.
- Use fictional sample records.
- Protect application credentials and environment variables.
- Avoid sharing actual medical records.
- Review access control and authorization logic.
- Document limitations and unresolved issues.
- Maintain human oversight throughout development.

Credentials must be kept private, and any credential accidentally exposed in a screenshot or conversation should be rotated.

---

## 7. Skills Developed Through AI-Assisted Learning

- React frontend development.
- Node.js and Express backend development.
- MongoDB and Mongoose.
- REST API design.
- JWT authentication.
- Password hashing.
- Frontend state management.
- Database relationships.
- Family-based filtering.
- Date and month filtering.
- Dashboard analytics.
- Swagger and OpenAPI.
- Postman API testing.
- Debugging and defect resolution.
- Git and GitHub.
- Render cloud deployment.
- Technical documentation.

---

## 8. Conclusion

AI assistance played a significant role in supporting the development and enhancement of MediSafe 2.0.

It helped accelerate technical learning, improve implementation quality, troubleshoot development issues, and expand the original medicine reminder application into a family-oriented scheduling platform.

The project demonstrates a balanced approach to AI-assisted software development through human participation, practical implementation, testing, critical evaluation, and responsible documentation.

---

**Developer:** Abhinaya Kuchi

**Project:** MediSafe 2.0

**Program:** She Builds — Team Everest