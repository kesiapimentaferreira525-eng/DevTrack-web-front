import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { ApiError } from '../models/card.model';

/** Normaliza qualquer erro HTTP para ApiError, usado por modais e telas. */
export const httpErrorInterceptor: HttpInterceptorFn = (req, next) =>
  next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      const body = err.error ?? {};
      const apiError: ApiError = {
        status: err.status,
        mensagem:
          body.mensagem ??
          (err.status === 0 ? 'Não foi possível conectar à API. Verifique se o backend está rodando.' : 'Erro inesperado.'),
        detalhes: body.detalhes ?? [],
      };
      return throwError(() => apiError);
    }),
  );
