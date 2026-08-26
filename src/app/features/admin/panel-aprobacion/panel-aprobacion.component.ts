import { Component, inject, signal, OnInit, OnDestroy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DecimalPipe, NgClass } from '@angular/common';
import { SolicitudService } from '../../../core/services/solicitud.service';
import { AuthService } from '../../../core/services/auth.service';
import { UserService } from '../../../core/services/user.service';
import { Solicitud } from '../../../core/models/solicitud.model';
import { AppUser } from '../../../core/models/user.model';

@Component({
  selector: 'app-panel-aprobacion',
  standalone: true,
  imports: [FormsModule, RouterLink, DecimalPipe, NgClass],
  template: `
    <div class="space-y-6">
      <div>
        <h1 class="text-2xl font-semibold text-gray-800">Panel de Aprobación</h1>
        <p class="text-sm text-gray-500 mt-1">Solicitudes pendientes de revisión - Tiempo máximo de 30 minutos por solicitud</p>
      </div>

      @if (error()) {
        <div class="p-3 bg-red-50 text-red-600 text-sm rounded-lg">{{ error() }}</div>
      }
      @if (success()) {
        <div class="p-3 bg-emerald-50 text-emerald-600 text-sm rounded-lg">{{ success() }}</div>
      }

      <!-- Solicitudes pendientes -->
      @if (pendientes().length > 0) {
        <div class="space-y-4">
          @for (sol of pendientes(); track sol.id) {
            <div class="bg-white rounded-xl border border-gray-100 overflow-hidden">
              <div class="p-5">
                <div class="flex items-start justify-between">
                  <div class="flex-1">
                    <div class="flex items-center gap-2 mb-2">
                      <span class="px-2 py-0.5 text-xs font-medium rounded-full"
                        [ngClass]="sol.tipo === 'bien' ? 'bg-blue-50 text-blue-600' : 'bg-purple-50 text-purple-600'">
                        {{ sol.tipo === 'bien' ? 'Bien' : 'Servicio' }}
                      </span>
                      <span class="px-2 py-0.5 text-xs font-medium rounded-full" [ngClass]="getRolBadgeClass(sol)">
                        {{ getRolLabel(sol) }}
                      </span>
                      <!-- Timer -->
                      @if (getSegundos(sol) > 0) {
                        <span class="px-2 py-0.5 text-xs font-medium rounded-full"
                          [ngClass]="getSegundos(sol) < 300 ? 'bg-red-50 text-red-600 animate-pulse' : 'bg-amber-50 text-amber-600'">
                          ⏱ {{ formatTiempo(sol) }}
                        </span>
                      } @else {
                        <span class="px-2 py-0.5 text-xs font-medium rounded-full bg-red-100 text-red-700">
                          VENCIDO
                        </span>
                      }
                    </div>
                    <h3 class="text-base font-medium text-gray-800">{{ sol.titulo }}</h3>
                    <p class="text-sm text-gray-500 mt-1">{{ sol.descripcion }}</p>
                    <div class="flex items-center gap-4 mt-3 text-xs text-gray-400">
                      <span>Solicitado por: <strong class="text-gray-600">{{ sol.creadoPorNombre }}</strong></span>
                      <span>Categoría: {{ sol.categoria }}</span>
                      <span>Cantidad: {{ sol.cantidad }} {{ sol.unidad }}</span>
                      <span>Monto: Bs. {{ sol.montoEstimado | number:'1.2-2' }}</span>
                    </div>

                    <!-- Derivado a usuario -->
                    @if (sol.derivadoANombre) {
                      <div class="mt-2 flex items-center gap-2">
                        <span class="px-2 py-1 text-xs font-medium rounded-full bg-indigo-50 text-indigo-700">
                          📋 Derivado a: <strong>{{ sol.derivadoANombre }}</strong>
                        </span>
                      </div>
                    }

                    <!-- Barra de progreso del tiempo -->
                    <div class="mt-3">
                      <div class="w-full bg-gray-100 rounded-full h-1.5">
                        <div class="h-1.5 rounded-full transition-all duration-1000"
                          [ngClass]="getSegundos(sol) < 300 ? 'bg-red-500' : getSegundos(sol) < 900 ? 'bg-amber-500' : 'bg-emerald-500'"
                          [style.width.%]="getProgreso(sol)"></div>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Flujo visual -->
                <div class="mt-4 flex items-center gap-2 text-xs">
                  @for (paso of sol.cadenaAprobacion; track paso.orden; let i = $index) {
                    <div class="flex items-center gap-1">
                      <span class="px-2 py-1 rounded-full font-medium"
                        [ngClass]="i < sol.nivelActual ? 'bg-emerald-100 text-emerald-700' :
                                   i === sol.nivelActual ? 'bg-amber-100 text-amber-700 ring-2 ring-amber-300' :
                                   'bg-gray-100 text-gray-400'">
                        {{ i < sol.nivelActual ? '✓' : (i + 1) }} {{ paso.oficina }}
                      </span>
                    </div>
                    @if (i < sol.cadenaAprobacion.length - 1) {
                      <span class="text-gray-300">→</span>
                    }
                  }
                </div>
              </div>

              <!-- Acciones -->
              <div class="bg-gray-50 border-t border-gray-100 p-4">
                @if (accionAbierta() === sol.id) {
                  <div class="space-y-3">
                    <textarea [(ngModel)]="comentarioAccion" rows="2"
                      class="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-none"
                      placeholder="Comentario (opcional)..."></textarea>

                    <!-- Derivar a otra oficina -->
                    @if (getOficinasDisponibles(sol).length > 0) {
                      <div class="flex flex-wrap gap-2">
                        <span class="text-xs text-gray-500 font-medium">Derivar a:</span>
                        @for (oficina of getOficinasDisponibles(sol); track oficina.rol) {
                          <button (click)="derivar(sol, oficina.rol, oficina.oficina)"
                            [disabled]="loading()"
                            class="px-3 py-1.5 text-xs bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg transition-colors disabled:opacity-50 font-medium">
                            → {{ oficina.oficina }}
                          </button>
                        }
                      </div>
                    }

                    <div class="flex gap-2">
                      <button (click)="aprobar(sol)" [disabled]="loading()"
                        class="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50">
                        {{ loading() ? 'Procesando...' : esUltimoNivel(sol) ? '✓ Aprobar Definitivamente' : '✓ Aprobar y Derivar' }}
                      </button>
                      <button (click)="rechazar(sol)" [disabled]="loading()"
                        class="px-4 py-2.5 bg-red-50 hover:bg-red-100 text-red-600 text-sm font-medium rounded-lg transition-colors disabled:opacity-50">
                        ✕ Rechazar
                      </button>
                      <button (click)="cerrarAccion()"
                        class="px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-600 text-sm font-medium rounded-lg transition-colors">
                        Cancelar
                      </button>
                    </div>
                  </div>
                } @else {
                  <div class="flex items-center justify-between">
                    <a [routerLink]="['/solicitudes', sol.id]" class="text-sm text-gray-500 hover:text-gray-700">
                      Ver detalles →
                    </a>
                    <button (click)="abrirAccion(sol.id)"
                      class="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-colors">
                      Revisar Solicitud
                    </button>
                  </div>
                }
              </div>
            </div>
          }
        </div>
      } @else {
        <div class="bg-white rounded-xl border border-gray-100 p-12 text-center">
          <svg class="w-12 h-12 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
          </svg>
          <p class="text-gray-500 font-medium">No hay solicitudes pendientes</p>
          <p class="text-sm text-gray-400 mt-1">Todas las solicitudes han sido procesadas</p>
        </div>
      }

      <!-- Modal de selección de usuario -->
      @if (modalUsuarioAbierto()) {
        <div class="fixed inset-0 bg-black/30 z-50 flex items-center justify-center p-4">
          <div class="bg-white rounded-xl p-6 w-full max-w-md space-y-4">
            <h4 class="font-medium text-gray-800 text-lg">Seleccionar usuario destino</h4>
            <p class="text-sm text-gray-500">Seleccione el único usuario que recibirá la solicitud <strong>{{ solModal()?.titulo }}</strong></p>

            @if (usuariosDisponibles().length > 0) {
              <div class="space-y-2 max-h-60 overflow-y-auto">
                @for (usuario of usuariosDisponibles(); track usuario.uid) {
                  <button (click)="seleccionarUsuario(usuario)"
                    [disabled]="!usuario.activo"
                    class="w-full flex items-center gap-3 p-3 rounded-lg border border-gray-200 hover:border-emerald-300 hover:bg-emerald-50 transition-colors text-left disabled:opacity-40 disabled:cursor-not-allowed">
                    <div class="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-medium text-sm">
                      {{ usuario.nombre.charAt(0) }}
                    </div>
                    <div class="flex-1 min-w-0">
                      <p class="text-sm font-medium text-gray-800">{{ usuario.nombre }}</p>
                      <p class="text-xs text-gray-500 truncate">{{ usuario.email }}</p>
                    </div>
                    <span class="px-2 py-0.5 text-xs rounded-full bg-gray-100 text-gray-600 capitalize whitespace-nowrap">
                      {{ usuario.rol }}@if (!usuario.activo) { • Inactivo }
                    </span>
                  </button>
                }
              </div>
            } @else {
              <p class="text-sm text-gray-400 text-center py-4">No hay usuarios registrados.</p>
            }

            <button (click)="cerrarModalUsuario()"
              class="w-full py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-600 text-sm font-medium rounded-lg transition-colors">
              Cancelar
            </button>
          </div>
        </div>
      }
    </div>
  `,
})
export class PanelAprobacionComponent implements OnInit, OnDestroy {
  private solicitudService = inject(SolicitudService);
  private auth = inject(AuthService);
  private userService = inject(UserService);

