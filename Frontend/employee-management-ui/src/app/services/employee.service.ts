import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_CONFIG } from '../core/config/api.config';
import { ApiResponse } from '../core/models/api-response.model';
import { Employee, EmployeePayload } from '../core/models/employee.model';

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {
  private readonly http = inject(HttpClient);

  getAllEmployees(search?: string): Observable<ApiResponse<Employee[]>> {
    let params = new HttpParams();
    if (search && search.trim().length > 0) {
      params = params.set('search', search.trim());
    }
    return this.http.get<ApiResponse<Employee[]>>(API_CONFIG.employee.getAll, { params });
  }

  getEmployeeById(id: number): Observable<ApiResponse<Employee>> {
    return this.http.get<ApiResponse<Employee>>(API_CONFIG.employee.getById(id));
  }

  addEmployee(payload: EmployeePayload): Observable<ApiResponse<Employee>> {
    return this.http.post<ApiResponse<Employee>>(API_CONFIG.employee.add, payload);
  }

  updateEmployee(id: number, payload: EmployeePayload): Observable<ApiResponse<Employee>> {
    return this.http.put<ApiResponse<Employee>>(API_CONFIG.employee.update(id), payload);
  }

  deleteEmployee(id: number): Observable<ApiResponse<unknown>> {
    return this.http.delete<ApiResponse<unknown>>(API_CONFIG.employee.delete(id));
  }

  static extractErrorMessage(err: unknown, fallback = 'An unexpected error occurred.'): string {
    if (err instanceof HttpErrorResponse) {
      if (err.status === 0) {
        return 'Unable to connect to the server. Please verify the API is running.';
      }
      const apiBody = err.error as Partial<ApiResponse<unknown>> | null;
      if (apiBody) {
        if (Array.isArray(apiBody.errors) && apiBody.errors.length > 0) {
          return apiBody.errors.join(' ');
        }
        if (typeof apiBody.message === 'string' && apiBody.message.trim().length > 0) {
          return apiBody.message;
        }
      }
      if (err.message) {
        return err.message;
      }
    }
    return fallback;
  }
}
