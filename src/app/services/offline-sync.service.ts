import { DestroyRef, inject, Injectable, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Storage } from '@ionic/storage-angular';
import { AvisoService } from './aviso.service';
import { NetworkService } from './network.service';
import { ItemPedido, TipoEntrega } from './pedido.service';

/**
 * Servidor al que se envían los pedidos.
 * Es un servidor de PRUEBAS que acepta cualquier POST y responde 201.
 * Cámbialo por el backend real de LavaYa cuando exista.
 */
const API_URL = 'https://jsonplaceholder.typicode.com/posts';
const TIEMPO_MAXIMO_MS = 8000;
const CLAVE_PENDIENTES = 'pedidosPendientes';

export interface PedidoPendiente {
  id: string;
  codigo: string;
  items: ItemPedido[];
  entrega: TipoEntrega;
  notas: string;
  metodoPago: string;
  total: number;
  creadoEn: number;
}

export type NuevoPedido = Omit<PedidoPendiente, 'id' | 'creadoEn'>;

@Injectable({ providedIn: 'root' })
export class OfflineSyncService {
  /** Cola de pedidos guardados localmente, a la espera de red. */
  readonly pendientes = signal<PedidoPendiente[]>([]);
  readonly sincronizando = signal(false);
  readonly ultimaSincronizacion = signal<Date | null>(null);

  private listo: Promise<void>;
  private destroyRef = inject(DestroyRef);

  constructor(
    private storage: Storage,
    private red: NetworkService,
    private aviso: AvisoService
  ) {
    this.listo = this.iniciar();

    // Sincronización automática al recuperar la conexión
    this.red.reconectado$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.alReconectar());
  }

  /** Confirma un pedido: lo envía si hay red, o lo guarda localmente si no. */
  async registrarPedido(pedido: NuevoPedido): Promise<'enviado' | 'guardado'> {
    await this.listo;

    const registro: PedidoPendiente = {
      ...pedido,
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
      creadoEn: Date.now(),
    };

    if (this.red.conectado) {
      try {
        await this.enviarAlServidor(registro);
        this.ultimaSincronizacion.set(new Date());
        await this.aviso.mostrar(
          'Pedido enviado y sincronizado correctamente.',
          'success',
          3000,
          'cloud-done-outline'
        );
        return 'enviado';
      } catch {
        // Si falla la red o el servidor, se guarda localmente sin perder el pedido
      }
    }

    await this.guardarLocal(registro);
    await this.aviso.mostrar(
      'Estás sin conexión, tus datos se guardarán localmente y se sincronizarán al reconectar.',
      'primary',
      3500,
      'save-outline'
    );
    return 'guardado';
  }

  /** Envía todos los pedidos pendientes. Es automática al reconectar y también se puede llamar a mano. */
  async sincronizar(): Promise<void> {
    await this.listo;
    if (this.sincronizando() || !this.red.conectado || this.pendientes().length === 0) return;

    this.sincronizando.set(true);
    let enviados = 0;
    let fallo = false;

    try {
      for (const pedido of [...this.pendientes()]) {
        try {
          await this.enviarAlServidor(pedido);
          await this.quitarPendiente(pedido.id);
          enviados++;
        } catch (err) {
          fallo = true;
          await this.aviso.mostrar(
            `Error al enviar: ${err instanceof Error ? err.message : String(err)}`,
            'warning',
            4000
          );
          break; // Se conserva en la cola para reintentar luego
        }
      }
    } finally {
      this.sincronizando.set(false);
    }

    if (enviados > 0) {
      this.ultimaSincronizacion.set(new Date());
      await this.aviso.mostrar(
        enviados === 1
          ? 'Datos sincronizados: 1 pedido enviado al servidor.'
          : `Datos sincronizados: ${enviados} pedidos enviados al servidor.`,
        'success',
        3500,
        'cloud-done-outline'
      );
    }

    if (fallo) {
      await this.aviso.mostrar(
        'Tus datos están guardados en el dispositivo y se sincronizarán automáticamente cuando la red responda.',
        'primary',
        3500,
        'sync-outline'
      );
    }
  }

  // ---------- Internos ----------

  private async iniciar() {
    await this.storage.create();
    const guardados = (await this.storage.get(CLAVE_PENDIENTES)) as PedidoPendiente[] | null;
    this.pendientes.set(guardados ?? []);

    // Si la app se abrió con red y quedaron pendientes de antes, se envían
    if (this.red.conectado && this.pendientes().length > 0) {
      await this.sincronizar();
    }
  }

  private async alReconectar() {
    await this.listo;
    if (this.pendientes().length === 0) return;
    // Pausa breve para que la conexión y el DNS terminen de estabilizarse
    await new Promise((resolve) => setTimeout(resolve, 2500));
    await this.sincronizar();
  }

  private async guardarLocal(pedido: PedidoPendiente) {
    this.pendientes.update((lista) => [...lista, pedido]);
    await this.storage.set(CLAVE_PENDIENTES, this.pendientes());
  }

  private async quitarPendiente(id: string) {
    this.pendientes.update((lista) => lista.filter((p) => p.id !== id));
    await this.storage.set(CLAVE_PENDIENTES, this.pendientes());
  }

  private async enviarAlServidor(pedido: PedidoPendiente): Promise<void> {
    const control = new AbortController();
    const reloj = setTimeout(() => control.abort(), TIEMPO_MAXIMO_MS);
    try {
      const respuesta = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(pedido),
        signal: control.signal,
      });
      if (!respuesta.ok) throw new Error(`Servidor respondió ${respuesta.status}`);
    } finally {
      clearTimeout(reloj);
    }
  }
}