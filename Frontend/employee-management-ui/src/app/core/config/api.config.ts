import { environment } from '../../../environments/environment';

export const API_CONFIG = {
  baseUrl: environment.apiBaseUrl,
  auth: {
    login: `${environment.apiBaseUrl}/Auth/Login`
  },
  employee: {
    getAll: `${environment.apiBaseUrl}/Employee/GetAllEmployees`,
    getById: (id: number) => `${environment.apiBaseUrl}/Employee/GetEmployeeById/${id}`,
    add: `${environment.apiBaseUrl}/Employee/AddEmployee`,
    update: (id: number) => `${environment.apiBaseUrl}/Employee/UpdateEmployee/${id}`,
    delete: (id: number) => `${environment.apiBaseUrl}/Employee/DeleteEmployee/${id}`
  }
} as const;
