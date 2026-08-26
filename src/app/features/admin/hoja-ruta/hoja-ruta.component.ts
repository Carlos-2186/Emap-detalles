import { Component, inject, signal, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe, DecimalPipe, NgClass, TitleCasePipe } from '@angular/common';
import { SolicitudService } from '../../../core/services/solicitud.service';
import { HojaRuta, Solicitud, Derivacion } from '../../../core/models/solicitud.model';

@Component({
  selector: 'app-hoja-ruta',
  standalone: true,
  imports: [RouterLink, DatePipe, DecimalPipe, NgClass, TitleCasePipe],
  template: `
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-semibold text-gray-800">Hoja de Ruta</h1>
          <p class="text-sm text-gray-500 mt-1">Registro de correspondencia y derivación de solicitudes</p>
        </div>
      </div>

      <!-- Resumen stats -->
      <div class="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div class="bg-white rounded-xl border border-gray-100 p-4">
          <p class="text-sm text-gray-500">Total Hojas</p>
          <p class="text-2xl font-semibold text-gray-800 mt-1">{{ hojas().length }}</p>
        </div>
        <div class="bg-white rounded-xl border border-gray-100 p-4">
          <p class="text-sm text-gray-500">En Trámite</p>
          <p class="text-2xl font-semibold text-amber-600 mt-1">{{ enTramite() }}</p>
        </div>
        <div class="bg-white rounded-xl border border-gray-100 p-4">
          <p class="text-sm text-gray-500">Aprobadas</p>
          <p class="text-2xl font-semibold text-emerald-600 mt-1">{{ aprobadas() }}</p>
        </div>
        <div class="bg-white rounded-xl border border-gray-100 p-4">
          <p class="text-sm text-gray-500">Derivaciones</p>
          <p class="text-2xl font-semibold text-blue-600 mt-1">{{ totalDerivaciones() }}</p>
        </div>
      </div>

      <!-- Lista de hojas de ruta -->
      <div class="space-y-4">
        @for (hoja of hojas(); track hoja.id) {
          <div class="bg-white rounded-xl border border-gray-100 overflow-hidden">
            <!-- Encabezado -->
            <div class="p-5 border-b border-gray-50">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 bg-emerald-50 rounded-lg flex items-center justify-center">
                    <span class="text-sm font-bold text-emerald-700">{{ hoja.numeroCorrelativo }}</span>
                  </div>
                  <div>
                    <h3 class="text-sm font-medium text-gray-800">{{ hoja.solicitudTitulo }}</h3>
                    <div class="flex items-center gap-3 mt-1 text-xs text-gray-400">
                      <span>{{ hoja.creadoPorNombre }}</span>
                      <span>•</span>
                      <span class="capitalize">{{ hoja.solicitudTipo }}</span>
                      <span>•</span>
                      <span>Bs. {{ hoja.solicitudMonto | number:'1.2-2' }}</span>
                      <span>•</span>
                      <span>{{ hoja.fechaCreacion | date:'dd/MM/yyyy HH:mm' }}</span>
                    </div>
                  </div>
                </div>
                <div class="flex items-center gap-2">
                  <span class="px-2.5 py-1 text-xs font-medium rounded-full"
                    [ngClass]="getEstadoClass(hoja.estadoActual)">
                    {{ getEstadoLabel(hoja.estadoActual) }}
                  </span>
                  <button (click)="toggleDetalle(hoja.id)"
                    class="p-1.5 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"
                        [attr.d]="detalleAbierto() === hoja.id ? 'M5 15l7-7 7 7' : 'M19 9l-7 7-7-7'"/>
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            <!-- Detalle: Timeline de derivaciones -->
            @if (detalleAbierto() === hoja.id) {
              <div class="p-5">
                @if (hoja.derivaciones.length > 0) {
                  <div class="space-y-0">
                    @for (der of hoja.derivaciones; track der.id; let i = $index; let last = $last) {
                      <div class="flex gap-4">
                        <!-- Línea vertical -->
                        <div class="flex flex-col items-center">
                          <div class="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                            [ngClass]="getDerivacionIconClass(der.estado)">
                            @if (der.estado === 'aprobado') {
                              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                              </svg>
                            } @else if (der.estado === 'rechazado') {
                              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                              </svg>
                            } @else if (der.estado === 'vencido') {
                              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                              </svg>
                            } @else {
                              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 5l7 7-7 7M5 5l7 7-7 7"/>
                              </svg>
                            }
                          </div>
                          @if (!last) {
                            <div class="w-0.5 flex-1 bg-gray-200 min-h-[40px]"></div>
                          }
                        </div>

                        <!-- Contenido -->
                        <div class="flex-1 pb-6">
                          <div class="flex items-center gap-2">
                            <span class="text-sm font-medium text-gray-800">{{ der.nombreDerivo }}</span>
                            <span class="text-xs text-gray-400">derivó a</span>
                            <span class="text-sm font-medium text-gray-800">{{ der.oficinaDestino }}</span>
                            <span class="px-1.5 py-0.5 text-[10px] font-medium rounded-full"
                              [ngClass]="getDerivacionEstadoClass(der.estado)">
                              {{ der.estado | titlecase }}
                            </span>
                          </div>
                          <p class="text-xs text-gray-500 mt-1">{{ der.comentario }}</p>
                          <div class="flex items-center gap-4 mt-1 text-[11px] text-gray-400">
                            <span>{{ der.fechaDerivacion | date:'dd/MM/yyyy HH:mm' }}</span>
                            <span>Límite: {{ der.fechaLimite | date:'HH:mm' }} ({{ der.minutosLimite }} min)</span>
                          </div>
                        </div>
                      </div>
                    }
                  </div>
                } @else {
                  <p class="text-sm text-gray-400 text-center py-4">Sin derivaciones registradas</p>
                }

                <div class="mt-3 pt-3 border-t border-gray-100">
                  <a [routerLink]="['/solicitudes', hoja.solicitudId]"
                    class="text-sm text-emerald-600 hover:text-emerald-700 font-medium">
                    Ver solicitud completa →
                  </a>
                </div>
              </div>
            }
          </div>
        } @empty {
          <div class="bg-white rounded-xl border border-gray-100 p-12 text-center">
            <svg class="w-12 h-12 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
            </svg>
            <p class="text-gray-500 font-medium">No hay hojas de ruta</p>
            <p class="text-sm text-gray-400 mt-1">Se generarán automáticamente al crear derivaciones</p>
          </div>
        }
      </div>
    </div>
  `,
})
export class HojaRutaComponent implements OnInit {
  private solicitudService = inject(SolicitudService);