  pendientes = signal<Solicitud[]>([]);
  error = signal('');
  success = signal('');
  loading = signal(false);
  accionAbierta = signal<string | null>(null);
  comentarioAccion = '';
  private timerInterval: any;

  modalUsuarioAbierto = signal(false);
  usuariosDisponibles = signal<AppUser[]>([]);
  solModal = signal<Solicitud | null>(null);
  accionModal: 'aprobar' | 'derivar' = 'aprobar';
  rolDestinoModal = '';
  oficinaDestinoModal = '';

  ngOnInit() {
    this.cargar();
    this.timerInterval = setInterval(() => {
      this.pendientes.update((v) => [...v]);
    }, 1000);
  }

  ngOnDestroy() {
    if (this.timerInterval) clearInterval(this.timerInterval);
  }

  cargar() {
    const user = this.auth.currentUser();
    if (!user) return;
    this.solicitudService.getSolicitudesPendientesParaMio(user.rol, user.uid).subscribe((sols) => {
      this.pendientes.set(sols);
    });
  }

  getSegundos(sol: Solicitud): number {
    return this.solicitudService.getSegundosRestantes(sol.fechaAsignacion);
  }

  getProgreso(sol: Solicitud): number {
    const total = 30 * 60;
    const restante = this.getSegundos(sol);
    return (restante / total) * 100;
  }

