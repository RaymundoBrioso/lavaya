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
  IonItem,
  IonList,
  IonMenuButton,
  IonRadio,
  IonRadioGroup,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';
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
    IonItem,
    IonRadioGroup,
    IonRadio,
  ],
})
export class PagoPage {
  metodoPago = 'tarjeta';

  constructor(
    private router: Router,
    private toastCtrl: ToastController,
    public pedido: PedidoService
  ) {}

  async confirmarPago() {
    const toast = await this.toastCtrl.create({
      message: `Pago registrado con "${this.metodoPago}". ¡Gracias por usar LavaYa!`,
      duration: 2200,
      color: 'primary',
    });
    await toast.present();
    this.router.navigateByUrl('/mi-cuenta');
  }

  irAMiPedido() {
    this.router.navigateByUrl('/mi-pedido');
  }
}
