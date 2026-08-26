import { Component, inject, signal, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SolicitudService } from '../../../core/services/solicitud.service';
import { FlujoAprobacion, AprobacionPaso } from '../../../core/models/solicitud.model';

@Component({
  selector: 'app-configurar-flujo',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="space-y-6">
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-2xl font-semibold text-gray-800">Flujo de Aprobación</h1>
          <p class="text-sm text-gray-500 mt-1">Configurar las cadenas de aprobación para solicitudes</p>
        </div>
        <button (click)="showForm.set(!showForm())"
          class="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-colors">
          {{ showForm() ? 'Cancelar' : '+ Nuevo Flujo' }}
        </button>
      </div>

      @if (showForm()) {
        <div class="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
          <h3 class="font-medium text-gray-800">Nuevo Flujo de Aprobación</h3>

          @if (error()) {
            <div class="p-3 bg-red-50 text-red-600 text-sm rounded-lg">{{ error() }}</div>
          }

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1.5">Nombre del Flujo</label>
            <input type="text" [(ngModel)]="flujoNombre" required
              class="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              placeholder="Ej: Compra Estándar, Servicio Mayor" />
          </div>

          <div>
            <div class="flex items-center justify-between mb-3">
              <label class="text-sm font-medium text-gray-700">Pasos de Aprobación</label>
              <button (click)="addPaso()" type="button"
                class="px-3 py-1.5 text-xs bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-lg transition-colors">
                + Agregar Paso
              </button>
            </div>

            <div class="space-y-3">
              @for (paso of pasos; track paso.orden; let i = $index) {
                <div class="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <span class="w-7 h-7 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center text-xs font-medium flex-shrink-0">
                    {{ i + 1 }}
                  </span>
                  <input type="text" [(ngModel)]="paso.oficina" placeholder="Nombre de la oficina"
                    class="flex-1 px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                  <select [(ngModel)]="paso.rolRequerido"
                    class="px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500">
                    <option value="admin">Admin</option>
                    <option value="gerencia">Gerencia</option>
                    <option value="almacen">Almacén</option>
                    <option value="contabilidad">Contabilidad</option>
                    <option value="comercializadora">Comercializadora</option>
                  </select>
                  @if (pasos.length > 1) {
                    <button (click)="removePaso(i)" type="button"
                      class="p-2 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M6 18L18 6M6 6l12 12"/>
                      </svg>
                    </button>
                  }
                </div>
              }
            </div>
          </div>

          <button (click)="saveFlujo()" [disabled]="loading()"
            class="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50">
            {{ loading() ? 'Guardando...' : 'Guardar Flujo' }}
          </button>
        </div>
      }

      <!-- Flujos existentes -->
      <div class="space-y-3">
        @for (flujo of flujos(); track flujo.id) {
          <div class="bg-white rounded-xl border border-gray-100 p-5">
            <div class="flex items-center justify-between mb-3">
              <h3 class="font-medium text-gray-800">{{ flujo.nombre }}</h3>
              <button (click)="deleteFlujo(flujo)" class="p-1.5 text-gray-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-colors">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                </svg>
              </button>
            </div>
            <div class="flex items-center gap-2">
              @for (paso of flujo.pasos; track paso.orden; let i = $index) {
                <div class="flex items-center gap-2">
                  <span class="px-2.5 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded-full">
                    {{ paso.oficina }} ({{ paso.rolRequerido }})
                  </span>
                </div>
                @if (i < flujo.pasos.length - 1) {
                  <svg class="w-4 h-4 text-gray-300 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 5l7 7-7 7"/>
                  </svg>
                }
              }
            </div>
          </div>
        } @empty {
          <div class="bg-white rounded-xl border border-gray-100 p-8 text-center">
            <p class="text-sm text-gray-400">No hay flujos configurados. Cree uno para comenzar.</p>
          </div>
        }
      </div>
    </div>
  `,
})
export class ConfigurarFlujoComponent implements OnInit {
  private solicitudService = inject(SolicitudService);

  flujos = signal<FlujoAprobacion[]>([]);
  showForm = signal(false);
  error = signal('');
  loading = signal(false);

  flujoNombre = '';
  pasos: AprobacionPaso[] = [{ oficina: 'Admin', rolRequerido: 'admin', orden: 0 }];

  ngOnInit() {
    this.solicitudService.getFlujoAprobacion().subscribe((flujos) => {
      this.flujos.set(flujos as FlujoAprobacion[]);
    });
  }

  addPaso() {
    this.pasos.push({
      oficina: '',
      rolRequerido: 'almacen',
      orden: this.pasos.length,
    });
  }

  removePaso(index: number) {
    this.pasos.splice(index, 1);
    this.pasos.forEach((p, i) => (p.orden = i));
  }

  async saveFlujo() {
    this.error.set('');

    if (!this.flujoNombre.trim()) {
      this.error.set('Ingrese un nombre para el flujo');
      return;
    }

    if (this.pasos.some((p) => !p.oficina.trim())) {
      this.error.set('Todos los pasos deben tener un nombre de oficina');
      return;
    }

    this.loading.set(true);

    try {
      await this.solicitudService.saveFlujo({
        nombre: this.flujoNombre,
        pasos: this.pasos.map((p, i) => ({ ...p, orden: i })),
      });
      this.flujoNombre = '';
      this.pasos = [{ oficina: 'Admin', rolRequerido: 'admin', orden: 0 }];
      this.showForm.set(false);
    } catch {
      this.error.set('Error al guardar el flujo');
    } finally {
      this.loading.set(false);
    }
  }

  async deleteFlujo(flujo: FlujoAprobacion) {
    if (confirm(`¿Eliminar el flujo "${flujo.nombre}"?`)) {
      await this.solicitudService.deleteFlujo(flujo.id);
    }
  }
}
