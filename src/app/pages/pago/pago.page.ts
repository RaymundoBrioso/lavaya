import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonList,
  IonMenuButton,
  IonRadio,
  IonRadioGroup,
  IonTitle,
  IonToolbar,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { cloudOfflineOutline } from 'ionicons/icons';
import { AvisoService } from '../../services/aviso.service';
import { NetworkService } from '../../services/network.service';
import { OfflineSyncService } from '../../services/offline-sync.service';
import { PedidoService } from '../../services/pedido.service';

@Component({
  selector: 'app-pago',
  templateUrl: './pago.page.html',
  styleUrls: ['./pago.page.scss'],
  standalone: true,
  imports: [
    FormsModule,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonMenuButton,
    IonTitle,
    IonContent,
    IonCard,
    IonCardContent,
    IonList,
    IonButton,
    IonIcon,
    IonItem,
    IonRadioGroup,
    IonRadio,
  ],
})
export class PagoPage {
  metodoPago = 'tarjeta';
  confirmando = false;

  constructor(
    private router: Router,
    private aviso: AvisoService,
    private sync: OfflineSyncService,
    public red: NetworkService,
    public pedido: PedidoService
  ) {
    addIcons({ cloudOfflineOutline });
  }

  /**
   * Confirma el pedido. OfflineSyncService decide:
   *  - con conexión  -> lo envía al servidor
   *  - sin conexión  -> lo guarda en el dispositivo (@ionic/storage) y lo sincroniza al volver la red
   */
  async confirmarPago() {
    if (this.confirmando) return;
    this.confirmando = true;

    try {
      const resultado = await this.sync.registrarPedido({
        codigo: this.pedido.codigo,
        items: this.pedido.items.map((i) => ({ ...i })),
        entrega: this.pedido.entrega,
        notas: this.pedido.notas,
        metodoPago: this.metodoPago,
        total: this.pedido.total,
      });

      if (resultado === 'enviado') {
        await this.aviso.mostrar(
          `Pago registrado con "${this.metodoPago}". ¡Gracias por usar LavaYa!`,
          'primary',
          2500
        );
      } else {
        await this.aviso.mostrar(
          'Estás sin conexión, tus datos se guardarán localmente. Los enviaremos cuando vuelva el internet.',
          'warning',
          4500,
          'cloud-offline-outline'
        );
      }

      this.pedido.reiniciar();
      this.router.navigateByUrl('/mi-cuenta');
    } finally {
      this.confirmando = false;
    }
  }

  irAMiPedido() {
    this.router.navigateByUrl('/mi-pedido');
  }
}
