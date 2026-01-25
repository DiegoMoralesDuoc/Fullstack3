/* istanbul ignore file */
import { Routes } from '@angular/router';
import { Login } from './components/login/login';
import { RecuperarPass } from './components/recuperarpass/recuperarpass';
import { Dashboard } from './components/dashboard/dashboard';
import { Perfil } from './components/perfil/perfil';
import { Register } from './components/register/register';
import { Listalluser } from './components/listalluser/listalluser';
import { Vehiculos } from './components/vehiculos/vehiculos';
import { Horarios } from './components/horarios/horarios';
import { AuthGuard } from './guards/Auth.Guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  { path: 'login', component: Login },
    { path: 'register', component: Register },
  { path: 'recuperarpass', component: RecuperarPass },
  { path: 'dashboard', component: Dashboard, canActivate: [AuthGuard]},
  { path: 'perfil', component: Perfil, canActivate: [AuthGuard] },
  { path: 'listalluser', component: Listalluser, canActivate: [AuthGuard] },
  { path: 'vehiculos', component: Vehiculos, canActivate: [AuthGuard] },
  { path: 'horarios', component: Horarios, canActivate: [AuthGuard] },
  { path: '**', redirectTo: 'login' }
];
