import { Component, inject, signal, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { SolicitudService } from '../../../core/services/solicitud.service';
import { AuthService } from '../../../core/services/auth.service';
import { FlujoAprobacion, Requisito } from '../../../core/models/solicitud.model';

@Component({
  selector: 'app-nueva-solicitud',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="max-w-2xl mx-auto">
      <div class="mb-8">
        <h1 class="text-2xl font-semibold text-gray-800">Nueva Solicitud</h1>
        <p class="text-sm text-gray-500 mt-1">Crear una solicitud de compra de bien o servicio</p>
      </div>

      @if (success()) {
        <div class="mb-4 p-3 bg-emerald-50 text-emerald-600 text-sm rounded-lg">{{ success() }}</div>
      }
      @if (error()) {
        <div class="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg">{{ error() }}</div>
      }

      <form (submit)="onSubmit($event)" class="space-y-6">
        <div class="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
          <h3 class="font-medium text-gray-800">Información General</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div class="sm:col-span-2">
              <label class="block text-sm font-medium text-gray-700 mb-1.5">Título</label>
              <input type="text" [(ngModel)]="form.titulo" name="titulo" required
                class="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                placeholder="Ej: Compra de productos de limpieza" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1.5">Tipo</label>
              <select [(ngModel)]="form.tipo" name="tipo" required
                class="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent">
                <option value="bien">Bien</option>
                <option value="servicio">Servicio</option>
              </select>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1.5">Categoría</label>
              <input type="text" [(ngModel)]="form.categoria" name="categoria" required
                class="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                placeholder="Ej: Limpieza, Papelería, Equipo" />
            </div>
            <div class="sm:col-span-2">
              <label class="block text-sm font-medium text-gray-700 mb-1.5">Descripción</label>
              <textarea [(ngModel)]="form.descripcion" name="descripcion" required rows="3"
                class="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-none"
                placeholder="Describa el bien o servicio solicitado..."></textarea>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
          <h3 class="font-medium text-gray-800">Detalles</h3>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1.5">Cantidad</label>
              <input type="number" [(ngModel)]="form.cantidad" name="cantidad" required min="1"
                class="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1.5">Unidad</label>
              <input type="text" [(ngModel)]="form.unidad" name="unidad" required
                class="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                placeholder="Pza, Kg, Litro, Servicio" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1.5">Monto Estimado (Bs.)</label>
              <input type="number" [(ngModel)]="form.montoEstimado" name="montoEstimado" required min="0" step="0.01"
                class="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent" />
            </div>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1.5">Fecha Requerida</label>
              <input type="date" [(ngModel)]="form.fechaRequerida" name="fechaRequerida" required
                class="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1.5">Centro de Costo</label>
              <input type="text" [(ngModel)]="form.centroCosto" name="centroCosto"
                class="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                placeholder="Opcional" />
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1.5">Proveedor Sugerido</label>
            <input type="text" [(ngModel)]="form.proveedorSugerido" name="proveedorSugerido"
              class="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              placeholder="Opcional" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1.5">Justificación</label>
            <textarea [(ngModel)]="form.justificacion" name="justificacion" required rows="3"
              class="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-none"
              placeholder="Explique por qué se necesita esta compra..."></textarea>
          </div>
        </div>

        @if (flujos().length > 0) {
          <div class="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
            <h3 class="font-medium text-gray-800">Flujo de Aprobación</h3>
            <p class="text-sm text-gray-500">Seleccione el flujo para esta solicitud</p>
            <div class="space-y-2">
              @for (flujo of flujos(); track flujo.id) {
                <label class="flex items-center gap-3 p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                  [class.border-emerald-500]="flujoSeleccionado()?.id === flujo.id"
                  [class.bg-emerald-50]="flujoSeleccionado()?.id === flujo.id">
                  <input type="radio" name="flujo" [value]="flujo.id"
                    (change)="flujoSeleccionado.set(flujo)"
                    class="w-4 h-4 text-emerald-600" />
                  <div>
                    <p class="text-sm font-medium text-gray-800">{{ flujo.nombre }}</p>
                    <p class="text-xs text-gray-500">{{ flujo.pasos.length }} nivel{{ flujo.pasos.length > 1 ? 'es' : '' }}</p>
                  </div>
                </label>
              }
            </div>
          </div>
        }

        <div class="bg-white rounded-2xl border border-gray-100 p-6 space-y-4">
          <h3 class="font-medium text-gray-800">Requisitos</h3>
          <p class="text-sm text-gray-500">Agregue los requisitos que las oficinas deben verificar antes de aprobar</p>
          <div class="space-y-2">
            @for (req of requisitos; track req.id) {
              <div class="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                <span class="flex-1 text-sm text-gray-700">{{ req.nombre }}</span>
                <button type="button" (click)="removeRequisito(req.id)"
                  class="p-1 text-gray-400 hover:text-red-500 rounded transition-colors">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M6 18L18 6M6 6l12 12"/>
                  </svg>
                </button>
              </div>
            }
          </div>
          <div class="flex gap-2">
            <input type="text" [(ngModel)]="nuevoRequisito" placeholder="Escriba un requisito..."
              class="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            <button type="button" (click)="addRequisito()" [disabled]="!nuevoRequisito.trim()"
              class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50">
              Agregar
            </button>
          </div>
        </div>

        <div class="flex gap-3">
          <button type="submit" [disabled]="loading()"
            class="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50">
            {{ loading() ? 'Enviando...' : 'Enviar Solicitud' }}
          </button>
          <a routerLink="/solicitudes"
            class="px-6 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium rounded-lg transition-colors text-center">
            Cancelar
          </a>
        </div>
      </form>
    </div>
  `,
})
export class NuevaSolicitudComponent implements OnInit {
  private solicitudService = inject(SolicitudService);
  private auth = inject(AuthService);
  private router = inject(Router);

  flujos = signal<FlujoAprobacion[]>([]);
  flujoSeleccionado = signal<FlujoAprobacion | null>(null);
  error = signal('');
  success = signal('');
  loading = signal(false);

  requisitos: Requisito[] = [];
  nuevoRequisito = '';

  form = {
    titulo: '',
    descripcion: '',
    tipo: 'bien' as 'bien' | 'servicio',
    categoria: '',
    cantidad: 1,
    unidad: 'Pza',
    montoEstimado: 0,
    fechaRequerida: '',
    justificacion: '',
    proveedorSugerido: '',
    centroCosto: '',
  };

  ngOnInit() {
    this.solicitudService.getFlujoAprobacion().subscribe((flujos) => {
      this.flujos.set(flujos);
      if (flujos.length === 1) this.flujoSeleccionado.set(flujos[0]);
    });
  }

  addRequisito() {
    if (!this.nuevoRequisito.trim()) return;
    const id = 'req_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
    this.requisitos.push({
      id,
      nombre: this.nuevoRequisito.trim(),
      completado: false,
      observacion: '',
      verificadoPor: null,
      fechaVerificacion: null,
    });
    this.nuevoRequisito = '';
  }

  removeRequisito(id: string) {
    this.requisitos = this.requisitos.filter((r) => r.id !== id);
  }

  onSubmit(e: Event) {
    e.preventDefault();
    this.error.set('');
    this.loading.set(true);

    const uid = this.auth.uid;
    if (!uid) {
      this.error.set('Debe estar autenticado');
      this.loading.set(false);
      return;
    }

    const user = this.auth.currentUser();
    const nombre = user?.nombre || 'Usuario';

    let cadena = this.flujoSeleccionado()?.pasos || [];
    if (cadena.length === 0) {
      cadena = [{ oficina: 'Admin', rolRequerido: 'admin', orden: 0 }];
    }

    const primerEstado: string = `pendiente_${cadena[0].rolRequerido}`;

    this.solicitudService.createSolicitud({
      ...this.form,
      estado: primerEstado as any,
      creadoPorUid: uid,
      creadoPorNombre: nombre,
      cadenaAprobacion: cadena,
      nivelActual: 0,
      requisitos: this.requisitos,
      historialAprobaciones: [
        {
          aprobadorUid: uid,
          aprobadorNombre: nombre,
          oficina: 'Origen',
          accion: 'creado',
          comentario: 'Solicitud creada',
          fecha: new Date(),
        },
      ],
    }).subscribe({
      next: () => {
        this.success.set('Solicitud creada exitosamente');
        setTimeout(() => this.router.navigate(['/solicitudes']), 1500);
      },
      error: () => {
        this.error.set('Error al crear la solicitud');
        this.loading.set(false);
      },
    });
  }
}
