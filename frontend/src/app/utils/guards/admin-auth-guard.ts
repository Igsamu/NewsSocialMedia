import { inject } from '@angular/core';
import { Router, CanActivateFn, UrlTree } from '@angular/router';
import { UserService } from '../services/user.service';
import { Observable, map, of } from 'rxjs';

export const adminAuthGuard: CanActivateFn = (route, state): Observable<boolean | UrlTree> => {
  const userService = inject(UserService);
  const router = inject(Router);
  const user = userService.getUser();

  if (user) {
    return of(user.rol === 'admin' ? true : router.parseUrl('/main'));
  }

  const userId = userService.getUserId();
  if (userId) {
    return userService.fetchUserData(userId).pipe(
      map(u => u.rol === 'admin' ? true : router.parseUrl('/main'))
    );
  }

  return of(router.parseUrl('/login'));
};