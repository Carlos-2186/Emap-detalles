export type TipoSolicitud = 'bien' | 'servicio';
export type EstadoSolicitud =
  | 'borrador'
  | 'pendiente_admin'
  | 'pendiente_gerencia'
  | 'pendiente_almacen'
  | 'pendiente_contabilidad'
  | 'pendiente_comercializadora'
  | 'pendiente_custom'
  | 'aprobada'
  | 'rechazada'
  | 'terminada';

export interface AprobacionPaso {
  oficina: string;
  rolRequerido: string;
  orden: number;
}

export interface Requisito {
  id: string;
  nombre: string;
  completado: boolean;
  observacion: string;
  verificadoPor: string | null;
  fechaVerificacion: Date | null;
}

export interface HistorialAprobacion {
  aprobadorUid: string;
  aprobadorNombre: string;
  oficina: string;
  accion: 'aprobado' | 'rechazado' | 'derivado' | 'creado';
  comentario: string;
  fecha: Date;
}

export interface Derivacion {
  id: string;
  solicitudId: string;
  solicitudTitulo: string;
  oficinaOrigen: string;
  oficinaDestino: string;
  rolDestino: string;
  uidDerivo: string;
  nombreDerivo: string;
  uidDestino: string | null;
  nombreDestino: string | null;
  fechaDerivacion: Date;
  fechaLimite: Date;
  minutosLimite: number;
  estado: 'pendiente' | 'visto' | 'aprobado' | 'rechazado' | 'vencido';
  comentario: string;
}

export interface Notificacion {
  id: string;
  tipo: 'solicitud_terminada' | 'derivacion' | 'general';
  titulo: string;
  mensaje: string;
  solicitudId: string;
  uidDestino: string;
  leida: boolean;
  createdAt: Date;
}

export interface HojaRuta {
  id: string;
  solicitudId: string;
  solicitudTitulo: string;
  solicitudTipo: TipoSolicitud;
  solicitudMonto: number;
  creadoPorNombre: string;
  numeroCorrelativo: string;
  fechaCreacion: Date;
  derivaciones: Derivacion[];
  estadoActual: string;
}

export interface Solicitud {
  id: string;
  titulo: string;
  descripcion: string;
  tipo: TipoSolicitud;
  categoria: string;
  cantidad: number;
  unidad: string;
  montoEstimado: number;
  fechaRequerida: string;
  justificacion: string;
  proveedorSugerido: string;
  centroCosto: string;
  archivosUrls: string[];
  estado: EstadoSolicitud;
  creadoPorUid: string;
  creadoPorNombre: string;
  historialAprobaciones: HistorialAprobacion[];
  cadenaAprobacion: AprobacionPaso[];
  nivelActual: number;
  requisitos: Requisito[];
  fechaAsignacion: Date | null;
  minutosLimite: number;
  derivadoAUid: string | null;
  derivadoANombre: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface FlujoAprobacion {
  id: string;
  nombre: string;
  pasos: AprobacionPaso[];
  activo: boolean;
  createdAt: Date;
}
