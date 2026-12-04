import { Component, computed } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { IonIcon, IonSpinner } from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  alertCircleOutline,
  cellularOutline,
  cloudDoneOutline,
  cloudOfflineOutline,
  globeOutline,
  wifiOutline,
} from 'ionicons/icons';
import { AvisoService } from '../services/aviso.service';
import { NetworkService } from '../services/network.service';
import { OfflineSyncService } from '../services/offline-sync.service';

/**
 * Indicador de red en tiempo real, visible en TODAS las pantallas
 * (se coloca una sola vez en app.component.html, arriba a la derecha).
 *
 *   Sin conexión   -> píldora roja (con el número de pedidos pendientes, si hay)
 *   Sincronizando… -> píldora azul con spinner
 *   En línea       -> píldora verde con el icono del tipo de red (wifi / datos móviles)
 *
 * Además muestra un aviso (toast) cada vez que la conexión cambia.
 */
@Component({
  selector: 'app-estado-red',
  standalone: true,
  imports: [IonIcon, IonSpinner],
  template: `
    @if (!red.estado().connected) {
      <div class="pill offline" role="status">
        <ion-icon name="cloud-offline-outline"></ion-icon>
        <span>Sin conexión</span>
        @if (sync.pendientes().length > 0) {
          <span class="badge">{{ sync.pendientes().length }}</span>
        }
      </div>
    } @else if (sync.sincronizando()) {
      <div class="pill sync" role="status">
        <ion-spinner name="crescent"></ion-spinner>
        <span>Sincronizando…</span>
      </div>
    } @else {
      <div class="pill online" role="status" [title]="'Tipo de conexión: ' + red.estado().connectionType">
        <ion-icon [name]="icono()"></ion-icon>
        <span>En línea</span>
      </div>
    }
  `,
  styles: [
    `
      :host {
        position: fixed;
        top: calc(env(safe-area-inset-top, 0px) + 13px);
        right: 12px;
        z-index: 100;
        pointer-events: none;
      }
      .pill {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 4px 11px;
        border-radius: 999px;
        font-size: 12px;
        font-weight: 700;
        color: #ffffff;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.25);
        animation: bajar 0.3s ease-out;
      }
      .pill ion-icon {
        font-size: 15px;
      }
      .pill ion-spinner {
        width: 14px;
        height: 14px;
      }
      .online {
        background: linear-gradient(135deg, #2e7d32, #43a047);
      }
      .offline {
        background: linear-gradient(135deg, #c62828, #e53935);
      }
      .sync {
        background: linear-gradient(135deg, #0d47a1, #1976d2);
      }
      .badge {
        background: #ffffff;
        color: #c62828;
        border-radius: 999px;
        min-width: 18px;
        padding: 0 5px;
        text-align: center;
        font-size: 11px;
      }
      @keyframes bajar {
        from {
          transform: translateY(-100%);
          opacity: 0;
        }
        to {
          transform: translateY(0);
          opacity: 1;
        }
      }
    `,
  ],
})
export class EstadoRedComponent {
  readonly icono = computed(() => {
    switch (this.red.estado().connectionType) {
      case 'wifi':
        return 'wifi-outline';
      case 'cellular':
        return 'cellular-outline';
      default:
        return 'globe-outline';
    }
  });

  constructor(
    public red: NetworkService,
    public sync: OfflineSyncService,
    private aviso: AvisoService
  ) {
    addIcons({
      alertCircleOutline,
      cellularOutline,
      cloudDoneOutline,
      cloudOfflineOutline,
      globeOutline,
      wifiOutline,
    });

    this.red.desconectado$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.aviso.mostrar('Sin conexión a Internet', 'danger', 3000, 'cloud-offline-outline');
    });
    this.red.reconectado$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.aviso.mostrar('Conexión restablecida', 'success', 2000, 'cloud-done-outline');
    });
  }
}
