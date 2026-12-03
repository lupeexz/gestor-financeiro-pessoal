import { AfterViewInit, Component, ElementRef, Input, OnChanges, OnDestroy, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ArcElement, Chart, Legend, PieController, Tooltip } from 'chart.js';
import { CATEGORIAS_CONFIG, Transacao } from '../../models/transacao.model';

Chart.register(PieController, ArcElement, Legend, Tooltip);

@Component({
  selector: 'app-grafico-categorias',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="card-grafico">
      <h2>Despesas por categoria</h2>
      <div class="canvas-container" [hidden]="!temDespesas">
        <canvas #pieCanvas role="img" [attr.aria-label]="descricaoGrafico"></canvas>
      </div>
      <p class="aviso" *ngIf="!temDespesas">Cadastre despesas para visualizar o gráfico.</p>
    </section>
  `,
  styles: [`
    .card-grafico {
      background: #fff;
      padding: 20px;
      border-radius: 12px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
      margin-bottom: 24px;
    }
    h2 { font-size: 1.15rem; color: #0f172a; margin-bottom: 16px; }
    .canvas-container { height: 300px; position: relative; }
    .aviso { color: #64748b; padding: 24px 0; text-align: center; }
  `]
})
export class GraficoCategoriasComponent implements OnChanges, AfterViewInit, OnDestroy {
  @Input() transacoes: Transacao[] = [];
  @ViewChild('pieCanvas', { static: true }) pieCanvas!: ElementRef<HTMLCanvasElement>;

  private readonly moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  private chart?: Chart<'pie', number[], string>;
  temDespesas = false;
  descricaoGrafico = '';

  ngOnChanges(): void {
    const totais = new Map<string, number>();
    for (const item of this.transacoes) {
      if (item.tipo !== 'despesa') continue;
      totais.set(item.categoria, (totais.get(item.categoria) ?? 0) + Math.round(item.valor * 100));
    }

    const labels = Array.from(totais.keys());
    const valores = Array.from(totais.values(), valor => valor / 100);
    this.temDespesas = labels.length > 0;
    this.descricaoGrafico = 'Despesas por categoria. ' +
      labels.map((categoria, i) => categoria + ': ' + this.moeda.format(valores[i])).join(', ');

    if (!this.chart) return;
    this.chart.data.labels = labels;
    this.chart.data.datasets[0].data = valores;
    this.chart.data.datasets[0].backgroundColor = labels.map(categoria =>
      Object.prototype.hasOwnProperty.call(CATEGORIAS_CONFIG, categoria)
        ? CATEGORIAS_CONFIG[categoria].cor
        : '#64748b');
    this.chart.update();
  }

  ngAfterViewInit(): void {
    this.chart = new Chart<'pie', number[], string>(this.pieCanvas.nativeElement, {
      type: 'pie',
      data: { labels: [], datasets: [{ data: [], borderWidth: 2, borderColor: '#fff' }] },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom' },
          tooltip: {
            callbacks: { label: contexto => contexto.label + ': ' + this.moeda.format(contexto.parsed) }
          }
        }
      }
    });
    this.ngOnChanges();
  }

  ngOnDestroy(): void {
    this.chart?.destroy();
  }
}
