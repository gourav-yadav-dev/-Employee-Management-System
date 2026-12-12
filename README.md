# Employee Management System

A full-stack Employee Management System built with **Angular 19**, **ASP.NET Core 10 Web API**, **Entity Framework Core 10 (Code First)**, **Microsoft SQL Server**, and **JWT Bearer Authentication** following a clean **Controller → Service → Repository → Database** layered architecture.

## Project Structure

```text
EmployeeManagementSystem/
├── Backend/
│   └── EmployeeManagement.API/
│       ├── Controllers/       # Thin REST API controllers (AuthController, EmployeeController)
│       ├── Services/          # Business logic and DTO mapping (AuthService, EmployeeService)
│       ├── Interfaces/        # Service & repository contracts
│       ├── Repositories/      # EF Core data access (UserRepository, EmployeeRepository)
│       ├── Models/            # EF Core entities (User, Employee)
│       ├── DTOs/              # Request/response contracts & standardized ApiResponse<T>
│       ├── Data/              # AppDbContext & DbSeeder
│       ├── Middleware/        # Global ExceptionHandlingMiddleware
│       ├── Helpers/           # JwtSettings, JwtTokenHelper, ServiceResult
│       ├── Migrations/        # EF Core Code-First migrations
│       ├── Program.cs
│       └── appsettings.json
├── Frontend/
│   └── employee-management-ui/
│       └── src/app/
│           ├── core/          # API config, auth guard, JWT interceptor, TypeScript models
│           ├── services/      # AuthService, EmployeeService, ToastService
│           ├── shared/        # Reusable confirm dialog, loading spinner, toast container
│           ├── auth/          # Login page with validation & password visibility toggle
│           ├── dashboard/     # Admin sidebar/topbar layout & live KPI summary cards
│           └── employees/     # Employee List, Add/Edit Form, View Detail pages
├── Database/
│   └── EmployeeManagementDB.sql
├── Screenshots/
├── EmployeeManagementSystem.postman_collection.json
└── README.md
```

---

## Prerequisites

- [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0)
- [Node.js](https://nodejs.org/) v20+ and npm
- [Microsoft SQL Server](https://www.microsoft.com/sql-server) or **SQL Server Express LocalDB** (`(localdb)\MSSQLLocalDB`)
- `dotnet-ef` CLI tool (`dotnet tool install --global dotnet-ef --version 10.0.16`)

---

## Backend Setup & Execution

### 1. Configure Secret Key & Development Login (User Secrets)

Secret keys and development credentials are kept out of source control (`appsettings.json`). Configure them locally using .NET User Secrets:

```powershell
cd Backend/EmployeeManagement.API

# Set a cryptographically strong JWT signing key (minimum 32 characters)
dotnet user-secrets set "Jwt:SecretKey" "ReplaceWithYourOwnStrongRandomSecretKeyAtLeast32Chars!"

# Configure the initial development user seeded by DbSeeder on startup (Development environment only)
dotnet user-secrets set "SeedUsers:0:Username" "admin"
dotnet user-secrets set "SeedUsers:0:Email" "admin@ems.local"
dotnet user-secrets set "SeedUsers:0:Password" "Admin@12345"
dotnet user-secrets set "SeedUsers:0:IsActive" "true"
```

> **Note:** On startup in `Development` mode, `DbSeeder` automatically applies pending EF Core migrations and hashes the configured `SeedUsers` passwords using ASP.NET Core `PasswordHasher<User>`. Never store plain-text passwords in the database or commit production credentials.

### 2. Database Connection & Migrations

The default connection string in `appsettings.json` points to SQL Server LocalDB:

```text
Server=(localdb)\MSSQLLocalDB;Database=EmployeeManagementDB;Trusted_Connection=True;MultipleActiveResultSets=true;TrustServerCertificate=True;
```

Update `ConnectionStrings:DefaultConnection` if using a named SQL Server instance. Then apply migrations (or run `Database/EmployeeManagementDB.sql`):

```powershell
dotnet ef database update
```

To regenerate the idempotent SQL script:

```powershell
dotnet ef migrations script --idempotent -o "..\..\Database\EmployeeManagementDB.sql"
```

### 3. Run the Web API

```powershell
dotnet run --urls "http://localhost:5283"
```

- **API Base URL:** `http://localhost:5283`
- **Swagger UI:** `http://localhost:5283/swagger`

---

## Frontend Setup & Execution

```powershell
cd Frontend/employee-management-ui
npm install
npm start
```

- **Angular App URL:** `http://localhost:4200`
- API base URL is configured in `src/environments/environment.ts` (`http://localhost:5283/api`).

---

## API Reference

| Endpoint | HTTP Method | Auth | Purpose |
|---|---|---|---|
| `/api/Auth/Login` | `POST` | Public | Authenticate by username or email and return JWT |
| `/api/Employee/GetAllEmployees` | `GET` | Bearer JWT | Get all active employees (`IsDeleted = 0`), optional `?search=` |
| `/api/Employee/GetEmployeeById/{id}` | `GET` | Bearer JWT | Get active employee details by ID |
| `/api/Employee/AddEmployee` | `POST` | Bearer JWT | Create a new employee record |
| `/api/Employee/UpdateEmployee/{id}` | `PUT` | Bearer JWT | Update an active employee record (`ModifiedDate` updated) |
| `/api/Employee/DeleteEmployee/{id}` | `DELETE` | Bearer JWT | Soft delete (`IsDeleted = 1`, `ModifiedDate` updated) |

---

## Token Security Strategy

- The backend issues short-lived signed JWTs (`ExpiryMinutes: 60`, `RememberMeExpiryMinutes: 480`, `ClockSkew: 0`).
- Passwords are never stored in browser storage or returned in API responses.
- When **Remember Me** is unchecked, the token is kept in `sessionStorage` (cleared when the tab/browser closes). When **Remember Me** is checked, it is stored in `localStorage` until expiry or logout.
- **Limitation note:** Browser storage (`sessionStorage`/`localStorage`) is readable by JavaScript in the same origin if an XSS vulnerability exists, whereas `HttpOnly; Secure; SameSite` cookies mitigate JavaScript token theft. Bearer token header transport (`Authorization: Bearer <token>`) was chosen here to align with the Angular HTTP interceptor, Swagger UI Bearer testing, and Postman collection requirements while keeping token lifetimes short.

---

## Testing with Swagger & Postman

Import [`EmployeeManagementSystem.postman_collection.json`](./EmployeeManagementSystem.postman_collection.json) into Postman:
1. Run **Auth → Login (Valid Credentials)** — a Postman test script automatically saves the JWT into the `authToken` collection variable.
2. Execute the **Employees** folder requests to verify CRUD operations, validation errors (`400`), duplicate email conflict (`409`), unauthorized access (`401`), and soft delete (`IsDeleted = 1` retained in SQL Server).

---

## Screenshots

- [Login Page](./Screenshots/1_login.png)
- [Employee Directory](./Screenshots/2_employee_list.png)
- [Add Employee](./Screenshots/3_add_employee.png)
- [Edit Employee](./Screenshots/4_edit_employee.png)
- [View Employee Details](./Screenshots/5_view_employee.png)
- [Delete Confirmation](./Screenshots/6a_delete_confirm.png)
- [Delete Result](./Screenshots/6b_delete_result.png)

