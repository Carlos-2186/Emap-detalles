import { Injectable, inject } from '@angular/core';
import { FirestoreService } from './firestore.service';
import { Solicitud, FlujoAprobacion, HistorialAprobacion, EstadoSolicitud, Derivacion, HojaRuta, Requisito, Notificacion } from '../models/solicitud.model';
import { AppUser } from '../models/user.model';
import { Observable, of } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class SolicitudService {
  private fs = inject(FirestoreService);

  getSolicitudes(): Observable<Solicitud[]> {
    const sols = this.fs.collection<Solicitud>('solicitudes');
    return of(sols.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
  }

  getSolicitudesByUser(uid: string): Observable<Solicitud[]> {
    const sols = this.fs.collection<Solicitud>('solicitudes');
    return of(sols.filter((s) => s.creadoPorUid === uid).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
  }

  getSolicitudesByEstado(estado: EstadoSolicitud): Observable<Solicitud[]> {
    const sols = this.fs.collection<Solicitud>('solicitudes');
    return of(sols.filter((s) => s.estado === estado).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
  }

  getSolicitudesPendientesParaMio(rol: string, uid?: string): Observable<Solicitud[]> {
    const sols = this.fs.collection<Solicitud>('solicitudes');
    return of(sols.filter((s) => {
      if (s.estado === 'aprobada' || s.estado === 'rechazada' || s.estado === 'terminada') return false;
      const paso = s.cadenaAprobacion[s.nivelActual];
      if (!paso) return false;
      if (s.derivadoAUid) {
        return s.derivadoAUid === uid;
      }
      return paso.rolRequerido === rol || rol === 'admin';
    }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
  }

  getSolicitud(id: string): Observable<Solicitud | undefined> {
    const sol = this.fs.doc<Solicitud>(`solicitudes/${id}`);
    return of(sol);
  }

  createSolicitud(data: Partial<Solicitud>): Observable<Solicitud> {
    const id = this.fs.generateId();
    const ahora = new Date();
    const solicitud: Solicitud = {
      id,
      titulo: data.titulo || '',
      descripcion: data.descripcion || '',
      tipo: data.tipo || 'bien',
      categoria: data.categoria || '',
      cantidad: data.cantidad || 1,
      unidad: data.unidad || 'Pza',
      montoEstimado: data.montoEstimado || 0,
      fechaRequerida: data.fechaRequerida || '',
      justificacion: data.justificacion || '',
      proveedorSugerido: data.proveedorSugerido || '',
      centroCosto: data.centroCosto || '',
      archivosUrls: data.archivosUrls || [],
      estado: data.estado || 'pendiente_admin',
      creadoPorUid: data.creadoPorUid || '',
      creadoPorNombre: data.creadoPorNombre || '',
      historialAprobaciones: data.historialAprobaciones || [],
      cadenaAprobacion: data.cadenaAprobacion || [],
      nivelActual: data.nivelActual || 0,
      requisitos: data.requisitos || [],
      fechaAsignacion: ahora,
      minutosLimite: 30,
      derivadoAUid: null,
      derivadoANombre: null,
      createdAt: ahora,
      updatedAt: ahora,
    };
    this.fs.add('solicitudes', solicitud);
    return of(solicitud);
  }

  updateSolicitud(id: string, data: Partial<Solicitud>): Observable<void> {
    this.fs.update<Solicitud>(`solicitudes/${id}`, { ...data, updatedAt: new Date() } as any);
    return of(void 0);
  }

  aprobar(id: string, paso: HistorialAprobacion, nuevoEstado: EstadoSolicitud, nuevoNivel: number, uidDestino?: string, nombreDestino?: string): Observable<void> {
    const sol = this.fs.doc<Solicitud>(`solicitudes/${id}`);
    if (!sol) return of(void 0);
    const historial = [...(sol.historialAprobaciones || []), paso];
    this.fs.update<Solicitud>(`solicitudes/${id}`, {
      historialAprobaciones: historial,
      estado: nuevoEstado,
      nivelActual: nuevoNivel,
      fechaAsignacion: new Date(),
      derivadoAUid: uidDestino || null,
      derivadoANombre: nombreDestino || null,
      updatedAt: new Date(),
    } as any);

    if (nuevoEstado !== 'aprobada' && nuevoEstado !== 'rechazada' && nuevoEstado !== 'terminada') {
      const siguientePaso = sol.cadenaAprobacion[nuevoNivel];
      if (siguientePaso) {
        this.crearDerivacion({
          solicitudId: id,
          solicitudTitulo: sol.titulo,
          oficinaOrigen: paso.oficina,
          oficinaDestino: siguientePaso.oficina,
          rolDestino: siguientePaso.rolRequerido,
          uidDerivo: paso.aprobadorUid,
          nombreDerivo: paso.aprobadorNombre,
          uidDestino: uidDestino || null,
          nombreDestino: nombreDestino || null,
          fechaDerivacion: new Date(),
          fechaLimite: new Date(Date.now() + 30 * 60 * 1000),
          minutosLimite: 30,
          estado: 'pendiente',
          comentario: paso.comentario || 'Derivado',
        });
      }
    }
    return of(void 0);
  }

  rechazar(id: string, paso: HistorialAprobacion): Observable<void> {
    const sol = this.fs.doc<Solicitud>(`solicitudes/${id}`);
    if (!sol) return of(void 0);
    const historial = [...(sol.historialAprobaciones || []), paso];
    this.fs.update<Solicitud>(`solicitudes/${id}`, {
      historialAprobaciones: historial,
      estado: 'rechazada',
      updatedAt: new Date(),
    } as any);
    return of(void 0);
  }

  derivar(id: string, paso: HistorialAprobacion, nuevoEstado: string, nuevoNivel: number, oficinaDestino: string, rolDestino: string, uidDestino?: string, nombreDestino?: string): Observable<void> {
    const sol = this.fs.doc<Solicitud>(`solicitudes/${id}`);
    if (!sol) return of(void 0);
    const historial = [...(sol.historialAprobaciones || []), paso];
    this.fs.update<Solicitud>(`solicitudes/${id}`, {
      historialAprobaciones: historial,
      estado: nuevoEstado as EstadoSolicitud,
      nivelActual: nuevoNivel,
      fechaAsignacion: new Date(),
      derivadoAUid: uidDestino || null,
      derivadoANombre: nombreDestino || null,
      updatedAt: new Date(),
    } as any);

    this.crearDerivacion({
      solicitudId: id,
      solicitudTitulo: sol.titulo,
      oficinaOrigen: paso.oficina,
      oficinaDestino,
      rolDestino,
      uidDerivo: paso.aprobadorUid,
      nombreDerivo: paso.aprobadorNombre,
      uidDestino: uidDestino || null,
      nombreDestino: nombreDestino || null,
      fechaDerivacion: new Date(),
      fechaLimite: new Date(Date.now() + 30 * 60 * 1000),
      minutosLimite: 30,
      estado: 'pendiente',
      comentario: paso.comentario || 'Derivado a ' + oficinaDestino,
    });
    return of(void 0);
  }

  getMinutosRestantes(fechaAsignacion: Date | null): number {
    if (!fechaAsignacion) return 0;
    const inicio = new Date(fechaAsignacion).getTime();
    const limite = inicio + 30 * 60 * 1000;
    const ahora = Date.now();
    const restante = Math.max(0, limite - ahora);
    return Math.floor(restante / 1000 / 60);
  }

  getSegundosRestantes(fechaAsignacion: Date | null): number {
    if (!fechaAsignacion) return 0;
    const inicio = new Date(fechaAsignacion).getTime();
    const limite = inicio + 30 * 60 * 1000;
    const ahora = Date.now();
    const restante = Math.max(0, limite - ahora);
    return Math.floor(restante / 1000);
  }

  actualizarRequisito(solicitudId: string, requisitoId: string, completado: boolean, observacion: string, verificadoPor: string): Observable<void> {
    const sol = this.fs.doc<Solicitud>(`solicitudes/${solicitudId}`);
    if (!sol) return of(void 0);
    const requisitos = (sol.requisitos || []).map((r) => {
      if (r.id === requisitoId) {
        return { ...r, completado, observacion, verificadoPor, fechaVerificacion: new Date() };
      }
      return r;
    });
    this.fs.update<Solicitud>(`solicitudes/${solicitudId}`, { requisitos, updatedAt: new Date() } as any);
    return of(void 0);
  }

  addRequisito(solicitudId: string, nombre: string): Observable<Requisito> {
    const sol = this.fs.doc<Solicitud>(`solicitudes/${solicitudId}`);
    if (!sol) return of(null as any);
    const id = this.fs.generateId();
    const req: Requisito = { id, nombre, completado: false, observacion: '', verificadoPor: null, fechaVerificacion: null };
    const requisitos = [...(sol.requisitos || []), req];
    this.fs.update<Solicitud>(`solicitudes/${solicitudId}`, { requisitos, updatedAt: new Date() } as any);
    return of(req);
  }

  removeRequisito(solicitudId: string, requisitoId: string): Observable<void> {
    const sol = this.fs.doc<Solicitud>(`solicitudes/${solicitudId}`);
    if (!sol) return of(void 0);
    const requisitos = (sol.requisitos || []).filter((r) => r.id !== requisitoId);
    this.fs.update<Solicitud>(`solicitudes/${solicitudId}`, { requisitos, updatedAt: new Date() } as any);
    return of(void 0);
  }

  todosRequisitosCompletados(solicitudId: string): boolean {
    const sol = this.fs.doc<Solicitud>(`solicitudes/${solicitudId}`);
    if (!sol || !sol.requisitos || sol.requisitos.length === 0) return true;
    return sol.requisitos.every((r) => r.completado);
  }

  getFlujoAprobacion(): Observable<FlujoAprobacion[]> {
    const flujos = this.fs.collection<FlujoAprobacion>('flujos');
    return of(flujos.filter((f) => f.activo));
  }

  saveFlujo(data: Partial<FlujoAprobacion>): Observable<FlujoAprobacion> {
    const id = this.fs.generateId();
    const flujo: FlujoAprobacion = {
      id,
      nombre: data.nombre || '',
      pasos: data.pasos || [],
      activo: true,
      createdAt: new Date(),
    };
    this.fs.add('flujos', flujo);
    return of(flujo);
  }

  deleteFlujo(id: string): Observable<void> {
    this.fs.update<FlujoAprobacion>(`flujos/${id}`, { activo: false } as any);
    return of(void 0);
  }

  crearDerivacion(derivacion: Omit<Derivacion, 'id'>): Observable<Derivacion> {
    const id = this.fs.generateId();
    const full: Derivacion = { ...derivacion, id };
    this.fs.add('derivaciones', full);
    return of(full);
  }

  getDerivaciones(): Observable<Derivacion[]> {
    const ders = this.fs.collection<Derivacion>('derivaciones');
    return of(ders.sort((a, b) => new Date(b.fechaDerivacion).getTime() - new Date(a.fechaDerivacion).getTime()));
  }

  getDerivacionesPendientes(rol: string): Observable<Derivacion[]> {
    const ders = this.fs.collection<Derivacion>('derivaciones');
    return of(ders.filter((d) => d.rolDestino === rol && d.estado === 'pendiente')
      .sort((a, b) => new Date(b.fechaDerivacion).getTime() - new Date(a.fechaDerivacion).getTime()));
  }

  actualizarDerivacion(id: string, data: Partial<Derivacion>): Observable<void> {
    this.fs.update<Derivacion>(`derivaciones/${id}`, data as any);
    return of(void 0);
  }

  getHojasRuta(): Observable<HojaRuta[]> {
    const hojas = this.fs.collection<HojaRuta>('hojas_ruta');
    return of(hojas.sort((a, b) => new Date(b.fechaCreacion).getTime() - new Date(a.fechaCreacion).getTime()));
  }

  crearHojaRuta(solicitud: Solicitud): Observable<HojaRuta> {
    const existente = this.fs.collection<HojaRuta>('hojas_ruta');
    const yaExiste = existente.find((h) => h.solicitudId === solicitud.id);
    if (yaExiste) {
      const derivaciones = this.fs.collection<Derivacion>('derivaciones')
        .filter((d) => d.solicitudId === solicitud.id);
      this.fs.update<HojaRuta>(`hojas_ruta/${yaExiste.id}`, {
        derivaciones,
        estadoActual: solicitud.estado,
      } as any);
      return of({ ...yaExiste, derivaciones, estadoActual: solicitud.estado });
    }

    const id = this.fs.generateId();
    const numero = String(existente.length + 1).padStart(4, '0');
    const derivaciones = this.fs.collection<Derivacion>('derivaciones')
      .filter((d) => d.solicitudId === solicitud.id);

    const hoja: HojaRuta = {
      id,
      solicitudId: solicitud.id,
      solicitudTitulo: solicitud.titulo,
      solicitudTipo: solicitud.tipo,
      solicitudMonto: solicitud.montoEstimado,
      creadoPorNombre: solicitud.creadoPorNombre,
      numeroCorrelativo: `HR-${new Date().getFullYear()}-${numero}`,
      fechaCreacion: solicitud.createdAt,
      derivaciones,
      estadoActual: solicitud.estado,
    };
    this.fs.add('hojas_ruta', hoja);
    return of(hoja);
  }

  terminarSolicitud(id: string, paso: HistorialAprobacion): Observable<void> {
    const sol = this.fs.doc<Solicitud>(`solicitudes/${id}`);
    if (!sol) return of(void 0);
    const historial = [...(sol.historialAprobaciones || []), paso];
    this.fs.update<Solicitud>(`solicitudes/${id}`, {
      historialAprobaciones: historial,
      estado: 'terminada',
      derivadoAUid: null,
      derivadoANombre: null,
      updatedAt: new Date(),
    } as any);

    this.crearNotificacion({
      tipo: 'solicitud_terminada',
      titulo: 'Solicitud Terminada',
      mensaje: `La solicitud "${sol.titulo}" ha sido marcada como terminada por ${paso.aprobadorNombre}.`,
      solicitudId: id,
      uidDestino: '',
      leida: false,
    });

    return of(void 0);
  }

  getUsersByRole(rol: string): Observable<AppUser[]> {
    const users = this.fs.collection<AppUser>('users');
    return of(users.filter((u) => u.rol === rol && u.activo));
  }

  getAllActiveUsers(): Observable<AppUser[]> {
    const users = this.fs.collection<AppUser>('users');
    return of(users.filter((u) => u.activo));
  }

  crearNotificacion(data: Omit<Notificacion, 'id' | 'createdAt'>): Observable<Notificacion> {
    const id = this.fs.generateId();
    const notif: Notificacion = { ...data, id, createdAt: new Date() };
    this.fs.add('notificaciones', notif);
    return of(notif);
  }

  getNotificacionesAdmin(): Observable<Notificacion[]> {
    const users = this.fs.collection<AppUser>('users');
    const admin = users.find((u) => u.rol === 'admin');
    if (!admin) return of([]);
    const notifs = this.fs.collection<Notificacion>('notificaciones');
    return of(notifs.filter((n) => n.uidDestino === admin.uid || n.uidDestino === '')
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
  }

  getNotificacionesPendientesAdmin(): Observable<number> {
    const users = this.fs.collection<AppUser>('users');
    const admin = users.find((u) => u.rol === 'admin');
    if (!admin) return of(0);
    const notifs = this.fs.collection<Notificacion>('notificaciones');
    const count = notifs.filter((n) => (n.uidDestino === admin.uid || n.uidDestino === '') && !n.leida).length;
    return of(count);
  }

  marcarNotificacionLeida(id: string): Observable<void> {
    this.fs.update<Notificacion>(`notificaciones/${id}`, { leida: true } as any);
    return of(void 0);
  }
}
