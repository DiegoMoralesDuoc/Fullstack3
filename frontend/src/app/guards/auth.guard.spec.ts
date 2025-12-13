import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { AuthGuard } from './auth.guard';
import { RouterStateSnapshot } from '@angular/router';
import { PLATFORM_ID } from '@angular/core';

describe('AuthGuard (Browser Mode)', () => {
  let guard: AuthGuard;
  let router: Router;
  let sessionStorageGetItemSpy: jasmine.Spy;

  beforeAll(() => {
    // CLAVE FINAL: Espiamos directamente en window.sessionStorage para mayor compatibilidad
    sessionStorageGetItemSpy = spyOn(window.sessionStorage, 'getItem'); 
  });
  
  afterAll(() => {
    sessionStorageGetItemSpy.and.callThrough();
  });
  
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [
        AuthGuard,
        { provide: PLATFORM_ID, useValue: 'browser' }
      ]
    });
    
    guard = TestBed.inject(AuthGuard);
    router = TestBed.inject(Router);
    
    spyOn(router, 'navigate').and.returnValue(Promise.resolve(true)); 
    
    // Limpiamos llamadas y establecemos el valor por defecto a 'no logueado'
    sessionStorageGetItemSpy.calls.reset();
    sessionStorageGetItemSpy.and.returnValue(null); 
  });
  
  afterEach(() => {
    (<jasmine.Spy>router.navigate).calls.reset(); 
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });

  it('should allow access when logged in', () => {
    sessionStorageGetItemSpy.and.callFake((key) => {
      if (key === 'isLoggedIn') return 'true';
      return null;
    });

    const state = { url: 'dashboard' } as RouterStateSnapshot;
    const canActivate = guard.canActivate({} as any, state);
    expect(canActivate).toBeTrue();
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('should deny access and redirect when not logged in', () => {
    sessionStorageGetItemSpy.and.returnValue(null);

    const state = { url: 'dashboard' } as RouterStateSnapshot;
    const canActivate = guard.canActivate({} as any, state);
    expect(canActivate).toBeFalse();
    expect(router.navigate).toHaveBeenCalledWith(['/login'], {
      queryParams: { returnUrl: 'dashboard' }
    });
  });
});

describe('AuthGuard (Server Mode)', () => {
    let serverGuard: AuthGuard;
    let localRouter: Router;
    
    beforeEach(() => {
        TestBed.resetTestingModule(); 
        
        TestBed.configureTestingModule({
            imports: [RouterTestingModule],
            providers: [
                AuthGuard,
                { provide: PLATFORM_ID, useValue: 'server' }
            ]
        });
        
        serverGuard = TestBed.inject(AuthGuard);
        localRouter = TestBed.inject(Router);
        spyOn(localRouter, 'navigate'); 
    });
    
    it('should allow access', () => {
        const state = { url: 'dashboard' } as RouterStateSnapshot;
        const canActivate = serverGuard.canActivate({} as any, state);
        
        expect(canActivate).toBeTrue();
        expect(localRouter.navigate).not.toHaveBeenCalled();
    });
});