import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { API_CONFIG } from '../config/api.config';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const toastService = inject(ToastService);

  const isApiRequest = req.url.startsWith(API_CONFIG.baseUrl);
  const isLoginRequest = req.url.startsWith(API_CONFIG.auth.login);

  let authReq = req;
  if (isApiRequest && !isLoginRequest) {
    const token = authService.getToken();
    if (token) {
      authReq = req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });
    }
  }

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && !isLoginRequest) {
        toastService.showError('Your session has expired or is invalid. Please log in again.', 'Session Expired');
        authService.logout(true);
      }
      return throwError(() => error);
    })
  );
};
