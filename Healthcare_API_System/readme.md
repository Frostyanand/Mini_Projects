Healthcare System API
This is a RESTful API for a hospital management system, designed with a focus on security and data integrity. It features a robust Role-Based Access Control (RBAC) system to ensure that users can only access and modify data according to their specific permissions, adhering to principles of HIPAA compliance.

Features
Role-Based Access Control (RBAC): Pre-defined roles (Patient, Nurse, Doctor, Administrator) with granular permissions.

Secure Authentication: Uses JSON Web Tokens (JWT) for stateless and secure authentication.

Data Persistence: Utilizes SQLite for a lightweight, file-based database.

Separation of Concerns: Built with a clean Models-Controllers-Routes structure.

Audit Logging: Logs all significant actions for security and compliance auditing.

Input Validation: Validates and sanitizes all incoming data to prevent common vulnerabilities.

Tech Stack
Backend: Node.js, Express.js

Database: SQLite

Authentication: jsonwebtoken, bcryptjs

Validation: express-validator


# Server Configuration
PORT=3000

# JWT Configuration
JWT_SECRET=
JWT_EXPIRES_IN=1h
Run the server:

Bash

node server.js
The API will be running at http://localhost:3000. A healthcare.sqlite database file will be created automatically.

API Documentation
Base URL: http://localhost:3000

Authentication
All protected endpoints require a Bearer Token in the Authorization header.

Header	Value
Authorization	Bearer <access_token>
Endpoints
1. Authentication
POST /auth/login
Authenticates a user and returns a JWT.

Request Body:

JSON

{
  "username": "dr_smith",
  "password": "DoctorPassword123"
}
Success Response (200 OK):

JSON

{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expires_in": 3600
}
Error Response (401 Unauthorized):

JSON

{
  "message": "Invalid credentials."
}
 2. User Management
POST /users
Creates a new user. This endpoint is restricted to the Administrator role.

Headers:
| Header          | Value                   |
| --------------- | ----------------------- |
| Authorization | Bearer <admin_token> |

Request Body:

JSON

{
    "username": "new_nurse",
    "password": "NewPassword123",
    "role": "Nurse"
}
Success Response (201 Created):

JSON

{
    "message": "User created successfully.",
    "userId": 5
}
Error Response (409 Conflict):

JSON

{
    "message": "Username already exists."
}
Error Response (403 Forbidden):

JSON

{
    "message": "Forbidden: You do not have permission to perform this action."
}
 3. Medical Records
POST /records
Creates a new medical record for a patient. Restricted to Nurse and Doctor roles.

Headers:
| Header          | Value                           |
| --------------- | ------------------------------- |
| Authorization | Bearer <nurse_or_doctor_token>|

Request Body:

JSON

{
    "patient_id": 2,
    "status": "Admitted for observation",
    "data": {
        "symptoms": "Fever and cough",
        "admitted_by": "Nurse Mike"
    }
}
Success Response (201 Created):

JSON

{
    "message": "Medical record created successfully.",
    "recordId": 1
}
GET /records/{patient_id}
Retrieves all medical records for a specific patient.

Roles: Patient (own records only), Nurse, Doctor.

Headers:
| Header          | Value                      |
| --------------- | -------------------------- |
| Authorization | Bearer <any_valid_token> |

URL Parameter:

patient_id (integer): The ID of the patient.

Success Response (200 OK):

JSON

{
    "patient_id": "2",
    "records": [
        {
            "id": 1,
            "patient_id": 2,
            "status": "Admitted for observation",
            "data": {
                "symptoms": "Fever and cough",
                "admitted_by": "Nurse Mike"
            },
            "created_at": "2025-09-13 12:30:00",
            "prescriptions": null
        }
    ]
}
Error Response (403 Forbidden): Sent if a patient tries to access another patient's records.

PATCH /records/{patient_id}/status
Updates the status of a patient's most recent record. Restricted to Nurse and Doctor roles.

Headers:
| Header          | Value                           |
| --------------- | ------------------------------- |
| Authorization | Bearer <nurse_or_doctor_token>|

URL Parameter:

patient_id (integer): The ID of the patient.

Request Body:

JSON

{
    "status": "Stable"
}
Success Response (204 No Content): An empty response body indicating success.

4. Prescriptions
POST /records/{patient_id}/prescriptions
Adds a new prescription to a patient's most recent medical record. Restricted to the Doctor role only.

Headers:
| Header          | Value                   |
| --------------- | ----------------------- |
| Authorization | Bearer <doctor_token> |

URL Parameter:

patient_id (integer): The ID of the patient receiving the prescription.

Request Body:

JSON

{
    "medication": "Amoxicillin",
    "dosage": "500mg every 8 hours for 7 days"
}
Success Response (201 Created):

JSON

{
    "message": "Prescription created successfully.",
    "prescriptionId": 1
}
Error Response (403 Forbidden): Sent if a Nurse or any other non-Doctor role attempts to use this endpoint.