export interface Employee {
  id: number;
  employeeName: string;
  email: string;
  mobileNumber: string;
  department: string;
  designation: string;
  joiningDate: string;
  address?: string | null;
  gender?: string | null;
  salary?: number | null;
  status: string;
  createdDate: string;
  modifiedDate?: string | null;
}

export interface EmployeePayload {
  employeeName: string;
  email: string;
  mobileNumber: string;
  department: string;
  designation: string;
  joiningDate: string;
  address?: string | null;
  gender?: string | null;
  salary?: number | null;
}
