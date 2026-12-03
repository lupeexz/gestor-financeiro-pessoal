export interface Transacao {
  _id?: string;
  createdAt?: string;
  descricao: string;
  valor: number;
  tipo: 'receita' | 'despesa';
  categoria: string;
  data: string;
}

export const CATEGORIAS_CONFIG: Record<string, { cor: string; fundo: string }> = {
  'Salário': { cor: '#15803d', fundo: '#dcfce7' },
  'Investimentos': { cor: '#0369a1', fundo: '#e0f2fe' },
  'Freelance': { cor: '#0f766e', fundo: '#ccfbf1' },
  'Alimentação': { cor: '#c2410c', fundo: '#ffedd5' },
  'Moradia': { cor: '#6d28d9', fundo: '#ede9fe' },
  'Transporte': { cor: '#b45309', fundo: '#fef3c7' },
  'Saúde': { cor: '#be123c', fundo: '#ffe4e6' },
  'Lazer': { cor: '#a21caf', fundo: '#fae8ff' },
  'Educação': { cor: '#1d4ed8', fundo: '#dbeafe' },
  'Outros': { cor: '#334155', fundo: '#f1f5f9' }
};

export const LISTA_CATEGORIAS = Object.keys(CATEGORIAS_CONFIG);
