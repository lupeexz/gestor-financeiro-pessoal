import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CATEGORIAS_CONFIG, LISTA_CATEGORIAS, Transacao } from '../../models/transacao.model';

@Component({
  selector: 'app-transacao-lista',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './transacao-lista.component.html',
  styleUrls: ['./transacao-lista.component.css']
})
export class TransacaoListaComponent {
  @Input() transacoes: Transacao[] = [];
  @Input() ocupado = false;
  @Output() editar = new EventEmitter<Transacao>();
  @Output() excluir = new EventEmitter<string>();

  get categorias(): string[] {
    return [...new Set([...LISTA_CATEGORIAS, ...this.transacoes.map(item => item.categoria)])];
  }
  filtroCategoria = '';
  filtroTipo = '';

  get transacoesFiltradas(): Transacao[] {
    return this.transacoes.filter((t) => {
      const bateCategoria = !this.filtroCategoria || t.categoria === this.filtroCategoria;
      const bateTipo = !this.filtroTipo || t.tipo === this.filtroTipo;
      return bateCategoria && bateTipo;
    });
  }

  obterEstiloCategoria(categoria: string): { color: string; backgroundColor: string } {
    const config = Object.prototype.hasOwnProperty.call(CATEGORIAS_CONFIG, categoria)
      ? CATEGORIAS_CONFIG[categoria]
      : CATEGORIAS_CONFIG['Outros'];
    return {
      color: config.cor,
      backgroundColor: config.fundo
    };
  }

  limparFiltros(): void {
    this.filtroCategoria = '';
    this.filtroTipo = '';
  }
}
