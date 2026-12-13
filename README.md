# Employee Management System

Web application for managing employee records with JWT login, full CRUD operations, and soft delete. Built with Angular, ASP.NET Core 10 Web API, Entity Framework Core 10, and Microsoft SQL Server.

## Tech Stack

- Frontend: Angular 19, TypeScript, Reactive Forms, Bootstrap 5, SCSS
- Backend: ASP.NET Core 10 Web API, C#, Entity Framework Core 10, JWT Bearer Authentication, Swagger
- Database: Microsoft SQL Server LocalDB (`EmployeeManagementDB`)

## Folder Structure

```text
EmployeeManagementSystem/
├── Backend/
│   └── EmployeeManagement.API/
│       ├── Controllers/
│       ├── Services/
│       ├── Interfaces/
│       ├── Repositories/
│       ├── Models/
│       ├── DTOs/
│       ├── Data/
│       ├── Middleware/
│       ├── Helpers/
│       ├── Migrations/
│       ├── Program.cs
│       └── appsettings.json
├── Frontend/
│   └── employee-management-ui/
│       └── src/app/
│           ├── core/
│           ├── services/
│           ├── shared/
│           ├── auth/
│           ├── dashboard/
│           └── employees/
├── Database/
│   └── EmployeeManagementDB.sql
├── EmployeeManagementSystem.postman_collection.json
└── README.md
```

## Prerequisites

- .NET 10 SDK
- Node.js (v20 or newer) and npm
- SQL Server or SQL Server Express LocalDB (`(localdb)\MSSQLLocalDB`)
- EF Core CLI tool (`dotnet tool install --global dotnet-ef --version 10.0.16`)

## Getting Started

### 1. Backend Setup

Move into the API folder and configure your local JWT secret key and development login account using .NET User Secrets (kept outside `appsettings.json`):

```powershell
cd Backend/EmployeeManagement.API

dotnet user-secrets set "Jwt:SecretKey" "ReplaceWithYourOwnStrongRandomSecretKeyAtLeast32Chars!"
dotnet user-secrets set "SeedUsers:0:Username" "admin"
dotnet user-secrets set "SeedUsers:0:Email" "admin@ems.local"
dotnet user-secrets set "SeedUsers:0:Password" "Admin@12345"
dotnet user-secrets set "SeedUsers:0:IsActive" "true"
```

Create or update the database (or run `Database/EmployeeManagementDB.sql` manually in SSMS):

```powershell
dotnet ef database update
```

Start the API:

```powershell
dotnet run --urls "http://localhost:5283"
```

- API base URL: `http://localhost:5283`
- Swagger UI: `http://localhost:5283/swagger`

On startup in Development mode, `DbSeeder` runs pending migrations and creates the configured `SeedUsers` entry using ASP.NET Core `PasswordHasher` if it does not already exist.

### 2. Frontend Setup

Open a second terminal:

```powershell
cd Frontend/employee-management-ui
npm install
npm start
```

Open `http://localhost:4200` and sign in with `admin` (or `admin@ems.local`) and `Admin@12345`. The API base URL can be changed in `src/environments/environment.ts`.

## API Endpoints

| Endpoint | Method | Auth | Purpose |
|---|---|---|---|
| `/api/Auth/Login` | POST | Public | Login with username or email and get a JWT |
| `/api/Employee/GetAllEmployees` | GET | Bearer JWT | List active employees (`IsDeleted = 0`), optional `?search=` |
| `/api/Employee/GetEmployeeById/{id}` | GET | Bearer JWT | Get one active employee by ID |
| `/api/Employee/AddEmployee` | POST | Bearer JWT | Add a new employee |
| `/api/Employee/UpdateEmployee/{id}` | PUT | Bearer JWT | Update an existing active employee |
| `/api/Employee/DeleteEmployee/{id}` | DELETE | Bearer JWT | Soft delete (`IsDeleted = 1`, updates `ModifiedDate`) |

## Notes

- Deleting an employee performs a soft delete (`IsDeleted = 1`) rather than removing the row from SQL Server. Deleted records do not appear in the list or detail/edit APIs.
- Tokens expire after 60 minutes by default (or 480 minutes when Remember Me is checked). When Remember Me is unchecked, the token stays in `sessionStorage`; when checked, it is saved in `localStorage`. Browser storage is used so Angular's HTTP interceptor, Swagger, and Postman can send standard `Authorization: Bearer` headers, though `HttpOnly` cookies would give stronger XSS protection if cookie-based auth is added later.

## Testing with Postman

Import `EmployeeManagementSystem.postman_collection.json` in Postman, run **Auth > Login (Valid Credentials)** first to store the token in `{{authToken}}`, and then run the requests under **Employees**.
