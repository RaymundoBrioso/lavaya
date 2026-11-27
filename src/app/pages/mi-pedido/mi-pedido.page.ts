import { Component } from '@angular/core';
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
  IonItemOption,
  IonItemOptions,
  IonItemSliding,
  IonLabel,
  IonList,
  IonMenuButton,
  IonSegment,
  IonSegmentButton,
  IonTextarea,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { addOutline, removeOutline, trashOutline } from 'ionicons/icons';
import { ItemPedido, PedidoService, TipoEntrega } from '../../services/pedido.service';

@Component({
  selector: 'app-mi-pedido',
  templateUrl: './mi-pedido.page.html',
  styleUrls: ['./mi-pedido.page.scss'],
  standalone: true,
  imports: [
    IonHeader,
    IonToolbar,
    IonButtons,
    IonMenuButton,
    IonTitle,
    IonContent,
    IonCard,
    IonCardContent,
    IonList,
    IonItemSliding,
    IonItem,
    IonItemOptions,
    IonItemOption,
    IonSegment,
    IonSegmentButton,
    IonLabel,
    IonTextarea,
    IonButton,
    IonIcon,
  ],
})
export class MiPedidoPage {
  constructor(
    private router: Router,
    private toastCtrl: ToastController,
    public pedido: PedidoService
  ) {
    addIcons({ addOutline, removeOutline, trashOutline });
  }

  get faltaParaEnvioGratis(): number {
    return Math.max(0, this.pedido.umbralEnvioGratis - this.pedido.subtotal);
  }

  cambiarCantidad(item: ItemPedido, delta: number) {
    if (item.cantidad + delta <= 0) {
      this.eliminar(item);
      return;
    }
    this.pedido.cambiarCantidad(item.id, delta);
  }

  // Deslizar a la derecha: suma una unidad
  sumarUnidad(item: ItemPedido, sliding: IonItemSliding) {
    this.pedido.cambiarCantidad(item.id, 1);
    sliding.close();
  }

  // Deslizar a la izquierda: botón de borrar; si se desliza hasta el final, se elimina solo (ionSwipe)
  async eliminar(item: ItemPedido) {
    this.pedido.quitar(item.id);
    const toast = await this.toastCtrl.create({
      message: `${item.nombre} eliminado del pedido`,
      duration: 1500,
      color: 'warning',
    });
    await toast.present();
  }

  cambiarEntrega(event: CustomEvent) {
    this.pedido.entrega = event.detail.value as TipoEntrega;
  }

  cambiarNotas(event: CustomEvent) {
    this.pedido.notas = (event.detail.value ?? '') as string;
  }

  irAServicios() {
    this.router.navigateByUrl('/servicios');
  }

  irAPago() {
    this.router.navigateByUrl('/pago');
  }
}
