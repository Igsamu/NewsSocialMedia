import { Injectable, signal } from '@angular/core';

export interface DialogConfig {
  titulo: string;
  mensaje: string;
  tipo?: 'confirm' | 'alert' | 'danger';
  textoConfirmar?: string;
  textoCancelar?: string;
}

@Injectable({ providedIn: 'root' })
export class DialogService {
  visible = signal(false);
  config = signal<DialogConfig>({ titulo: '', mensaje: '' });

  private resolver: ((value: boolean) => void) | null = null;

  confirm(config: DialogConfig): Promise<boolean> {
    this.config.set({
      tipo: 'confirm',
      textoConfirmar: 'Confirmar',
      textoCancelar: 'Cancelar',
      ...config
    });
    this.visible.set(true);

    return new Promise(resolve => {
      this.resolver = resolve;
    });
  }

  alert(config: DialogConfig): Promise<void> {
    this.config.set({
      tipo: 'alert',
      textoConfirmar: 'Aceptar',
      ...config
    });
    this.visible.set(true);

    return new Promise(resolve => {
      this.resolver = () => resolve();
    });
  }

  aceptar(): void {
    this.visible.set(false);
    this.resolver?.(true);
    this.resolver = null;
  }

  cancelar(): void {
    this.visible.set(false);
    this.resolver?.(false);
    this.resolver = null;
  }
}