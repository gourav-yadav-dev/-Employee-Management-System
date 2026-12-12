import { Component, OnInit, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators
} from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { EmployeePayload } from '../../core/models/employee.model';
import { EmployeeService } from '../../services/employee.service';
import { ToastService } from '../../services/toast.service';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner/loading-spinner.component';

function positiveOptionalNumberValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value;
  if (value === null || value === undefined || value === '') {
    return null;
  }
  const num = Number(value);
  if (Number.isNaN(num) || num <= 0) {
    return { positiveNumber: true };
  }
  return null;
}

@Component({
  selector: 'app-employee-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, LoadingSpinnerComponent],
  templateUrl: './employee-form.component.html',
  styleUrl: './employee-form.component.scss'
})
export class EmployeeFormComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly employeeService = inject(EmployeeService);
  private readonly toastService = inject(ToastService);

  readonly employeeId = signal<number | null>(null);
  readonly isEditMode = signal(false);
  readonly isLoading = signal(false);
  readonly isSubmitting = signal(false);
  readonly loadError = signal<string | null>(null);
  readonly submitError = signal<string | null>(null);

  readonly departmentSuggestions = [
    'Engineering',
    'Human Resources',
    'Finance',
    'Product',
    'Marketing',
    'Sales',
    'Operations',
    'IT Support'
  ];

  readonly employeeForm = this.fb.group({
    employeeName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(150)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
    mobileNumber: [
      '',
      [
        Validators.required,
        Validators.maxLength(15),
        Validators.pattern(/^(?=(?:.*\d){7,15})\+?[\d\s\-]{7,15}$/)
      ]
    ],
    department: ['', [Validators.required, Validators.maxLength(100)]],
    designation: ['', [Validators.required, Validators.maxLength(100)]],
    joiningDate: ['', [Validators.required]],
    address: ['', [Validators.maxLength(300)]],
    gender: ['', [Validators.maxLength(20)]],
    salary: [null as number | null, [positiveOptionalNumberValidator]]
  });

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam !== null) {
      const parsedId = Number(idParam);
      if (!Number.isInteger(parsedId) || parsedId <= 0) {
        this.isEditMode.set(true);
        this.loadError.set('Invalid employee ID.');
        return;
      }

      this.employeeId.set(parsedId);
      this.isEditMode.set(true);
      this.loadEmployee(parsedId);
    }
  }

  private loadEmployee(id: number): void {
    this.isLoading.set(true);
    this.loadError.set(null);

    this.employeeService.getEmployeeById(id).subscribe({
      next: response => {
        this.isLoading.set(false);
        if (response.success && response.data) {
          const emp = response.data;
          this.employeeForm.patchValue({
            employeeName: emp.employeeName,
            email: emp.email,
            mobileNumber: emp.mobileNumber,
            department: emp.department,
            designation: emp.designation,
            joiningDate: emp.joiningDate ? emp.joiningDate.substring(0, 10) : '',
            address: emp.address ?? '',
            gender: emp.gender ?? '',
            salary: emp.salary ?? null
          });
        } else {
          this.loadError.set(response.message || 'Employee not found.');
        }
      },
      error: err => {
        this.isLoading.set(false);
        const msg = EmployeeService.extractErrorMessage(err, 'Unable to load employee details.');
        this.loadError.set(msg);
        this.toastService.showError(msg);
      }
    });
  }

  onSubmit(): void {
    this.submitError.set(null);

    if (this.employeeForm.invalid) {
      this.employeeForm.markAllAsTouched();
      return;
    }

    const raw = this.employeeForm.getRawValue();
    const payload: EmployeePayload = {
      employeeName: raw.employeeName!.trim(),
      email: raw.email!.trim(),
      mobileNumber: raw.mobileNumber!.trim(),
      department: raw.department!.trim(),
      designation: raw.designation!.trim(),
      joiningDate: raw.joiningDate!,
      address: raw.address && raw.address.trim().length > 0 ? raw.address.trim() : null,
      gender: raw.gender && raw.gender.trim().length > 0 ? raw.gender.trim() : null,
      salary:
        raw.salary !== null && raw.salary !== undefined && String(raw.salary).trim() !== ''
          ? Number(raw.salary)
          : null
    };

    this.isSubmitting.set(true);
    const id = this.employeeId();
    const request$ =
      this.isEditMode() && id !== null
        ? this.employeeService.updateEmployee(id, payload)
        : this.employeeService.addEmployee(payload);

    request$.subscribe({
      next: response => {
        this.isSubmitting.set(false);
        if (response.success) {
          this.toastService.showSuccess(
            this.isEditMode()
              ? 'Employee record updated successfully.'
              : 'Employee added successfully.',
            this.isEditMode() ? 'Updated' : 'Created'
          );
          this.router.navigate(['/employees']);
        } else {
          this.submitError.set(response.message || 'Unable to save employee.');
        }
      },
      error: err => {
        this.isSubmitting.set(false);
        const msg = EmployeeService.extractErrorMessage(err, 'Failed to save employee record.');
        this.submitError.set(msg);
        this.toastService.showError(msg);
      }
    });
  }

  isInvalid(controlName: keyof typeof this.employeeForm.controls): boolean {
    const control = this.employeeForm.controls[controlName];
    return control.invalid && (control.touched || control.dirty);
  }

  hasError(controlName: keyof typeof this.employeeForm.controls, errorCode: string): boolean {
    const control = this.employeeForm.controls[controlName];
    return control.hasError(errorCode) && (control.touched || control.dirty);
  }
}
