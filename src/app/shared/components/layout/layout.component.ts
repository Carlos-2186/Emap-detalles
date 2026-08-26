import { Component, inject, signal, OnInit } from '@angular/core';
import { RouterLink, RouterOutlet, RouterLinkActive } from '@angular/router';
import { DatePipe } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { UserService } from '../../../core/services/user.service';
import { SolicitudService } from '../../../core/services/solicitud.service';
import { AppUser } from '../../../core/models/user.model';
import { Notificacion } from '../../../core/models/solicitud.model';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, DatePipe],
  template: `
    <div class="flex h-screen bg-gray-50">
      <aside
        class="fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 transform transition-transform duration-200 ease-in-out"
        [class.-translate-x-full]="sidebarClosed()"
        [class.translate-x-0]="!sidebarClosed()"
      >
        <div class="flex items-center justify-center h-16 border-b border-gray-100">
          <div class="flex items-center gap-2">
            <div class="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center">
              <span class="text-white font-bold text-sm">E</span>
            </div>
            <span class="text-lg font-semibold text-gray-800">EMAP</span>
          </div>
        </div>

        <nav class="p-4 space-y-1">
          <a routerLink="/" routerLinkActive="bg-emerald-50 text-emerald-700" [routerLinkActiveOptions]="{exact: true}"
            class="flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-gray-600 rounded-lg hover:bg-gray-50 transition-colors">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/>
            </svg>
            Dashboard
          </a>
          <a routerLink="/solicitudes/nueva" routerLinkActive="bg-emerald-50 text-emerald-700"
            class="flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-gray-600 rounded-lg hover:bg-gray-50 transition-colors">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 4v16m8-8H4"/>
            </svg>
            Nueva Solicitud
          </a>
          <a routerLink="/solicitudes" routerLinkActive="bg-emerald-50 text-emerald-700"
            class="flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-gray-600 rounded-lg hover:bg-gray-50 transition-colors">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
            </svg>
            Solicitudes
          </a>

          @if (appUser()?.rol === 'admin') {
            <div class="pt-4 pb-2">
              <p class="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider">Administración</p>
            </div>
            <a routerLink="/admin/aprobacion" routerLinkActive="bg-emerald-50 text-emerald-700"
              class="flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-gray-600 rounded-lg hover:bg-gray-50 transition-colors">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              Aprobación
            </a>
            <a routerLink="/admin/notificaciones" routerLinkActive="bg-emerald-50 text-emerald-700"
              class="flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-gray-600 rounded-lg hover:bg-gray-50 transition-colors">
              <div class="relative">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>
                </svg>
                @if (notificacionesPendientes() > 0) {
                  <span class="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                    {{ notificacionesPendientes() > 9 ? '9+' : notificacionesPendientes() }}
                  </span>
                }
              </div>
              Notificaciones
            </a>
            <a routerLink="/admin/hoja-ruta" routerLinkActive="bg-emerald-50 text-emerald-700"
              class="flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-gray-600 rounded-lg hover:bg-gray-50 transition-colors">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
              </svg>
              Hoja de Ruta
            </a>
            <a routerLink="/admin/usuarios" routerLinkActive="bg-emerald-50 text-emerald-700"
              class="flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-gray-600 rounded-lg hover:bg-gray-50 transition-colors">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"/>
              </svg>
              Usuarios
            </a>
            <a routerLink="/admin/flujo" routerLinkActive="bg-emerald-50 text-emerald-700"
              class="flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-gray-600 rounded-lg hover:bg-gray-50 transition-colors">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M13 5l7 7-7 7M5 5l7 7-7 7"/>
              </svg>
              Flujo de Aprobación
            </a>
          }
        </nav>

        <div class="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-100">
          <div class="flex items-center gap-3">
            <div class="w-9 h-9 bg-gray-100 rounded-full flex items-center justify-center">
              <span class="text-sm font-medium text-gray-600">{{ getInitials() }}</span>
            </div>
            <div class="flex-1 min-w-0">
              <p class="text-sm font-medium text-gray-800 truncate">{{ appUser()?.nombre || 'Usuario' }}</p>
              <p class="text-xs text-gray-500 capitalize">{{ appUser()?.rol }}</p>
            </div>
            <button (click)="logout()" class="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors" title="Cerrar sesión">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
              </svg>
            </button>
          </div>
        </div>
      </aside>

      <div class="flex-1 ml-64">
        <header class="sticky top-0 z-40 h-16 bg-white/80 backdrop-blur-sm border-b border-gray-100 flex items-center justify-between px-6">
          <button (click)="toggleSidebar()" class="p-2 text-gray-500 hover:text-gray-700 rounded-lg hover:bg-gray-100 transition-colors lg:hidden">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 6h16M4 12h16M4 18h16"/>
            </svg>
          </button>
          <div></div>
          <div class="flex items-center gap-3">
            <span class="text-sm text-gray-500">{{ today | date:'fullDate' }}</span>
          </div>
        </header>

        <main class="p-6">
          <router-outlet />
        </main>
      </div>

      @if (!sidebarClosed()) {
        <div class="fixed inset-0 bg-black/20 z-40 lg:hidden" (click)="toggleSidebar()"></div>
      }
    </div>
  `,
})
export class LayoutComponent implements OnInit {
  private auth = inject(AuthService);
  private userService = inject(UserService);
  private solicitudService = inject(SolicitudService);

  sidebarClosed = signal(false);
  appUser = signal<AppUser | null>(null);
  notificacionesPendientes = signal(0);
  today = new Date();
  private notifInterval: any;

  ngOnInit() {
    this.appUser.set(this.auth.currentUser());
    const uid = this.auth.uid;
    if (uid) {
      this.userService.getUser(uid).subscribe((user) => {
        if (user) this.appUser.set(user as AppUser);
        if (user?.rol === 'admin') {
          this.cargarNotificaciones();
          this.notifInterval = setInterval(() => this.cargarNotificaciones(), 15000);
        }
      });
    }
  }

  cargarNotificaciones() {
    this.solicitudService.getNotificacionesPendientesAdmin().subscribe((count) => {
      this.notificacionesPendientes.set(count);
    });
  }

  toggleSidebar() {
    this.sidebarClosed.update((v) => !v);
  }

  getInitials(): string {
    const nombre = this.appUser()?.nombre || 'U';
    return nombre
      .split(' ')
      .map((n: string) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  logout() {
    if (this.notifInterval) clearInterval(this.notifInterval);
    this.auth.logout();
  }
}
