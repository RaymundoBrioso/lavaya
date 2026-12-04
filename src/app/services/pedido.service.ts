import { Injectable } from '@angular/core';

export interface ServicioLavanderia {
  id: number;
  nombre: string;
  descripcion: string;
  precio: number;
  unidad: string;
}

export interface ItemPedido {
  id: number;
  nombre: string;
  precio: number;
  unidad: string;
  cantidad: number;
}

export type TipoEntrega = 'tienda' | 'domicilio';

/**
 * Guarda el pedido en memoria para compartirlo entre pantallas
 * (Servicios agrega, Mi pedido edita, Pago cobra).
 */
@Injectable({ providedIn: 'root' })
export class PedidoService {
  private numeroPedido = 205;
  readonly umbralEnvioGratis = 800;
  readonly costoEnvio = 150;

  items: ItemPedido[] = [
    { id: 1, nombre: 'Lavado y doblado', precio: 95, unidad: 'lb', cantidad: 6 },
    { id: 3, nombre: 'Planchado exprés', precio: 140, unidad: 'lb', cantidad: 2 },
  ];
  entrega: TipoEntrega = 'domicilio';
  notas = '';

  private favoritos = new Set<number>();

  /** Código del pedido en curso (cambia cada vez que se confirma uno). */
  get codigo(): string {
    return `LY-${this.numeroPedido}`;
  }

  get subtotal(): number {
    return this.items.reduce((acc, i) => acc + i.precio * i.cantidad, 0);
  }

  get delivery(): number {
    if (this.entrega === 'tienda' || this.items.length === 0) return 0;
    return this.subtotal >= this.umbralEnvioGratis ? 0 : this.costoEnvio;
  }

  get total(): number {
    return this.subtotal + this.delivery;
  }

  agregar(servicio: ServicioLavanderia): void {
    const existente = this.items.find((i) => i.id === servicio.id);
    if (existente) {
      existente.cantidad += 1;
      return;
    }
    this.items = [
      ...this.items,
      {
        id: servicio.id,
        nombre: servicio.nombre,
        precio: servicio.precio,
        unidad: servicio.unidad,
        cantidad: 1,
      },
    ];
  }

  cambiarCantidad(id: number, delta: number): void {
    const item = this.items.find((i) => i.id === id);
    if (!item) return;
    const nueva = item.cantidad + delta;
    if (nueva <= 0) {
      this.quitar(id);
      return;
    }
    item.cantidad = nueva;
  }

  quitar(id: number): void {
    this.items = this.items.filter((i) => i.id !== id);
  }

  esFavorito(id: number): boolean {
    return this.favoritos.has(id);
  }

  /** Devuelve true si quedó como favorito. */
  alternarFavorito(id: number): boolean {
    if (this.favoritos.has(id)) {
      this.favoritos.delete(id);
      return false;
    }
    this.favoritos.add(id);
    return true;
  }

  /** Se llama al confirmar el pedido: vacía el carrito y pasa al siguiente código. */
  reiniciar(): void {
    this.items = [];
    this.notas = '';
    this.numeroPedido += 1;
  }
}
