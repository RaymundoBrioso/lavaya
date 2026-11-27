import { Component } from '@angular/core';
import { Router } from '@angular/router';
import {
  ActionSheetController,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonContent,
  IonFab,
  IonFabButton,
  IonFabList,
  IonHeader,
  IonIcon,
  IonMenuButton,
  IonRefresher,
  IonRefresherContent,
  IonTitle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  add,
  addOutline,
  callOutline,
  cartOutline,
  heart,
  heartOutline,
  logoWhatsapp,
  shareSocialOutline,
} from 'ionicons/icons';
import { PedidoService, ServicioLavanderia } from '../../services/pedido.service';
import { LongPressDirective } from '../../shared/long-press.directive';
import { PinchZoomDirective } from '../../shared/pinch-zoom.directive';

@Component({
  selector: 'app-servicios',
  templateUrl: './servicios.page.html',
  styleUrls: ['./servicios.page.scss'],
  standalone: true,
  imports: [
    IonHeader,
    IonToolbar,
    IonButtons,
    IonMenuButton,
    IonTitle,
    IonContent,
    IonRefresher,
    IonRefresherContent,
    IonCard,
    IonCardContent,
    IonButton,
    IonIcon,
    IonFab,
    IonFabButton,
    IonFabList,
    LongPressDirective,
    PinchZoomDirective,
  ],
})
export class ServiciosPage {
  // Cambia estos datos por los reales de la lavandería
  readonly telefonoTienda = '+18095550100';
  readonly whatsapp = '18090000000';

  ultimaActualizacion = this.horaActual();

  servicios: ServicioLavanderia[] = [
    {
      id: 1,
      nombre: 'Lavado y doblado',
      descripcion: 'Ropa de uso diario lavada, secada y doblada con suavizante.',
      precio: 95,
      unidad: 'lb',
    },
    {
      id: 2,
      nombre: 'Lavado en seco',
      descripcion: 'Ideal para trajes, camisas delicadas y prendas formales.',
      precio: 280,
      unidad: 'pieza',
    },
    {
      id: 3,
      nombre: 'Planchado exprés',
      descripcion: 'Entrega en 24 horas con acabado profesional sin arrugas.',
      precio: 140,
      unidad: 'lb',
    },
    {
      id: 4,
      nombre: 'Edredones y sábanas',
      descripcion: 'Limpieza profunda para ropa de cama y piezas de gran volumen.',
      precio: 450,
      unidad: 'pieza',
    },
  ];

  constructor(
    private router: Router,
    private actionSheetCtrl: ActionSheetController,
    private toastCtrl: ToastController,
    public pedido: PedidoService
  ) {
    addIcons({ add, addOutline, callOutline, cartOutline, heart, heartOutline, logoWhatsapp, shareSocialOutline });
  }

  private horaActual(): string {
    return new Date().toLocaleTimeString('es-DO', { hour: '2-digit', minute: '2-digit' });
  }

  // ---- Gesto: pull-to-refresh ----
  refrescarServicios(event: CustomEvent) {
    // Simula una llamada al servidor; sin complete() el indicador se queda girando
    setTimeout(() => {
      this.ultimaActualizacion = this.horaActual();
      (event.target as HTMLIonRefresherElement).complete();
    }, 1500);
  }

  // ---- Gesto: long-press (menú contextual) ----
  async abrirOpciones(servicio: ServicioLavanderia) {
    const esFavorito = this.pedido.esFavorito(servicio.id);
    const sheet = await this.actionSheetCtrl.create({
      header: servicio.nombre,
      subHeader: `RD$ ${servicio.precio} / ${servicio.unidad}`,
      buttons: [
        {
          text: 'Agregar al pedido',
          icon: 'add-outline',
          handler: () => {
            this.agregarServicio(servicio);
          },
        },
        {
          text: esFavorito ? 'Quitar de favoritos' : 'Marcar como favorito',
          icon: esFavorito ? 'heart' : 'heart-outline',
          handler: () => {
            this.alternarFavorito(servicio);
          },
        },
        {
          text: 'Compartir',
          icon: 'share-social-outline',
          handler: () => {
            this.compartir(servicio);
          },
        },
        { text: 'Cancelar', role: 'cancel' },
      ],
    });
    await sheet.present();
  }

  async agregarServicio(servicio: ServicioLavanderia) {
    this.pedido.agregar(servicio);
    await this.mostrarToast(`Agregado: ${servicio.nombre} (RD$ ${servicio.precio})`, 'secondary');
  }

  async alternarFavorito(servicio: ServicioLavanderia) {
    const quedoFavorito = this.pedido.alternarFavorito(servicio.id);
    await this.mostrarToast(
      quedoFavorito ? `${servicio.nombre} guardado en favoritos` : `${servicio.nombre} quitado de favoritos`,
      'primary'
    );
  }

  async compartir(servicio: ServicioLavanderia) {
    const texto = `${servicio.nombre} en LavaYa: RD$ ${servicio.precio} / ${servicio.unidad}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'LavaYa', text: texto });
      } catch {
        /* la persona canceló */
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(texto);
      await this.mostrarToast('Texto copiado para compartir', 'primary');
    } catch {
      await this.mostrarToast(texto, 'primary');
    }
  }

  // ---- Accesos del botón flotante ----
  irAMiPedido() {
    this.router.navigateByUrl('/mi-pedido');
  }

  llamarTienda() {
    window.location.href = `tel:${this.telefonoTienda}`;
  }

  abrirWhatsApp() {
    window.open(`https://wa.me/${this.whatsapp}?text=Hola%20LavaYa%2C%20necesito%20ayuda`, '_blank');
  }

  private async mostrarToast(message: string, color: string) {
    const toast = await this.toastCtrl.create({ message, duration: 1800, color });
    await toast.present();
  }
}
