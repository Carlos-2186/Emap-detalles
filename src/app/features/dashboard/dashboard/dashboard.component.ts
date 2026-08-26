import { Component, inject, signal, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgClass } from '@angular/common';
import { SolicitudService } from '../../../core/services/solicitud.service';
import { Solicitud } from '../../../core/models/solicitud.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, NgClass],
  template: `
    <div class="space-y-6">
      <div>
        <h1 class="text-2xl font-semibold text-gray-800">Dashboard</h1>
        <p class="text-sm text-gray-500 mt-1">Resumen del sistema de bienes y servicios</p>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div class="bg-white rounded-xl border border-gray-100 p-5">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-500">Total Solicitudes</p>
              <p class="text-2xl font-semibold text-gray-800 mt-1">{{ total() }}</p>
            </div>
            <div class="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center">
              <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
              </svg>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-xl border border-gray-100 p-5">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-500">Pendientes</p>
              <p class="text-2xl font-semibold text-amber-600 mt-1">{{ pendientes() }}</p>
            </div>
            <div class="w-10 h-10 bg-amber-50 rounded-lg flex items-center justify-center">
              <svg class="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-xl border border-gray-100 p-5">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-500">Aprobadas</p>
              <p class="text-2xl font-semibold text-emerald-600 mt-1">{{ aprobadas() }}</p>
            </div>
            <div class="w-10 h-10 bg-emerald-50 rounded-lg flex items-center justify-center">
              <svg class="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M5 13l4 4L19 7"/>
              </svg>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-xl border border-gray-100 p-5">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-500">Rechazadas</p>
              <p class="text-2xl font-semibold text-red-600 mt-1">{{ rechazadas() }}</p>
            </div>
            <div class="w-10 h-10 bg-red-50 rounded-lg flex items-center justify-center">
              <svg class="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-xl border border-gray-100 p-5">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-500">Terminadas</p>
              <p class="text-2xl font-semibold text-indigo-600 mt-1">{{ terminadas() }}</p>
            </div>
            <div class="w-10 h-10 bg-indigo-50 rounded-lg flex items-center justify-center">
              <svg class="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
            </div>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <a routerLink="/solicitudes/nueva" class="bg-white rounded-xl border border-gray-100 p-6 hover:shadow-sm transition-shadow block">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center">
              <svg class="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 4v16m8-8H4"/>
              </svg>
            </div>
            <div>
              <p class="font-medium text-gray-800">Nueva Solicitud</p>
              <p class="text-sm text-gray-500">Crear solicitud de bien o servicio</p>
            </div>
          </div>
        </a>

        <a routerLink="/solicitudes" class="bg-white rounded-xl border border-gray-100 p-6 hover:shadow-sm transition-shadow block">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center">
              <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
              </svg>
            </div>
            <div>
              <p class="font-medium text-gray-800">Ver Solicitudes</p>
              <p class="text-sm text-gray-500">Revisar todas las solicitudes</p>
            </div>
          </div>
        </a>
      </div>

      <div class="bg-white rounded-xl border border-gray-100">
        <div class="p-5 border-b border-gray-50">
          <h2 class="font-medium text-gray-800">Últimas Solicitudes</h2>
        </div>
        <div class="divide-y divide-gray-50">
          @for (sol of ultimas(); track sol.id) {
            <a [routerLink]="['/solicitudes', sol.id]" class="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors">
              <div class="flex items-center gap-3">
                <div class="w-8 h-8 rounded-lg flex items-center justify-center"
                  [ngClass]="sol.tipo === 'bien' ? 'bg-blue-50' : 'bg-purple-50'">
                  <span class="text-xs font-medium"
                    [ngClass]="sol.tipo === 'bien' ? 'text-blue-600' : 'text-purple-600'">
                    {{ sol.tipo === 'bien' ? 'B' : 'S' }}
                  </span>
                </div>
                <div>
                  <p class="text-sm font-medium text-gray-800">{{ sol.titulo }}</p>
                  <p class="text-xs text-gray-500">{{ sol.creadoPorNombre }}</p>
                </div>
              </div>
              <span class="px-2.5 py-1 text-xs font-medium rounded-full"
                [ngClass]="getEstadoClass(sol.estado)">
                {{ getEstadoLabel(sol.estado) }}
              </span>
            </a>
          } @empty {
            <p class="p-6 text-sm text-gray-400 text-center">No hay solicitudes aún</p>
          }
        </div>
      </div>
    </div>
  `,
})
export class DashboardComponent implements OnInit {
  private solicitudService = inject(SolicitudService);

  solicitudes = signal<Solicitud[]>([]);
  total = signal(0);
  pendientes = signal(0);
  aprobadas = signal(0);
  rechazadas = signal(0);
  terminadas = signal(0);
  ultimas = signal<Solicitud[]>([]);

  ngOnInit() {
    this.solicitudService.getSolicitudes().subscribe((sols: Solicitud[]) => {
      this.solicitudes.set(sols);
      this.total.set(sols.length);
      this.pendientes.set(
        sols.filter((s: Solicitud) => s.estado.includes('pendiente')).length,
      );
      this.aprobadas.set(sols.filter((s: Solicitud) => s.estado === 'aprobada').length);
      this.rechazadas.set(sols.filter((s: Solicitud) => s.estado === 'rechazada').length);
      this.terminadas.set(sols.filter((s: Solicitud) => s.estado === 'terminada').length);
      this.ultimas.set(sols.slice(0, 5));
    });
  }

  getEstadoClass(estado: string): string {
    const classes: Record<string, string> = {
      borrador: 'bg-gray-100 text-gray-600',
      pendiente_admin: 'bg-amber-50 text-amber-700',
      pendiente_gerencia: 'bg-rose-50 text-rose-700',
      pendiente_almacen: 'bg-blue-50 text-blue-700',
      pendiente_contabilidad: 'bg-purple-50 text-purple-700',
      pendiente_comercializadora: 'bg-cyan-50 text-cyan-700',
      pendiente_custom: 'bg-indigo-50 text-indigo-700',
      aprobada: 'bg-emerald-50 text-emerald-700',
      rechazada: 'bg-red-50 text-red-700',
      terminada: 'bg-indigo-50 text-indigo-700',
    };
    return classes[estado] || 'bg-gray-100 text-gray-600';
  }

  getEstadoLabel(estado: string): string {
    const labels: Record<string, string> = {
      borrador: 'Borrador',
      pendiente_admin: 'Pend. Admin',
      pendiente_gerencia: 'Pend. Gerencia',
      pendiente_almacen: 'Pend. Almacén',
      pendiente_contabilidad: 'Pend. Contab.',
      pendiente_comercializadora: 'Pend. Comercial.',
      pendiente_custom: 'Pendiente',
      aprobada: 'Aprobada',
      rechazada: 'Rechazada',
      terminada: 'Terminada',
    };
    return labels[estado] || estado;
  }
}