  formatTiempo(sol: Solicitud): string {
    const seg = this.getSegundos(sol);
    const min = Math.floor(seg / 60);
    const s = seg % 60;
    return `${min}:${s.toString().padStart(2, '0')}`;
  }

  getRolBadgeClass(sol: Solicitud): string {
    const paso = sol.cadenaAprobacion[sol.nivelActual];
    if (!paso) return 'bg-gray-100 text-gray-600';
    const classes: Record<string, string> = {
      admin: 'bg-amber-50 text-amber-700',
      gerencia: 'bg-rose-50 text-rose-700',
      almacen: 'bg-blue-50 text-blue-700',
      contabilidad: 'bg-purple-50 text-purple-700',
      comercializadora: 'bg-cyan-50 text-cyan-700',
      usuario: 'bg-gray-100 text-gray-600',
    };
    return classes[paso.rolRequerido] || 'bg-gray-100 text-gray-600';
  }

  getRolLabel(sol: Solicitud): string {
    const paso = sol.cadenaAprobacion[sol.nivelActual];
    if (!paso) return 'Desconocido';
    const labels: Record<string, string> = {
      admin: 'Admin',
      gerencia: 'Gerencia',
      almacen: 'Almacén',
      contabilidad: 'Contabilidad',
      comercializadora: 'Comercializadora',
      usuario: 'Usuario',
    };
    return labels[paso.rolRequerido] || paso.rolRequerido;
  }

  esUltimoNivel(sol: Solicitud): boolean {
    return sol.nivelActual >= sol.cadenaAprobacion.length - 1;
  }

  getOficinasDisponibles(sol: Solicitud) {
    const pasos = sol.cadenaAprobacion;
    const oficinas: { oficina: string; rol: string; orden: number }[] = [];
    const user = this.auth.currentUser();
    for (let i = sol.nivelActual + 1; i < pasos.length; i++) {
      if (user?.rol === 'gerencia' && pasos[i].rolRequerido === 'usuario') continue;
      oficinas.push({ oficina: pasos[i].oficina, rol: pasos[i].rolRequerido, orden: pasos[i].orden });
    }
    return oficinas;
  }

  abrirAccion(id: string) {
    this.accionAbierta.set(id);
    this.comentarioAccion = '';
  }

  cerrarAccion() {
    this.accionAbierta.set(null);
    this.comentarioAccion = '';
  }

  abrirModalUsuario(sol: Solicitud, accion: 'aprobar' | 'derivar', rolDestino?: string, oficinaDestino?: string) {
    const esUltimo = sol.nivelActual >= sol.cadenaAprobacion.length - 1;
    const siguienteRol = rolDestino || sol.cadenaAprobacion[sol.nivelActual + 1]?.rolRequerido || (esUltimo ? sol.cadenaAprobacion[sol.nivelActual]?.rolRequerido : null);
    if (!siguienteRol) return;

    this.solModal.set(sol);
    this.accionModal = accion;
    this.rolDestinoModal = siguienteRol;
    this.oficinaDestinoModal = oficinaDestino || sol.cadenaAprobacion[sol.nivelActual + 1]?.oficina || '';

    this.userService.getUsers().subscribe((users) => {
      this.usuariosDisponibles.set(users);
      this.modalUsuarioAbierto.set(true);
    });
  }

