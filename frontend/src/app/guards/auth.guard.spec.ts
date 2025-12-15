import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { AuthGuard } from './auth.guard';
import { RouterStateSnapshot } from '@angular/router';
import { PLATFORM_ID } from '@angular/core';

const mockSessionStorage = {
  data: {} as Record<string, string | null>,
  getItem: (key: string) => mockSessionStorage.data[key] || null,
  setItem: (key: string, value: string) => {
    mockSessionStorage.data[key] = value;
  },
  clear: () => {
    mockSessionStorage.data = {};
  },
};
const sessionStorageGetItemSpy = spyOn(mockSessionStorage, 'getItem');

describe('AuthGuard (Browser Mode)', () => {
  let guard: AuthGuard;
  let router: Router;


  beforeEach(() => {
    Object.defineProperty(window, 'sessionStorage', {
      value: mockSessionStorage,
      writable: true,
    });
    
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [
        AuthGuard,
        { provide: PLATFORM_ID, useValue: 'browser' }
      ]
    });
    
    guard = TestBed.inject(AuthGuard);
    router = TestBed.inject(Router);
    
    mockSessionStorage.clear();
    sessionStorageGetItemSpy.calls.reset();
    sessionStorageGetItemSpy.and.callFake(mockSessionStorage.getItem);
    
    spyOn(router, 'navigate').and.returnValue(Promise.resolve(true)); 
  });
  
  afterEach(() => {
    (<jasmine.Spy>router.navigate).calls.reset(); 
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });

  it('should allow access when logged in', () => {
    mockSessionStorage.setItem('isLoggedIn', 'true');
    
    const state = { url: 'dashboard' } as RouterStateSnapshot;
    const canActivate = guard.canActivate({} as any, state);
    
    expect(sessionStorageGetItemSpy).toHaveBeenCalledWith('isLoggedIn');
    expect(canActivate).toBeTrue();
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('should deny access and redirect when not logged in', () => {
    
    const state = { url: 'dashboard' } as RouterStateSnapshot;
    const canActivate = guard.canActivate({} as any, state);
    
    expect(sessionStorageGetItemSpy).toHaveBeenCalledWith('isLoggedIn'); 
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