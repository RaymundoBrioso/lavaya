import { Injectable, NgZone, OnDestroy } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { PluginListenerHandle } from '@capacitor/core';
import { ConnectionStatus, Network } from '@capacitor/network';
import { BehaviorSubject, Subject } from 'rxjs';

/**
 * NetworkService: único lugar de la app que habla con @capacitor/network.
 *
 * - Network.getStatus()                          -> estado ACTUAL (una sola consulta, al iniciar).
 * - Network.addListener('networkStatusChange')   -> CAMBIOS en tiempo real (modo avión, WiFi, datos...).
 *
 * El resto de la app (indicador visual, sincronización) solo escucha este servicio.
 */
@Injectable({ providedIn: 'root' })
export class NetworkService implements OnDestroy {
  /** Estado de red actual. Se asume "con conexión" hasta que el plugin responda. */
  readonly estado$ = new BehaviorSubject<ConnectionStatus>({
    connected: true,
    connectionType: 'unknown',
  });

  /** Lo mismo que estado$, pero como signal para usarlo directo en los templates. */
  readonly estado = toSignal(this.estado$, { requireSync: true });

  /** Emite cuando se PIERDE la conexión (con conexión -> sin conexión). */
  readonly desconectado$ = new Subject<void>();

  /** Emite cuando se RECUPERA la conexión (sin conexión -> con conexión). */
  readonly reconectado$ = new Subject<void>();

  private listener?: PluginListenerHandle;

  constructor(private zone: NgZone) {
    this.iniciar();
  }

  get conectado(): boolean {
    return this.estado$.value.connected;
  }

  /** Consulta puntual del estado (útil antes de guardar o enviar datos). */
  async getStatus(): Promise<ConnectionStatus> {
    const estado = await Network.getStatus();
    this.actualizar(estado);
    return estado;
  }

  private async iniciar() {
    // 1) Estado inicial
    this.actualizar(await Network.getStatus());

    // 2) Cambios en tiempo real. El callback llega desde la capa nativa,
    //    por eso se ejecuta dentro de la zona de Angular para que la pantalla se actualice.
    this.listener = await Network.addListener('networkStatusChange', (estado) => {
      this.zone.run(() => this.actualizar(estado));
    });
  }

  private actualizar(nuevo: ConnectionStatus) {
    const antes = this.estado$.value.connected;
    this.estado$.next(nuevo);

    if (antes && !nuevo.connected) {
      this.desconectado$.next();
    } else if (!antes && nuevo.connected) {
      this.reconectado$.next();
    }
  }

  ngOnDestroy() {
    this.listener?.remove();
  }
}
