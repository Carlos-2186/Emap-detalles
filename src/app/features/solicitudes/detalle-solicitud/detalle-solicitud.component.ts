import { Component, inject, signal, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DatePipe, DecimalPipe, NgClass } from '@angular/common';
import { SolicitudService } from '../../../core/services/solicitud.service';
import { AuthService } from '../../../core/services/auth.service';
import { UserService } from '../../../core/services/user.service';
import { Solicitud, Requisito } from '../../../core/models/solicitud.model';
import { AppUser } from '../../../core/models/user.model';

@Component({
  selector: 'app-detalle-solicitud',
  standalone: true,
  imports: [FormsModule, RouterLink, DatePipe, DecimalPipe, NgClass],
  template: `
    @if (solicitud()) {
      <div class="max-w-3xl mx-auto space-y-6">
        <div class="flex items-center gap-3">
          <a routerLink="/solicitudes" class="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 19l-7-7 7-7"/>
            </svg>
          </a>
          <div>
            <h1 class="text-2xl font-semibold text-gray-800">{{ solicitud()!.titulo }}</h1>
            <p class="text-sm text-gray-500">Creada por {{ solicitud()!.creadoPorNombre }} el {{ solicitud()!.createdAt | date:'dd/MM/yyyy HH:mm' }}</p>
          </div>
        </div>

        <div class="bg-white rounded-xl border border-gray-100 p-5">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-3">
              <span class="px-3 py-1.5 text-sm font-medium rounded-full" [ngClass]="getEstadoClass(solicitud()!.estado)">
                {{ getEstadoLabel(solicitud()!.estado) }}
              </span>
              <span class="text-sm text-gray-500">
                Nivel {{ solicitud()!.nivelActual + 1 }} de {{ solicitud()!.cadenaAprobacion.length }}
              </span>
            </div>
          </div>

          <!-- Derivado a usuario -->
          @if (solicitud()!.derivadoANombre) {
            <div class="mt-3 flex items-center gap-2">
              <span class="px-3 py-1.5 text-sm font-medium rounded-full bg-indigo-50 text-indigo-700">
                📋 Asignado a: <strong>{{ solicitud()!.derivadoANombre }}</strong>
              </span>
            </div>
          }

          <div class="mt-4 flex items-center gap-2">
            @for (paso of solicitud()!.cadenaAprobacion; track paso.orden; let i = $index) {
              <div class="flex items-center gap-2">
                <div class="w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium"
                  [ngClass]="i < solicitud()!.nivelActual ? 'bg-emerald-100 text-emerald-700' :
                             i === solicitud()!.nivelActual ? 'bg-amber-100 text-amber-700' :
                             'bg-gray-100 text-gray-400'">
                  @if (i < solicitud()!.nivelActual) {
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                    </svg>
                  } @else {
                    {{ i + 1 }}
                  }
                </div>
                <span class="text-xs" [ngClass]="i <= solicitud()!.nivelActual ? 'text-gray-700' : 'text-gray-400'">
                  {{ paso.oficina }}
                </span>
              </div>
              @if (i < solicitud()!.cadenaAprobacion.length - 1) {
                <div class="flex-1 h-px bg-gray-200 min-w-[20px]"></div>
              }
            }
          </div>
        </div>

        <div class="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
          <h3 class="font-medium text-gray-800">Detalles de la Solicitud</h3>
          <div class="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div>
              <p class="text-xs text-gray-500">Tipo</p>
              <p class="text-sm font-medium text-gray-800 capitalize">{{ solicitud()!.tipo }}</p>
            </div>
            <div>
              <p class="text-xs text-gray-500">Categoría</p>
              <p class="text-sm font-medium text-gray-800">{{ solicitud()!.categoria }}</p>
            </div>
            <div>
              <p class="text-xs text-gray-500">Cantidad</p>
              <p class="text-sm font-medium text-gray-800">{{ solicitud()!.cantidad }} {{ solicitud()!.unidad }}</p>
            </div>
            <div>
              <p class="text-xs text-gray-500">Monto Estimado</p>
              <p class="text-sm font-medium text-gray-800">Bs. {{ solicitud()!.montoEstimado | number:'1.2-2' }}</p>
            </div>
            <div>
              <p class="text-xs text-gray-500">Fecha Requerida</p>
              <p class="text-sm font-medium text-gray-800">{{ solicitud()!.fechaRequerida }}</p>
            </div>
            @if (solicitud()!.centroCosto) {
              <div>
                <p class="text-xs text-gray-500">Centro de Costo</p>
                <p class="text-sm font-medium text-gray-800">{{ solicitud()!.centroCosto }}</p>
              </div>
            }
            @if (solicitud()!.proveedorSugerido) {
              <div>
                <p class="text-xs text-gray-500">Proveedor Sugerido</p>
                <p class="text-sm font-medium text-gray-800">{{ solicitud()!.proveedorSugerido }}</p>
              </div>
            }
          </div>
          <div>
            <p class="text-xs text-gray-500">Descripción</p>
            <p class="text-sm text-gray-700 mt-1">{{ solicitud()!.descripcion }}</p>
          </div>
          <div>
            <p class="text-xs text-gray-500">Justificación</p>
            <p class="text-sm text-gray-700 mt-1">{{ solicitud()!.justificacion }}</p>
          </div>
        </div>

        <!-- Requisitos / Checklist para oficinas -->
        @if (esOficina()) {
          <div class="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
            <div class="flex items-center justify-between">
              <h3 class="font-medium text-gray-800">Requisitos - Verificación</h3>
              <span class="text-xs text-gray-400">{{ requisitosCompletados() }}/{{ solicitud()!.requisitos?.length || 0 }} completados</span>
            </div>

            @if (error()) {
              <div class="p-3 bg-red-50 text-red-600 text-sm rounded-lg">{{ error() }}</div>
            }

            @if (solicitud()!.requisitos && solicitud()!.requisitos.length > 0) {
              <!-- Barra de progreso -->
              <div class="w-full bg-gray-100 rounded-full h-2">
                <div class="h-2 rounded-full bg-emerald-500 transition-all duration-300"
                  [style.width.%]="porcentajeRequisitos()"></div>
              </div>

              <div class="space-y-2">
                @for (req of solicitud()!.requisitos; track req.id) {
                  <div class="flex items-start gap-3 p-3 rounded-lg transition-colors"
                    [ngClass]="req.completado ? 'bg-emerald-50' : 'bg-gray-50'">
                    <input type="checkbox" [checked]="req.completado"
                      (change)="toggleRequisito(req)"
                      [disabled]="!puedeActuar()"
                      class="mt-0.5 w-4 h-4 text-emerald-600 rounded border-gray-300 focus:ring-emerald-500 cursor-pointer" />
                    <div class="flex-1">
                      <p class="text-sm font-medium" [ngClass]="req.completado ? 'text-emerald-700 line-through' : 'text-gray-700'">
                        {{ req.nombre }}
                      </p>
                      @if (req.observacion) {
                        <p class="text-xs text-gray-500 mt-1">{{ req.observacion }}</p>
                      }
                      @if (req.verificadoPor) {
                        <p class="text-xs text-gray-400 mt-1">Verificado por {{ req.verificadoPor }} {{ req.fechaVerificacion | date:'dd/MM HH:mm' }}</p>
                      }
                    </div>
                    @if (puedeActuar() && !req.completado) {
                      <button (click)="abrirObservacion(req)"
                        class="text-xs text-blue-600 hover:text-blue-700 whitespace-nowrap">
                        + Observación
                      </button>
                    }
                  </div>
                }
              </div>

              @if (requisitosCompletados() < (solicitud()!.requisitos?.length || 0) && puedeActuar()) {
                <p class="text-xs text-amber-600 bg-amber-50 p-2 rounded-lg">
                  Debe completar todos los requisitos antes de aprobar.
                </p>
              }
            } @else {
              <p class="text-sm text-gray-400 text-center py-4">No hay requisitos definidos para esta solicitud.</p>
            }

            <!-- Formulario agregar requisito -->
            @if (puedeActuar()) {
              <div class="flex gap-2 pt-2 border-t border-gray-100">
                <input type="text" [(ngModel)]="nuevoRequisito" placeholder="Agregar requisito..."
                  class="flex-1 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                <button (click)="agregarRequisito()" [disabled]="!nuevoRequisito.trim()"
                  class="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50">
                  Agregar
                </button>
              </div>
            }

            <!-- Modal observación -->
            @if (reqObservacion()) {
              <div class="fixed inset-0 bg-black/30 z-50 flex items-center justify-center p-4">
                <div class="bg-white rounded-xl p-6 w-full max-w-sm space-y-4">
                  <h4 class="font-medium text-gray-800">Observación para: {{ reqObservacion()!.nombre }}</h4>
                  <textarea [(ngModel)]="textoObservacion" rows="3"
                    class="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
                    placeholder="Escriba la observación..."></textarea>
                  <div class="flex gap-2">
                    <button (click)="guardarObservacion()" class="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg">
                      Guardar
                    </button>
                    <button (click)="reqObservacion.set(null)" class="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-600 text-sm font-medium rounded-lg">
                      Cancelar
                    </button>
                  </div>
                </div>
              </div>
            }
          </div>
        }

        <!-- Acciones -->
        @if (puedeActuar()) {
          <div class="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
            <h3 class="font-medium text-gray-800">Acciones</h3>
            @if (error()) {
              <div class="p-3 bg-red-50 text-red-600 text-sm rounded-lg">{{ error() }}</div>
            }
            @if (success()) {
              <div class="p-3 bg-emerald-50 text-emerald-600 text-sm rounded-lg">{{ success() }}</div>
            }

            @if (esOficina() && !todosRequisitosCompletados()) {
              <p class="text-sm text-amber-600 bg-amber-50 p-3 rounded-lg">
                Debe verificar todos los requisitos como completados antes de poder aprobar la solicitud.
              </p>
            }

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1.5">Comentario (opcional)</label>
              <textarea [(ngModel)]="comentario" rows="2"
                class="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-none"
                placeholder="Agregar un comentario..."></textarea>
            </div>

            @if (getOficinasDisponibles().length > 0) {
              <div class="flex flex-wrap gap-2">
                <span class="text-xs text-gray-500 font-medium">Derivar a otra oficina:</span>
                @for (oficina of getOficinasDisponibles(); track oficina.rol) {
                  <button (click)="derivarAOficina(oficina.rol, oficina.oficina)" [disabled]="loading()"
                    class="px-3 py-1.5 text-xs bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg transition-colors disabled:opacity-50 font-medium">
                    → {{ oficina.oficina }}
                  </button>
                }
              </div>
            }

            <div class="flex gap-3 flex-wrap">
              @if (!esUltimoNivel()) {
                <button (click)="aprobarYDerivar()" [disabled]="loading() || (esOficina() && !todosRequisitosCompletados())"
                  class="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50">
                  {{ loading() ? 'Procesando...' : 'Aprobar y Derivar' }}
                </button>
              } @else {
                <button (click)="aprobarFinal()" [disabled]="loading() || (esOficina() && !todosRequisitosCompletados())"
                  class="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50">
                  {{ loading() ? 'Procesando...' : 'Aprobar Definitivamente' }}
                </button>
              }
              <button (click)="terminarSolicitud()" [disabled]="loading()"
                class="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50">
                {{ loading() ? 'Procesando...' : 'Solicitud Terminada' }}
              </button>
              <button (click)="rechazar()" [disabled]="loading()"
                class="px-6 py-2.5 bg-red-50 hover:bg-red-100 text-red-600 text-sm font-medium rounded-lg transition-colors disabled:opacity-50">
                Rechazar
              </button>
            </div>
          </div>
        }

        <!-- Alerta para admin cuando está terminada -->
        @if (solicitud()!.estado === 'terminada' && esAdmin()) {
          <div class="bg-indigo-50 border border-indigo-200 rounded-xl p-6">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center">
                <svg class="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
              </div>
              <div>
                <h4 class="font-medium text-indigo-800">Solicitud Terminada</h4>
                <p class="text-sm text-indigo-600">Esta solicitud ha sido marcada como terminada por el último aprobador.</p>
              </div>
            </div>
          </div>
        }

        <div class="bg-white rounded-xl border border-gray-100 p-6 space-y-4">
          <h3 class="font-medium text-gray-800">Historial</h3>
          <div class="space-y-3">
            @for (h of solicitud()!.historialAprobaciones; track h.fecha) {
              <div class="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                <div class="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                  [ngClass]="h.accion === 'aprobado' ? 'bg-emerald-100' : h.accion === 'rechazado' ? 'bg-red-100' : 'bg-blue-100'">
                  @if (h.accion === 'aprobado') {
                    <svg class="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                    </svg>
                  } @else if (h.accion === 'rechazado') {
                    <svg class="w-4 h-4 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                    </svg>
                  } @else {
                    <svg class="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/>
                    </svg>
                  }
                </div>
                <div class="flex-1">
                  <div class="flex items-center gap-2">
                    <span class="text-sm font-medium text-gray-800">{{ h.aprobadorNombre }}</span>
                    <span class="text-xs text-gray-400">•</span>
                    <span class="text-xs capitalize"
                      [ngClass]="h.accion === 'aprobado' ? 'text-emerald-600' : h.accion === 'rechazado' ? 'text-red-600' : 'text-blue-600'">
                      {{ h.accion }}
                    </span>
                    <span class="text-xs text-gray-400">•</span>
                    <span class="text-xs text-gray-400">{{ h.oficina }}</span>
                  </div>
                  @if (h.comentario) {
                    <p class="text-xs text-gray-500 mt-1">{{ h.comentario }}</p>
                  }
                  <p class="text-xs text-gray-400 mt-1">{{ h.fecha | date:'dd/MM/yyyy HH:mm' }}</p>
                </div>
              </div>
            }
          </div>
        </div>
      </div>
    } @else {
      <div class="text-center py-20">
        <p class="text-gray-400">Cargando solicitud...</p>
      </div>
    }

    <!-- Modal de selección de usuario -->
    @if (modalUsuarioAbierto()) {
      <div class="fixed inset-0 bg-black/30 z-50 flex items-center justify-center p-4">
        <div class="bg-white rounded-xl p-6 w-full max-w-md space-y-4">
          <h4 class="font-medium text-gray-800 text-lg">Seleccionar usuario destino</h4>
          <p class="text-sm text-gray-500">Seleccione el único usuario que recibirá la solicitud</p>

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
  `,
})
export class DetalleSolicitudComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private solicitudService = inject(SolicitudService);
  private auth = inject(AuthService);
  private userService = inject(UserService);

  solicitud = signal<Solicitud | null>(null);
  appUser = signal<AppUser | null>(null);
  comentario = '';
  error = signal('');
  success = signal('');
  loading = signal(false);
  nuevoRequisito = '';
  reqObservacion = signal<Requisito | null>(null);
  textoObservacion = '';

  modalUsuarioAbierto = signal(false);
  usuariosDisponibles = signal<AppUser[]>([]);
  accionModal: 'aprobar' | 'derivar' = 'aprobar';
  rolDestinoModal = '';
  oficinaDestinoModal = '';

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;

    this.solicitudService.getSolicitud(id).subscribe((sol) => {
      if (sol) this.solicitud.set(sol as Solicitud);
    });

    const uid = this.auth.uid;
    if (uid) {
      this.userService.getUser(uid).subscribe((u) => {
        if (u) this.appUser.set(u as AppUser);
      });
    }
  }

  puedeActuar(): boolean {
    const sol = this.solicitud();
    const user = this.appUser();
    if (!sol || !user) return false;
    if (sol.estado === 'aprobada' || sol.estado === 'rechazada' || sol.estado === 'terminada') return false;
    const pasoActual = sol.cadenaAprobacion[sol.nivelActual];
    if (!pasoActual) return false;
    if (sol.derivadoAUid) {
      return sol.derivadoAUid === user.uid || user.rol === 'admin';
    }
    return user.rol === pasoActual.rolRequerido || user.rol === 'admin';
  }

  esOficina(): boolean {
    const user = this.appUser();
    if (!user) return false;
    return ['almacen', 'contabilidad', 'comercializadora'].includes(user.rol);
  }

  esAdmin(): boolean {
    const user = this.appUser();
    return user?.rol === 'admin';
  }

  getOficinasDisponibles(): { oficina: string; rol: string; orden: number }[] {
    const sol = this.solicitud();
    if (!sol) return [];
    const pasos = sol.cadenaAprobacion;
    const oficinas: { oficina: string; rol: string; orden: number }[] = [];
    for (let i = sol.nivelActual + 1; i < pasos.length; i++) {
      oficinas.push({ oficina: pasos[i].oficina, rol: pasos[i].rolRequerido, orden: pasos[i].orden });
    }
    return oficinas;
  }

  derivarAOficina(rolDestino: string, oficinaDestino: string) {
    this.abrirModalUsuario('derivar', rolDestino, oficinaDestino);
  }

  esUltimoNivel(): boolean {
    const sol = this.solicitud();
    if (!sol) return false;
    return sol.nivelActual >= sol.cadenaAprobacion.length - 1;
  }

  requisitosCompletados(): number {
    const sol = this.solicitud();
    if (!sol || !sol.requisitos) return 0;
    return sol.requisitos.filter((r) => r.completado).length;
  }

  porcentajeRequisitos(): number {
    const sol = this.solicitud();
    if (!sol || !sol.requisitos || sol.requisitos.length === 0) return 0;
    return (this.requisitosCompletados() / sol.requisitos.length) * 100;
  }

  todosRequisitosCompletados(): boolean {
    const sol = this.solicitud();
    if (!sol || !sol.requisitos || sol.requisitos.length === 0) return true;
    return sol.requisitos.every((r) => r.completado);
  }

  toggleRequisito(req: Requisito) {
    const sol = this.solicitud();
    const user = this.appUser();
    if (!sol || !user) return;
    this.solicitudService.actualizarRequisito(
      sol.id, req.id, !req.completado, req.observacion, user.nombre
    ).subscribe(() => this.recargar());
  }

  agregarRequisito() {
    const sol = this.solicitud();
    if (!sol || !this.nuevoRequisito.trim()) return;
    this.solicitudService.addRequisito(sol.id, this.nuevoRequisito.trim()).subscribe(() => {
      this.nuevoRequisito = '';
      this.recargar();
    });
  }

  abrirObservacion(req: Requisito) {
    this.reqObservacion.set(req);
    this.textoObservacion = req.observacion || '';
  }

  guardarObservacion() {
    const sol = this.solicitud();
    const user = this.appUser();
    const req = this.reqObservacion();
    if (!sol || !user || !req) return;
    this.solicitudService.actualizarRequisito(
      sol.id, req.id, req.completado, this.textoObservacion, user.nombre
    ).subscribe(() => {
      this.reqObservacion.set(null);
      this.recargar();
    });
  }

  private recargar() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.solicitudService.getSolicitud(id).subscribe((sol) => {
        if (sol) this.solicitud.set(sol as Solicitud);
      });
    }
  }

  abrirModalUsuario(accion: 'aprobar' | 'derivar', rolDestino?: string, oficinaDestino?: string) {
    const sol = this.solicitud();
    if (!sol) return;
    const esUltimo = sol.nivelActual >= sol.cadenaAprobacion.length - 1;
    const siguienteRol = rolDestino || sol.cadenaAprobacion[sol.nivelActual + 1]?.rolRequerido || (esUltimo ? sol.cadenaAprobacion[sol.nivelActual]?.rolRequerido : null);
    if (!siguienteRol) return;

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
  }

  seleccionarUsuario(usuario: AppUser) {
    this.cerrarModalUsuario();
    if (this.accionModal === 'aprobar') {
      this.ejecutarAprobar(usuario);
    } else if (this.accionModal === 'derivar') {
      this.ejecutarDerivar(usuario);
    }
  }

  aprobarYDerivar() {
    this.abrirModalUsuario('aprobar');
  }

  ejecutarAprobar(usuarioDestino: AppUser) {
    const sol = this.solicitud();
    const user = this.appUser();
    if (!sol || !user) return;
    this.loading.set(true);
    this.error.set('');
    const nuevoNivel = sol.nivelActual + 1;
    const siguientePaso = sol.cadenaAprobacion[nuevoNivel];
    const nuevoEstado = `pendiente_${siguientePaso.rolRequerido}`;
    this.solicitudService.aprobar(
      sol.id,
      { aprobadorUid: user.uid, aprobadorNombre: user.nombre, oficina: sol.cadenaAprobacion[sol.nivelActual].oficina, accion: 'aprobado', comentario: this.comentario || `Aprobado y derivado a ${usuarioDestino.nombre}`, fecha: new Date() },
      nuevoEstado as any, nuevoNivel, usuarioDestino.uid, usuarioDestino.nombre
    ).subscribe(() => {
      this.success.set(`Solicitud derivada a ${usuarioDestino.nombre}`);
      this.comentario = '';
      this.loading.set(false);
      this.recargar();
    });
  }

  ejecutarDerivar(usuarioDestino: AppUser) {
    const sol = this.solicitud();
    const user = this.appUser();
    if (!sol || !user) return;
    this.loading.set(true);
    this.error.set('');
    const pasoActual = sol.cadenaAprobacion[sol.nivelActual];
    this.solicitudService.derivar(sol.id, {
      aprobadorUid: user.uid, aprobadorNombre: user.nombre,
      oficina: pasoActual.oficina, accion: 'derivado',
      comentario: this.comentario || `Derivado a ${usuarioDestino.nombre} (${this.oficinaDestinoModal})`, fecha: new Date(),
    }, `pendiente_${this.rolDestinoModal}`, sol.nivelActual, this.oficinaDestinoModal, this.rolDestinoModal, usuarioDestino.uid, usuarioDestino.nombre).subscribe(() => {
      this.success.set(`Solicitud derivada a ${usuarioDestino.nombre} en ${this.oficinaDestinoModal}`);
      this.comentario = '';
      this.loading.set(false);
      this.recargar();
    });
  }

  aprobarFinal() {
    const sol = this.solicitud();
    const user = this.appUser();
    if (!sol || !user) return;
    this.loading.set(false);
    this.error.set('');

    this.userService.getUsers().subscribe((users) => {
      if (users.length > 0) {
        this.usuariosDisponibles.set(users);
        this.accionModal = 'aprobar';
        this.rolDestinoModal = sol.cadenaAprobacion[0]?.rolRequerido || 'admin';
        this.oficinaDestinoModal = '';
        this.modalUsuarioAbierto.set(true);
      } else {
        this.ejecutarAprobarFinal(null);
      }
    });
  }

  ejecutarAprobarFinal(usuarioDestino: AppUser | null) {
    const sol = this.solicitud();
    const user = this.appUser();
    if (!sol || !user) return;
    this.loading.set(true);
    this.error.set('');
    this.solicitudService.aprobar(
      sol.id,
      { aprobadorUid: user.uid, aprobadorNombre: user.nombre, oficina: sol.cadenaAprobacion[sol.nivelActual].oficina, accion: 'aprobado', comentario: this.comentario || 'Aprobado definitivamente', fecha: new Date() },
      'aprobada', sol.nivelActual + 1, usuarioDestino?.uid, usuarioDestino?.nombre
    ).subscribe(() => {
      this.success.set(usuarioDestino ? `Solicitud aprobada y asignada a ${usuarioDestino.nombre}` : 'Solicitud aprobada definitivamente');
      this.comentario = '';
      this.loading.set(false);
      this.recargar();
    });
  }

  terminarSolicitud() {
    const sol = this.solicitud();
    const user = this.appUser();
    if (!sol || !user) return;
    this.loading.set(true);
    this.error.set('');
    this.solicitudService.terminarSolicitud(sol.id, {
      aprobadorUid: user.uid, aprobadorNombre: user.nombre,
      oficina: sol.cadenaAprobacion[sol.nivelActual]?.oficina || 'Admin',
      accion: 'aprobado', comentario: this.comentario || 'Solicitud terminada', fecha: new Date(),
    }).subscribe(() => {
      this.success.set('Solicitud marcada como terminada. Se ha notificado al administrador.');
      this.comentario = '';
      this.loading.set(false);
      this.recargar();
    });
  }

  rechazar() {
    const sol = this.solicitud();
    const user = this.appUser();
    if (!sol || !user) return;
    this.loading.set(true);
    this.error.set('');
    this.solicitudService.rechazar(sol.id, {
      aprobadorUid: user.uid, aprobadorNombre: user.nombre,
      oficina: sol.cadenaAprobacion[sol.nivelActual]?.oficina || 'Admin',
      accion: 'rechazado', comentario: this.comentario || 'Rechazado', fecha: new Date(),
    }).subscribe(() => {
      this.success.set('Solicitud rechazada');
      this.comentario = '';
      this.loading.set(false);
      this.recargar();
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
      pendiente_admin: 'Pendiente Aprobación Admin',
      pendiente_gerencia: 'Pendiente Aprobación Gerencia',
      pendiente_almacen: 'Pendiente Aprobación Almacén',
      pendiente_contabilidad: 'Pendiente Aprobación Contabilidad',
      pendiente_comercializadora: 'Pendiente Aprobación Comercializadora',
      pendiente_custom: 'Pendiente',
      aprobada: 'Aprobada',
      rechazada: 'Rechazada',
      terminada: 'Terminada',
    };
    return labels[estado] || estado;
  }
}
