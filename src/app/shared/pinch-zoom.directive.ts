import { Directive, ElementRef, Input, NgZone, OnDestroy, OnInit } from '@angular/core';

/**
 * Gesto de pellizco (pinch-to-zoom) para una imagen.
 * Uso: <img appPinchZoom src="assets/promo.svg" alt="...">  (dentro de un contenedor con overflow: hidden)
 *
 * Los gestos de Ionic no entregan un factor de escala, así que se mide la distancia
 * entre los dos dedos con los eventos táctiles: escala = distancia actual / distancia inicial.
 * La escala se limita entre escalaMin y escalaMax. Doble toque (o doble clic) restablece.
 */
@Directive({ selector: '[appPinchZoom]', standalone: true })
export class PinchZoomDirective implements OnInit, OnDestroy {
  @Input() escalaMin = 1;
  @Input() escalaMax = 4;

  private escala = 1;
  private escalaBase = 1;
  private distanciaInicial = 0;
  private ultimoToque = 0;

  constructor(private el: ElementRef<HTMLElement>, private zone: NgZone) {}

  ngOnInit() {
    const el = this.el.nativeElement;
    // pan-y: el scroll vertical sigue funcionando, pero el pellizco lo manejamos nosotros
    el.style.touchAction = 'pan-y';
    el.style.transformOrigin = 'center center';
    el.style.transition = 'transform 0.05s linear';
    el.style.setProperty('-webkit-user-drag', 'none');

    this.zone.runOutsideAngular(() => {
      el.addEventListener('touchstart', this.alTocar, { passive: true });
      el.addEventListener('touchmove', this.alMover, { passive: false });
      el.addEventListener('touchend', this.alSoltar);
      el.addEventListener('touchcancel', this.alSoltar);
      el.addEventListener('dblclick', this.restablecer);
    });
  }

  ngOnDestroy() {
    const el = this.el.nativeElement;
    el.removeEventListener('touchstart', this.alTocar);
    el.removeEventListener('touchmove', this.alMover);
    el.removeEventListener('touchend', this.alSoltar);
    el.removeEventListener('touchcancel', this.alSoltar);
    el.removeEventListener('dblclick', this.restablecer);
  }

  private distancia(ev: TouchEvent): number {
    const dx = ev.touches[0].clientX - ev.touches[1].clientX;
    const dy = ev.touches[0].clientY - ev.touches[1].clientY;
    return Math.hypot(dx, dy);
  }

  private aplicar(valor: number) {
    this.escala = Math.min(this.escalaMax, Math.max(this.escalaMin, valor));
    this.el.nativeElement.style.transform = `scale(${this.escala})`;
  }

  private alTocar = (ev: TouchEvent) => {
    if (ev.touches.length === 2) {
      this.distanciaInicial = this.distancia(ev);
      this.escalaBase = this.escala;
    }
  };

  private alMover = (ev: TouchEvent) => {
    if (ev.touches.length === 2 && this.distanciaInicial > 0) {
      ev.preventDefault();
      this.aplicar(this.escalaBase * (this.distancia(ev) / this.distanciaInicial));
    }
  };

  private alSoltar = (ev: TouchEvent) => {
    if (ev.touches.length < 2) {
      this.distanciaInicial = 0;
    }
    // doble toque con un dedo = restablecer
    if (ev.touches.length === 0 && ev.changedTouches.length === 1) {
      const ahora = Date.now();
      if (ahora - this.ultimoToque < 300) {
        this.restablecer();
      }
      this.ultimoToque = ahora;
    }
  };

  private restablecer = () => this.aplicar(1);
}
