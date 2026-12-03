import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { LISTA_CATEGORIAS, Transacao } from '../../models/transacao.model';

@Component({
  selector: 'app-transacao-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './transacao-form.component.html',
  styleUrls: ['./transacao-form.component.css']
})
export class TransacaoFormComponent implements OnChanges {
  @Input() transacaoEdicao: Transacao | null = null;
  @Input() cadastroConcluido = 0;
  @Input() ocupado = false;
  @Output() salvar = new EventEmitter<Transacao>();
  @Output() cancelarEdicao = new EventEmitter<void>();

  form = this.criarFormularioVazio();
  erro = '';

  get categorias(): string[] {
    const categoria = this.transacaoEdicao?.categoria;
    return categoria && !LISTA_CATEGORIAS.includes(categoria)
      ? [...LISTA_CATEGORIAS, categoria]
      : LISTA_CATEGORIAS;
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (!changes['transacaoEdicao'] && !changes['cadastroConcluido']) return;
    const item = this.transacaoEdicao;
    this.form = item ? { ...item, data: item.data.slice(0, 10) } : this.criarFormularioVazio();
    this.erro = '';
  }

  onSubmit(formulario: NgForm): void {
    const { descricao, valor, tipo, categoria, data } = this.form;
    if (this.ocupado || !formulario.valid) return;
    if (!descricao.trim() || valor === null || !Number.isFinite(valor) ||
        valor < 0.01 || Number(valor.toFixed(2)) !== valor) {
      this.erro = 'Preencha a descrição e informe um valor positivo com até duas casas decimais.';
      return;
    }
    this.erro = '';
    this.salvar.emit({ descricao: descricao.trim(), valor, tipo, categoria, data });
  }

  private criarFormularioVazio(): Omit<Transacao, 'valor'> & { valor: number | null } {
    const hoje = new Date();
    const mes = String(hoje.getMonth() + 1).padStart(2, '0');
    const dia = String(hoje.getDate()).padStart(2, '0');
    return {
      descricao: '',
      valor: null,
      tipo: 'despesa',
      categoria: 'Alimentação',
      data: `${hoje.getFullYear()}-${mes}-${dia}`
    };
  }
}
