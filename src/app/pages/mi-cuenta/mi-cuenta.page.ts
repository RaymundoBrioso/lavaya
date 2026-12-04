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
  IonInput,
  IonItem,
  IonItemOption,
  IonItemOptions,
  IonItemSliding,
  IonLabel,
  IonList,
  IonMenuButton,
  IonSelect,
  IonSelectOption,
  IonTitle,
  IonToggle,
  IonToolbar,
  ToastController,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import { archiveOutline, checkmarkCircle, ellipseOutline, radioButtonOn } from 'ionicons/icons';
import { NetworkService } from '../../services/network.service';
import { OfflineSyncService } from '../../services/offline-sync.service';
import { PedidoService } from '../../services/pedido.service';

interface PasoSeguimiento {
  titulo: string;
  detalle: string;
}

interface PedidoHistorial {
  codigo: string;
  detalle: string;
  monto: number;
}

@Component({
  selector: 'app-mi-cuenta',
  templateUrl: './mi-cuenta.page.html',
  styleUrls: ['./mi-cuenta.page.scss'],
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
    IonItem,
    IonLabel,
    IonIcon,
    IonInput,
    IonButton,
    IonToggle,
    IonSelect,
    IonSelectOption,
    IonItemSliding,
    IonItemOptions,
    IonItemOption,
  ],
})
export class MiCuentaPage {
  usuario = {
    nombre: 'Cliente LavaYa',
    correo: 'cliente@lavaya.do',
    sector: 'La Vega',
    direccion: 'Calle Duarte #45, La Vega',
    telefono: '809-555-0199',
  };

  // Seguimiento del pedido actual
  pasos: PasoSeguimiento[] = [
    { titulo: 'Recibido', detalle: 'Recogimos tu ropa' },
    { titulo: 'Lavando', detalle: 'Tu ropa está en la lavadora' },
    { titulo: 'Planchado', detalle: 'Acabado profesional' },
    { titulo: 'Listo para entrega', detalle: 'Te avisamos cuando salga' },
  ];
  pasoActual = 1;

  historial: PedidoHistorial[] = this.historialInicial();

  preferencias = {
    suavizanteFloral: true,
    notificacionesEstado: true,
    ubicacion: true,
    modoOscuro: document.documentElement.classList.contains('ion-palette-dark'),
    idioma: 'es',
  };

  constructor(
    private router: Router,
    private toastCtrl: ToastController,
    public pedido: PedidoService,
    public red: NetworkService,
    public sync: OfflineSyncService
  ) {
    addIcons({ archiveOutline, checkmarkCircle, ellipseOutline, radioButtonOn });
  }

  private historialInicial(): PedidoHistorial[] {
    return [
      { codigo: 'LY-204', detalle: 'Lavado y doblado + Planchado exprés', monto: 850 },
      { codigo: 'LY-198', detalle: 'Edredones y sábanas', monto: 450 },
      { codigo: 'LY-187', detalle: 'Lavado en seco (camisas)', monto: 560 },
    ];
  }

  // Deslizar el historial: archivar
  async archivar(pedido: PedidoHistorial, sliding: IonItemSliding) {
    await sliding.close();
    this.historial = this.historial.filter((p) => p.codigo !== pedido.codigo);
    await this.mostrarToast(`Pedido #${pedido.codigo} archivado`, 'warning');
  }

  restaurarHistorial() {
    this.historial = this.historialInicial();
  }

  aplicarModoOscuro(activo: boolean) {
    document.documentElement.classList.toggle('ion-palette-dark', activo);
  }

  async cambiarIdioma(event: CustomEvent) {
    this.preferencias.idioma = event.detail.value as string;
    const nombre = this.preferencias.idioma === 'es' ? 'Español' : 'English';
    await this.mostrarToast(`Idioma preferido: ${nombre}`, 'primary');
  }

  // Sincronización manual (la automática ocurre sola al volver la conexión)
  async sincronizarAhora() {
    await this.mostrarToast(
      `Red: ${this.red.conectado} | Pendientes: ${this.sync.pendientes().length}`,
      'primary'
    );
    if (!this.red.conectado) {
      return;
    }
    await this.sync.sincronizar();
  }

  async guardarCambios() {
    await this.mostrarToast('Preferencias y dirección guardadas.', 'primary');
  }

  cerrarSesion() {
    this.router.navigateByUrl('/login');
  }

  private async mostrarToast(message: string, color: string) {
    const toast = await this.toastCtrl.create({ message, duration: 1800, color });
    await toast.present();
  }
}