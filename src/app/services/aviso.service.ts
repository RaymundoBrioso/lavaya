import { Injectable } from '@angular/core';
import { ToastController } from '@ionic/angular';

/**
 * Muestra mensajes (toast) de a uno: si ya hay uno en pantalla, lo reemplaza,
 * para que "Conexión restablecida" y "Pedido sincronizado" no se encimen.
 */
@Injectable({ providedIn: 'root' })
export class AvisoService {
  private actual?: HTMLIonToastElement;

  constructor(private toastCtrl: ToastController) {}

  async mostrar(message: string, color: string, duration = 2500, icon?: string) {
    await this.actual?.dismiss().catch(() => undefined);
    this.actual = await this.toastCtrl.create({
      message,
      color,
      duration,
      icon,
      position: 'top',
      buttons: [{ text: 'OK', role: 'cancel' }],
    });
    await this.actual.present();
  }
}
