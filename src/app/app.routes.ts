import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login.component').then(
        (m) => m.LoginComponent,
      ),
  },
  {
    path: '',
    loadComponent: () =>
      import('./shared/components/layout/layout.component').then(
        (m) => m.LayoutComponent,
      ),
    canActivate: [authGuard],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./features/dashboard/dashboard/dashboard.component').then(
            (m) => m.DashboardComponent,
          ),
      },
      {
        path: 'solicitudes',
        loadComponent: () =>
          import(
            './features/solicitudes/lista-solicitudes/lista-solicitudes.component'
          ).then((m) => m.ListaSolicitudesComponent),
      },
      {
        path: 'solicitudes/nueva',
        loadComponent: () =>
          import(
            './features/solicitudes/nueva-solicitud/nueva-solicitud.component'
          ).then((m) => m.NuevaSolicitudComponent),
      },
      {
        path: 'solicitudes/:id',
        loadComponent: () =>
          import(
            './features/solicitudes/detalle-solicitud/detalle-solicitud.component'
          ).then((m) => m.DetalleSolicitudComponent),
      },
      {
        path: 'register',
        loadComponent: () =>
          import('./features/auth/register/register.component').then(
            (m) => m.RegisterComponent,
          ),
      },
      {
        path: 'admin/usuarios',
        loadComponent: () =>
          import(
            './features/admin/gestion-usuarios/gestion-usuarios.component'
          ).then((m) => m.GestionUsuariosComponent),
      },
      {
        path: 'admin/aprobacion',
        loadComponent: () =>
          import(
            './features/admin/panel-aprobacion/panel-aprobacion.component'
          ).then((m) => m.PanelAprobacionComponent),
      },
      {
        path: 'admin/hoja-ruta',
        loadComponent: () =>
          import(
            './features/admin/hoja-ruta/hoja-ruta.component'
          ).then((m) => m.HojaRutaComponent),
      },
      {
        path: 'admin/flujo',
        loadComponent: () =>
          import(
            './features/admin/configurar-flujo/configurar-flujo.component'
          ).then((m) => m.ConfigurarFlujoComponent),
      },
      {
        path: 'admin/notificaciones',
        loadComponent: () =>
          import(
            './features/admin/notificaciones/notificaciones.component'
          ).then((m) => m.NotificacionesComponent),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
