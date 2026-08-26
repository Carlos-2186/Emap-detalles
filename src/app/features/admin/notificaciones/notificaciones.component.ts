import { Component, inject, signal, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe, NgClass } from '@angular/common';
import { SolicitudService } from '../../../core/services/solicitud.service';
import { Notificacion } from '../../../core/models/solicitud.model';

@Component({
  selector: 'app-notificaciones',
  standalone: true,
  imports: [RouterLink, DatePipe, NgClass],
  template: `
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-semibold text-gray-800">Notificaciones</h1>
          <p class="text-sm text-gray-500 mt-1">Alertas y avisos del sistema</p>
        </div>
        @if (notificaciones().filter(n => !n.leida).length > 0) {
          <button (click)="marcarTodasLeidas()"
            class="px-4 py-2 text-sm font-medium text-emerald-600 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors">
            Marcar todas como leídas
          </button>
        }
      </div>

      @if (notificaciones().length > 0) {
        <div class="space-y-3">
          @for (notif of notificaciones(); track notif.id) {
            <div class="bg-white rounded-xl border overflow-hidden transition-colors"
              [ngClass]="notif.leida ? 'border-gray-100' : 'border-indigo-200 bg-indigo-50/30'">
              <div class="p-4 flex items-start gap-4">
                <div class="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
                  [ngClass]="getIconClass(notif)">
                  @if (notif.tipo === 'solicitud_terminada') {
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                  } @else if (notif.tipo === 'derivacion') {
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
                    </svg>
                  } @else {
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>
                    </svg>
                  }
                </div>
                <div class="flex-1">
                  <div class="flex items-center gap-2">
                    <h4 class="text-sm font-medium text-gray-800">{{ notif.titulo }}</h4>
                    @if (!notif.leida) {
                      <span class="w-2 h-2 bg-indigo-500 rounded-full"></span>
                    }
                  </div>
                  <p class="text-sm text-gray-600 mt-1">{{ notif.mensaje }}</p>
                  <p class="text-xs text-gray-400 mt-2">{{ notif.createdAt | date:'dd/MM/yyyy HH:mm' }}</p>
                </div>
                <div class="flex items-center gap-2">
                  @if (notif.solicitudId) {
                    <a [routerLink]="['/solicitudes', notif.solicitudId]"
                      class="px-3 py-1.5 text-xs font-medium text-emerald-600 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors">
                      Ver Solicitud
                    </a>
                  }
                  @if (!notif.leida) {
                    <button (click)="marcarLeida(notif)"
                      class="px-3 py-1.5 text-xs font-medium text-gray-500 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors">
                      ✓ Leída
                    </button>
                  }
                </div>
              </div>
            </div>
          }
        </div>
      } @else {
        <div class="bg-white rounded-xl border border-gray-100 p-12 text-center">
          <svg class="w-12 h-12 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>
          </svg>
          <p class="text-gray-500 font-medium">No hay notificaciones</p>
          <p class="text-sm text-gray-400 mt-1">Las alertas del sistema aparecerán aquí</p>
        </div>
      }
    </div>
  `,
})
export class NotificacionesComponent implements OnInit {
  private solicitudService = inject(SolicitudService);

  notificaciones = signal<Notificacion[]>([]);

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.solicitudService.getNotificacionesAdmin().subscribe((notifs) => {
      this.notificaciones.set(notifs);
    });
  }

  getIconClass(notif: Notificacion): string {
    if (notif.tipo === 'solicitud_terminada') return 'bg-indigo-100 text-indigo-600';
    if (notif.tipo === 'derivacion') return 'bg-blue-100 text-blue-600';
    return 'bg-amber-100 text-amber-600';
  }

  marcarLeida(notif: Notificacion) {
    this.solicitudService.marcarNotificacionLeida(notif.id).subscribe(() => {
      this.cargar();
    });
  }

  marcarTodasLeidas() {
    const noLeidas = this.notificaciones().filter(n => !n.leida);
    let completadas = 0;
    if (noLeidas.length === 0) return;
    for (const n of noLeidas) {
      this.solicitudService.marcarNotificacionLeida(n.id).subscribe(() => {
        completadas++;
        if (completadas === noLeidas.length) this.cargar();
      });
    }
  }
}
