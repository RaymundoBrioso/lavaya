import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'servicios', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'servicios',
    loadComponent: () => import('./pages/servicios/servicios.page').then((m) => m.ServiciosPage),
  },
  {
    path: 'mi-pedido',
    loadComponent: () => import('./pages/mi-pedido/mi-pedido.page').then((m) => m.MiPedidoPage),
  },
  {
    path: 'pago',
    loadComponent: () => import('./pages/pago/pago.page').then((m) => m.PagoPage),
  },
  {
    path: 'mi-cuenta',
    loadComponent: () => import('./pages/mi-cuenta/mi-cuenta.page').then((m) => m.MiCuentaPage),
  },
];