  cerrarModalUsuario() {
    this.modalUsuarioAbierto.set(false);
    this.usuariosDisponibles.set([]);
    this.solModal.set(null);
  }

  seleccionarUsuario(usuario: AppUser) {
    const sol = this.solModal();
    if (!sol) return;
    this.cerrarModalUsuario();

    if (this.accionModal === 'aprobar') {
      this.ejecutarAprobar(sol, usuario);
    } else {
      this.ejecutarDerivar(sol, usuario);
    }
  }

  aprobar(sol: Solicitud) {
    if (this.esUltimoNivel(sol)) {
      this.abrirModalUsuario(sol, 'aprobar');
    } else {
      this.abrirModalUsuario(sol, 'aprobar');
    }
  }

  ejecutarAprobar(sol: Solicitud, usuarioDestino: AppUser) {
    const user = this.auth.currentUser();
    if (!user) return;
    this.loading.set(true);
    this.error.set('');
    const pasoActual = sol.cadenaAprobacion[sol.nivelActual];

    if (this.esUltimoNivel(sol)) {
      this.solicitudService.aprobar(sol.id, {
        aprobadorUid: user.uid, aprobadorNombre: user.nombre,
        oficina: pasoActual.oficina, accion: 'aprobado',
        comentario: this.comentarioAccion || `Aprobado y derivado a ${usuarioDestino.nombre}`, fecha: new Date(),
      }, 'aprobada', sol.nivelActual + 1, usuarioDestino.uid, usuarioDestino.nombre).subscribe(() => {
        this.success.set(`Solicitud aprobada y asignada a ${usuarioDestino.nombre}`);
        this.cerrarAccion();
        this.loading.set(false);
        this.cargar();
      });
    } else {
      const siguientePaso = sol.cadenaAprobacion[sol.nivelActual + 1];
      const nuevoEstado = `pendiente_${siguientePaso.rolRequerido}`;
      this.solicitudService.aprobar(sol.id, {
        aprobadorUid: user.uid, aprobadorNombre: user.nombre,
        oficina: pasoActual.oficina, accion: 'derivado',
        comentario: this.comentarioAccion || `Derivado a ${usuarioDestino.nombre} (${siguientePaso.oficina})`, fecha: new Date(),
      }, nuevoEstado as any, sol.nivelActual + 1, usuarioDestino.uid, usuarioDestino.nombre).subscribe(() => {
        this.success.set(`Solicitud derivada a ${usuarioDestino.nombre} en ${siguientePaso.oficina}`);
        this.cerrarAccion();
        this.loading.set(false);
        this.cargar();
      });
    }
  }

  derivar(sol: Solicitud, rolDestino: string, oficinaDestino: string) {
    this.abrirModalUsuario(sol, 'derivar', rolDestino, oficinaDestino);
  }

  ejecutarDerivar(sol: Solicitud, usuarioDestino: AppUser) {
    const user = this.auth.currentUser();
    if (!user) return;
    this.loading.set(true);
    this.error.set('');
    const pasoActual = sol.cadenaAprobacion[sol.nivelActual];

    this.solicitudService.derivar(sol.id, {
      aprobadorUid: user.uid, aprobadorNombre: user.nombre,
      oficina: pasoActual.oficina, accion: 'derivado',
      comentario: this.comentarioAccion || `Derivado a ${usuarioDestino.nombre} (${this.oficinaDestinoModal})`, fecha: new Date(),
    }, `pendiente_${this.rolDestinoModal}`, sol.nivelActual, this.oficinaDestinoModal, this.rolDestinoModal, usuarioDestino.uid, usuarioDestino.nombre).subscribe(() => {
      this.success.set(`Solicitud derivada a ${usuarioDestino.nombre} en ${this.oficinaDestinoModal}`);
      this.cerrarAccion();
      this.loading.set(false);
      this.cargar();
    });
  }

  rechazar(sol: Solicitud) {
    const user = this.auth.currentUser();
    if (!user) return;
    this.loading.set(true);
    this.error.set('');
    const pasoActual = sol.cadenaAprobacion[sol.nivelActual];
    this.solicitudService.rechazar(sol.id, {
      aprobadorUid: user.uid, aprobadorNombre: user.nombre,
      oficina: pasoActual?.oficina || 'Admin', accion: 'rechazado',
      comentario: this.comentarioAccion || 'Rechazado', fecha: new Date(),
    }).subscribe(() => {
      this.success.set('Solicitud rechazada');
      this.cerrarAccion();
      this.loading.set(false);
      this.cargar();
    });
  }
}
