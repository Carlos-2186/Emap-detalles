import { Component, inject, signal, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DatePipe, DecimalPipe, NgClass } from '@angular/common';
import { SolicitudService } from '../../../core/services/solicitud.service';
import { Solicitud } from '../../../core/models/solicitud.model';

@Component({
  selector: 'app-lista-solicitudes',
  standalone: true,
  imports: [RouterLink, FormsModule, NgClass, DatePipe, DecimalPipe],
  template: `
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-semibold text-gray-800">Solicitudes</h1>
          <p class="text-sm text-gray-500 mt-1">Gestión de solicitudes de bienes y servicios</p>
        </div>
        <a routerLink="/solicitudes/nueva"
          class="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-colors">
          + Nueva Solicitud
        </a>
      </div>

      <div class="bg-white rounded-xl border border-gray-100 p-4 flex flex-wrap gap-3">
        <select [(ngModel)]="filtroEstado" (ngModelChange)="applyFilter()"
          class="px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500">
          <option value="">Todos los estados</option>
          <option value="pendiente_admin">Pendiente Admin</option>
          <option value="pendiente_almacen">Pendiente Almacén</option>
          <option value="pendiente_contabilidad">Pendiente Contabilidad</option>
          <option value="aprobada">Aprobada</option>
          <option value="rechazada">Rechazada</option>
          <option value="terminada">Terminada</option>
        </select>

        <select [(ngModel)]="filtroTipo" (ngModelChange)="applyFilter()"
          class="px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500">
          <option value="">Todos los tipos</option>
          <option value="bien">Bien</option>
          <option value="servicio">Servicio</option>
        </select>

        <input type="text" [(ngModel)]="busqueda" (ngModelChange)="applyFilter()" placeholder="Buscar..."
          class="px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 flex-1 min-w-[200px]" />
      </div>

      <div class="bg-white rounded-xl border border-gray-100 divide-y divide-gray-50">
        @for (sol of filtered(); track sol.id) {
          <a [routerLink]="['/solicitudes', sol.id]" class="block p-5 hover:bg-gray-50 transition-colors">
            <div class="flex items-start justify-between">
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2">
                  <span class="px-2 py-0.5 text-xs font-medium rounded-full"
                    [ngClass]="sol.tipo === 'bien' ? 'bg-blue-50 text-blue-600' : 'bg-purple-50 text-purple-600'">
                    {{ sol.tipo === 'bien' ? 'Bien' : 'Servicio' }}
                  </span>
                  <span class="px-2 py-0.5 text-xs font-medium rounded-full" [ngClass]="getEstadoClass(sol.estado)">
                    {{ getEstadoLabel(sol.estado) }}
                  </span>
                </div>
                <h3 class="text-sm font-medium text-gray-800 mt-2">{{ sol.titulo }}</h3>
                <p class="text-xs text-gray-500 mt-1">{{ sol.descripcion }}</p>
                <div class="flex items-center gap-4 mt-2 text-xs text-gray-400">
                  <span>Por: {{ sol.creadoPorNombre }}</span>
                  <span>Cantidad: {{ sol.cantidad }} {{ sol.unidad }}</span>
                  <span>Monto: Bs. {{ sol.montoEstimado | number:'1.2-2' }}</span>
                  <span>{{ sol.createdAt | date:'dd/MM/yyyy' }}</span>
                </div>
              </div>
              <svg class="w-5 h-5 text-gray-300 flex-shrink-0 ml-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 5l7 7-7 7"/>
              </svg>
            </div>
          </a>
        } @empty {
          <p class="p-8 text-sm text-gray-400 text-center">No se encontraron solicitudes</p>
        }
      </div>
    </div>
  `,
})
export class ListaSolicitudesComponent implements OnInit {
  private solicitudService = inject(SolicitudService);

  solicitudes = signal<Solicitud[]>([]);
  filtered = signal<Solicitud[]>([]);
  filtroEstado = '';
  filtroTipo = '';
  busqueda = '';

  ngOnInit() {
    this.solicitudService.getSolicitudes().subscribe((sols: Solicitud[]) => {
      this.solicitudes.set(sols);
      this.filtered.set(sols);
    });
  }

  applyFilter() {
    let result = this.solicitudes();

    if (this.filtroEstado) {
      result = result.filter((s) => s.estado === this.filtroEstado);
    }
    if (this.filtroTipo) {
      result = result.filter((s) => s.tipo === this.filtroTipo);
    }
    if (this.busqueda) {
      const term = this.busqueda.toLowerCase();
      result = result.filter(
        (s) =>
          s.titulo.toLowerCase().includes(term) ||
          s.descripcion.toLowerCase().includes(term) ||
          s.creadoPorNombre.toLowerCase().includes(term),
      );
    }

    this.filtered.set(result);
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
