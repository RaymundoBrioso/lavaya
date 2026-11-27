import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { IonHeader } from '@ionic/angular/ion-header';
import { IonToolbar } from '@ionic/angular/ion-toolbar';
import { IonButtons } from '@ionic/angular/ion-buttons';
import { IonMenuButton } from '@ionic/angular/ion-menu-button';
import { IonTitle } from '@ionic/angular/ion-title';
import { IonContent } from '@ionic/angular/ion-content';
import { IonItem } from '@ionic/angular/ion-item';
import { IonInput } from '@ionic/angular/ion-input';
import { IonButton } from '@ionic/angular/ion-button';
import { ToastController } from '@ionic/angular/toast-controller';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonHeader,
    IonToolbar,
    IonButtons,
    IonMenuButton,
    IonTitle,
    IonContent,
    IonItem,
    IonInput,
    IonButton,
  ],
})
export class LoginPage {
  email = '';
  password = '';

  constructor(
    private router: Router,
    private toastCtrl: ToastController
  ) {}

  async iniciarSesion() {
    if (!this.email.trim() || !this.password.trim()) {
      const toast = await this.toastCtrl.create({
        message: 'Ingresa tu correo y contraseña (o entra como invitado).',
        duration: 2000,
        color: 'warning',
      });
      await toast.present();
      return;
    }

    const toast = await this.toastCtrl.create({
      message: `Sesión iniciada como ${this.email}`,
      duration: 1500,
      color: 'primary',
    });
    await toast.present();
    this.router.navigateByUrl('/servicios');
  }

  entrarInvitado() {
    this.router.navigateByUrl('/servicios');
  }
}