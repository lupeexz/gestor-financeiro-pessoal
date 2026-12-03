import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';
import { Transacao } from './models/transacao.model';
import { TransacaoService } from './services/transacao.service';
import { TransacaoFormComponent } from './components/transacao-form/transacao-form.component';
import { TransacaoListaComponent } from './components/transacao-lista/transacao-lista.component';
import { GraficoCategoriasComponent } from './components/grafico-categorias/grafico-categorias.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, TransacaoFormComponent, TransacaoListaComponent, GraficoCategoriasComponent],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  private readonly transacaoService = inject(TransacaoService);

  transacoes: Transacao[] = [];
  transacaoEmEdicao: Transacao | null = null;
  erroApi = '';
  carregando = false;
  falhaAoCarregar = false;
  cadastroConcluido = 0;
  processando = false;
  totalReceitas = 0;
  totalDespesas = 0;
  saldo = 0;

  ngOnInit(): void {
    this.carregarTransacoes();
  }

  carregarTransacoes(): void {
    this.erroApi = '';
    this.carregando = true;
    this.falhaAoCarregar = false;
    this.transacaoService.listar().pipe(finalize(() => this.carregando = false)).subscribe({
      next: dados => this.atualizarLista(dados),
      error: erro => {
        this.falhaAoCarregar = true;
        this.mostrarErro(erro);
      }
    });
  }

  onSalvarTransacao(transacao: Transacao): void {
    if (this.processando || this.carregando) return;
    this.erroApi = '';
    this.processando = true;
    const id = this.transacaoEmEdicao?._id;
    const requisicao = id
      ? this.transacaoService.atualizar(id, transacao)
      : this.transacaoService.criar(transacao);

    requisicao.pipe(finalize(() => this.processando = false)).subscribe({
      next: salva => {
        this.atualizarLista([salva, ...this.transacoes.filter(item => item._id !== salva._id)]);
        this.transacaoEmEdicao = null;
        if (!id) this.cadastroConcluido++;
      },
      error: erro => this.mostrarErro(erro)
    });
  }

  onEditarTransacao(transacao: Transacao): void {
    this.erroApi = '';
    this.transacaoEmEdicao = { ...transacao };
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  onCancelarEdicao(): void {
    this.transacaoEmEdicao = null;
    this.erroApi = '';
  }

  onExcluirTransacao(id: string): void {
    if (this.processando || !window.confirm('Deseja realmente excluir esta movimentação?')) return;
    this.erroApi = '';
    this.processando = true;
    this.transacaoService.excluir(id).pipe(finalize(() => this.processando = false)).subscribe({
      next: () => {
        if (this.transacaoEmEdicao?._id === id) this.transacaoEmEdicao = null;
        this.atualizarLista(this.transacoes.filter(item => item._id !== id));
      },
      error: erro => this.mostrarErro(erro)
    });
  }

  private atualizarLista(dados: Transacao[]): void {
    this.transacoes = dados.sort((a, b) =>
      b.data.localeCompare(a.data) || (b.createdAt ?? '').localeCompare(a.createdAt ?? ''));
    let receitas = 0;
    let despesas = 0;
    for (const item of dados) {
      const centavos = Math.round(item.valor * 100);
      if (item.tipo === 'receita') receitas += centavos;
      else despesas += centavos;
    }
    this.totalReceitas = receitas / 100;
    this.totalDespesas = despesas / 100;
    this.saldo = (receitas - despesas) / 100;
  }

  private mostrarErro(erro: HttpErrorResponse): void {
    this.erroApi = erro.status === 0
      ? 'Não foi possível conectar à API. Verifique se o backend está em execução.'
      : erro.error?.mensagem || 'Não foi possível concluir a operação.';
  }
}