  hojas = signal<HojaRuta[]>([]);
  detalleAbierto = signal<string | null>(null);
  enTramite = signal(0);
  aprobadas = signal(0);
  totalDerivaciones = signal(0);

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    this.solicitudService.getHojasRuta().subscribe((hojas) => {
      this.hojas.set(hojas);
      this.enTramite.set(hojas.filter((h) => h.estadoActual !== 'aprobada' && h.estadoActual !== 'rechazada').length);
      this.aprobadas.set(hojas.filter((h) => h.estadoActual === 'aprobada').length);
      this.totalDerivaciones.set(hojas.reduce((sum, h) => sum + h.derivaciones.length, 0));
    });
  }

  toggleDetalle(id: string) {
    this.detalleAbierto.set(this.detalleAbierto() === id ? null : id);
  }

  getEstadoClass(estado: string): string {
    const classes: Record<string, string> = {
      pendiente_admin: 'bg-amber-50 text-amber-700',
      pendiente_gerencia: 'bg-rose-50 text-rose-700',
      pendiente_almacen: 'bg-blue-50 text-blue-700',
      pendiente_contabilidad: 'bg-purple-50 text-purple-700',
      pendiente_comercializadora: 'bg-cyan-50 text-cyan-700',
      aprobada: 'bg-emerald-50 text-emerald-700',
      rechazada: 'bg-red-50 text-red-700',
    };
    return classes[estado] || 'bg-gray-100 text-gray-600';
  }

  getEstadoLabel(estado: string): string {
    const labels: Record<string, string> = {
      pendiente_admin: 'Pend. Admin',
      pendiente_gerencia: 'Pend. Gerencia',
      pendiente_almacen: 'Pend. Almacén',
      pendiente_contabilidad: 'Pend. Contab.',
      pendiente_comercializadora: 'Pend. Comercial.',
      aprobada: 'Aprobada',
      rechazada: 'Rechazada',
    };
    return labels[estado] || estado;
  }

  getDerivacionIconClass(estado: string): string {
    const classes: Record<string, string> = {
      pendiente: 'bg-amber-100 text-amber-600',
      visto: 'bg-blue-100 text-blue-600',
      aprobado: 'bg-emerald-100 text-emerald-600',
      rechazado: 'bg-red-100 text-red-600',
      vencido: 'bg-red-100 text-red-600',
    };
    return classes[estado] || 'bg-gray-100 text-gray-600';
  }

  getDerivacionEstadoClass(estado: string): string {
    const classes: Record<string, string> = {
      pendiente: 'bg-amber-50 text-amber-700',
      visto: 'bg-blue-50 text-blue-700',
      aprobado: 'bg-emerald-50 text-emerald-700',
      rechazado: 'bg-red-50 text-red-700',
      vencido: 'bg-red-50 text-red-700',
    };
    return classes[estado] || 'bg-gray-100 text-gray-600';
  }
}
