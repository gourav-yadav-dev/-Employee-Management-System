import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { EmployeeService } from '../../services/employee.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly toastService = inject(ToastService);
  private readonly router = inject(Router);

  readonly showPassword = signal(false);
  readonly isSubmitting = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly loginForm = this.fb.nonNullable.group({
    usernameOrEmail: ['', [Validators.required, Validators.maxLength(150)]],
    password: ['', [Validators.required]],
    rememberMe: [false]
  });

  togglePasswordVisibility(): void {
    this.showPassword.update(v => !v);
  }

  onSubmit(): void {
    this.errorMessage.set(null);

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    const { usernameOrEmail, password, rememberMe } = this.loginForm.getRawValue();

    this.authService
      .login({
        usernameOrEmail: usernameOrEmail.trim(),
        password,
        rememberMe
      })
      .subscribe({
        next: response => {
          this.isSubmitting.set(false);
          if (response.success && response.data) {
            this.toastService.showSuccess(
              `Welcome back, ${response.data.user.username}.`,
              'Signed In'
            );
            this.router.navigate(['/employees']);
          } else {
            this.errorMessage.set(response.message || 'Login failed.');
          }
        },
        error: err => {
          this.isSubmitting.set(false);
          const msg = EmployeeService.extractErrorMessage(err, 'Invalid username/email or password.');
          this.errorMessage.set(msg);
        }
      });
  }

  hasError(controlName: 'usernameOrEmail' | 'password', errorCode: string): boolean {
    const control = this.loginForm.controls[controlName];
    return control.hasError(errorCode) && (control.touched || control.dirty);
  }
}
