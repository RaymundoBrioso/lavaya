import { Directive, ElementRef, EventEmitter, Input, NgZone, OnDestroy, OnInit, Output } from '@angular/core';

/**
 * Gesto de pulsación larga (long-press).
 * Uso: <ion-card appLongPress (appLongPress)="abrirMenu()"> ... </ion-card>
 *
 * Ionic no trae este gesto ya hecho, así que se construye con eventos de puntero:
 * se arranca un temporizador al tocar y se cancela si el dedo se levanta,
 * se sale del elemento o se mueve más de 10 px (para no confundirlo con un scroll).
 */
@Directive({ selector: '[appLongPress]', standalone: true })
export class LongPressDirective implements OnInit, OnDestroy {
  @Input() tiempoMs = 800;
  @Output() appLongPress = new EventEmitter<void>();

  private timer: ReturnType<typeof setTimeout> | null = null;
  private inicioX = 0;
  private inicioY = 0;

  constructor(private el: ElementRef<HTMLElement>, private zone: NgZone) {}

  ngOnInit() {
    const el = this.el.nativeElement;
    el.style.userSelect = 'none';
    el.style.setProperty('-webkit-user-select', 'none');
    el.style.setProperty('-webkit-touch-callout', 'none');

    this.zone.runOutsideAngular(() => {
      el.addEventListener('pointerdown', this.alPresionar);
      el.addEventListener('pointermove', this.alMover);
      el.addEventListener('pointerup', this.cancelar);
      el.addEventListener('pointercancel', this.cancelar);
      el.addEventListener('pointerleave', this.cancelar);
      el.addEventListener('contextmenu', this.bloquearMenuNativo);
    });
  }

  ngOnDestroy() {
    const el = this.el.nativeElement;
    this.cancelar();
    el.removeEventListener('pointerdown', this.alPresionar);
    el.removeEventListener('pointermove', this.alMover);
    el.removeEventListener('pointerup', this.cancelar);
    el.removeEventListener('pointercancel', this.cancelar);
    el.removeEventListener('pointerleave', this.cancelar);
    el.removeEventListener('contextmenu', this.bloquearMenuNativo);
  }

  private alPresionar = (ev: PointerEvent) => {
    if (ev.pointerType === 'mouse' && ev.button !== 0) return;
    this.cancelar();
    this.inicioX = ev.clientX;
    this.inicioY = ev.clientY;
    this.timer = setTimeout(() => {
      this.timer = null;
      this.zone.run(() => this.appLongPress.emit());
    }, this.tiempoMs);
  };

  private alMover = (ev: PointerEvent) => {
    if (!this.timer) return;
    if (Math.hypot(ev.clientX - this.inicioX, ev.clientY - this.inicioY) > 10) {
      this.cancelar();
    }
  };

  private cancelar = () => {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  };

  private bloquearMenuNativo = (ev: Event) => ev.preventDefault();
}
