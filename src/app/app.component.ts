import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  IonApp, IonSplitPane, IonMenu, IonMenuToggle, IonHeader, IonToolbar, IonTitle,
  IonContent, IonList, IonItem, IonIcon, IonLabel, IonRouterOutlet,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { shirtOutline, cartOutline, cardOutline, personOutline, logInOutline, logoWhatsapp } from 'ionicons/icons';
import { OfflineSyncService } from './services/offline-sync.service';
import { EstadoRedComponent } from './shared/estado-red.component';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: true,
  imports: [
    RouterLink, IonApp, IonSplitPane, IonMenu, IonMenuToggle, IonHeader, IonToolbar,
    IonTitle, IonContent, IonList, IonItem, IonIcon, IonLabel, IonRouterOutlet,
    EstadoRedComponent,
  ],
})
export class AppComponent {
  menuItems = [
    { title: 'Servicios', url: '/servicios', icon: 'shirt-outline' },
    { title: 'Mi pedido', url: '/mi-pedido', icon: 'cart-outline' },
    { title: 'Pago', url: '/pago', icon: 'card-outline' },
    { title: 'Mi cuenta', url: '/mi-cuenta', icon: 'person-outline' },
    { title: 'Inicio de sesión', url: '/login', icon: 'log-in-outline' },
  ];

  constructor() {
    addIcons({ shirtOutline, cartOutline, cardOutline, personOutline, logInOutline, logoWhatsapp });

    // Arranca desde el inicio la detección de red y la sincronización automática
    inject(OfflineSyncService);
  }

  abrirWhatsApp() {
    window.open('https://wa.me/18090000000?text=Hola%20LavaYa%2C%20necesito%20ayuda', '_blank');
  }
}
