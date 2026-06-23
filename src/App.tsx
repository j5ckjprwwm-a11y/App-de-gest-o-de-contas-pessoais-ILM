
import { useEffect, useMemo, useState } from "react";

type Tipo = "Entrada" | "Despesa" | "Poupança" | "Investimento";

type Movimento = {
  id: number;
  descricao: string;
  valor: number;
  tipo: Tipo;
  categoria: string;
  data: string;
};



type Planeamento = {
  categoria: string;
  periodicidade: "Trimestral" | "Anual";
  valorTotalTexto: string;
  divisor: number;
};

type DadosGrafico = {
  nome: string;
  valor: number;
  cor: string;
};

const categoriasDespesa = [
  "Emprestimo casa",
  "Condominio",
  "Seguro de vida",
  "Seguro casa",
  "Seguro Carro",
  "Imposto Circulação",
  "Emprestimo obras",
  "Água",
  "Gás",
  "Eletricidade",
  "Net+TV",
  "Gasoleo",
  "Supermercado",
  "Ginásio",
  "Restaurantes",
  "Uber",
  "Extra",
];

const categoriasFixas = [
  "Emprestimo casa",
  "Condominio",
  "Seguro de vida",
  "Seguro casa",
  "Seguro Carro",
  "Imposto Circulação",
  "Emprestimo obras",
  "Água",
  "Gás",
  "Eletricidade",
  "Net+TV",
  "Gasoleo",
  "Supermercado",
  "Ginásio",
];

const categoriasPoupanca = [
  "Poupança viagem",
  "Poupança investimentos",
  "Poupança reforma",
];

const categoriasInvestimento = [
  "ETF",
  "Ações",
  "Cripto",
  "Poupança investimentos",
  "Poupança reforma",
  "Outros",
];

const categoriasEntrada = ["Salário", "Rendimento extra", "Reembolso", "Outros"];

const planeamentoInicial: Planeamento[] = [
  {
    categoria: "Condominio",
    periodicidade: "Trimestral",
    valorTotalTexto: "",
    divisor: 3,
  },
  {
    categoria: "Seguro de vida",
    periodicidade: "Anual",
    valorTotalTexto: "",
    divisor: 12,
  },
  {
    categoria: "Seguro casa",
    periodicidade: "Anual",
    valorTotalTexto: "",
    divisor: 12,
  },
  {
    categoria: "Seguro Carro",
    periodicidade: "Anual",
    valorTotalTexto: "",
    divisor: 12,
  },
  {
    categoria: "Imposto Circulação",
    periodicidade: "Anual",
    valorTotalTexto: "",
    divisor: 12,
  },
];

const cores = [
  "#2563eb",
  "#16a34a",
  "#dc2626",
  "#f59e0b",
  "#7c3aed",
  "#0891b2",
  "#db2777",
  "#65a30d",
  "#ea580c",
  "#4f46e5",
  "#0f766e",
  "#9333ea",
  "#be123c",
  "#111827",
  "#64748b",
  "#84cc16",
  "#06b6d4",
  "#ec4899",
  "#f97316",
  "#22c55e",
  "#3b82f6",
  "#ef4444",
  "#a855f7",
  "#14b8a6",
];

function parseValor(valor: string) {
  if (!valor) return 0;

  const limpo = valor.toString().replace(/\s/g, "").replace(",", ".");
  const numero = parseFloat(limpo);

  return Number.isNaN(numero) ? 0 : numero;
}

function formatarEuro(valor: number) {
  return valor.toLocaleString("pt-PT", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function normalizarTexto(texto: string) {
  return texto
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

function categoriaCorresponde(categoriaMovimento: string, categoriaBase: string) {
  const movimento = normalizarTexto(categoriaMovimento);
  const base = normalizarTexto(categoriaBase);

  return (
    movimento === base ||
    movimento.startsWith(`${base} `) ||
    movimento.startsWith(`${base}(`)
  );
}

function categoriasPorTipo(tipo: Tipo) {
  if (tipo === "Despesa") return categoriasDespesa;
  if (tipo === "Poupança") return categoriasPoupanca;
  if (tipo === "Investimento") return categoriasInvestimento;
  return categoriasEntrada;
}

function PieChart({
  titulo,
  dados,
}: {
  titulo: string;
  dados: DadosGrafico[];
}) {
  const total = dados.reduce((soma, item) => soma + item.valor, 0);

  if (total <= 0) {
    return (
      <div style={styles.card}>
        <h2>{titulo}</h2>
        <p>Ainda não há dados para este gráfico.</p>
      </div>
    );
  }

  let acumulado = 0;

  const gradient = dados
    .map((item) => {
      const inicio = (acumulado / total) * 100;
      acumulado += item.valor;
      const fim = (acumulado / total) * 100;
      return `${item.cor} ${inicio}% ${fim}%`;
    })
    .join(", ");

  return (
    <div style={styles.card}>
      <h2>{titulo}</h2>

      <div style={styles.chartContainer}>
        <div
          style={{
            ...styles.pie,
            background: `conic-gradient(${gradient})`,
          }}
        />

        <div style={styles.legend}>
          {dados.map((item) => {
            const percentagem = total > 0 ? (item.valor / total) * 100 : 0;

            return (
              <div key={item.nome} style={styles.legendItem}>
                <span style={{ ...styles.colorDot, background: item.cor }} />
                <span style={{ flex: 1 }}>{item.nome}</span>
                <b>
                  {formatarEuro(item.valor)} € ({percentagem.toFixed(1)}%)
                </b>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [movimentos, setMovimentos] = useState<Movimento[]>(() => {
    try {
      const dados = localStorage.getItem("movimentos-financeiros");
      return dados ? JSON.parse(dados) : [];
    } catch {
      return [];
    }
  });

  const [planeamento, setPlaneamento] = useState<Planeamento[]>(() => {
    try {
      const dados = localStorage.getItem("planeamento-despesas");

      if (!dados) return planeamentoInicial;

      const dadosParseados = JSON.parse(dados);

      return planeamentoInicial.map((itemInicial) => {
        const guardado = dadosParseados.find(
          (item: any) =>
            normalizarTexto(item.categoria) ===
            normalizarTexto(itemInicial.categoria)
        );

        if (!guardado) return itemInicial;

        return {
          ...itemInicial,
          valorTotalTexto:
            guardado.valorTotalTexto ??
            (guardado.valorTotal
              ? String(guardado.valorTotal).replace(".", ",")
              : ""),
        };
      });
    } catch {
      return planeamentoInicial;
    }
  });

  const [descricao, setDescricao] = useState("");
  const [valor, setValor] = useState("");
  const [tipo, setTipo] = useState<Tipo>("Despesa");
  const [categoria, setCategoria] = useState("Emprestimo casa");
  const [data, setData] = useState(new Date().toISOString().slice(0, 10));
  const [mesSelecionado, setMesSelecionado] = useState(
    new Date().toISOString().slice(0, 7)
  );
  const [editId, setEditId] = useState<number | null>(null);

  useEffect(() => {
    localStorage.setItem("movimentos-financeiros", JSON.stringify(movimentos));
  }, [movimentos]);

  useEffect(() => {
    localStorage.setItem("planeamento-despesas", JSON.stringify(planeamento));
  }, [planeamento]);

  const mudarTipo = (novoTipo: Tipo) => {
    setTipo(novoTipo);
    setCategoria(categoriasPorTipo(novoTipo)[0]);
  };

  const limparFormulario = () => {
    setDescricao("");
    setValor("");
    setTipo("Despesa");
    setCategoria("Emprestimo casa");
    setData(new Date().toISOString().slice(0, 10));
    setEditId(null);
  };

  const adicionarOuEditar = () => {
    const valorNumerico = parseValor(valor);

    if (!valor || valorNumerico <= 0) {
      alert("Insere um valor válido. Exemplo: 12.50 ou 12,50");
      return;
    }

    if (editId !== null) {
      setMovimentos(
        movimentos.map((m) =>
          m.id === editId
            ? {
                ...m,
                descricao: descricao || categoria,
                valor: valorNumerico,
                tipo,
                categoria,
                data,
              }
            : m
        )
      );
    } else {
      const novoMovimento: Movimento = {
        id: Date.now(),
        descricao: descricao || categoria,
        valor: valorNumerico,
        tipo,
        categoria,
        data,
      };

      setMovimentos([novoMovimento, ...movimentos]);
    }

    limparFormulario();
  };

  const editar = (movimento: Movimento) => {
    setEditId(movimento.id);
    setDescricao(movimento.descricao);
    setValor(String(movimento.valor).replace(".", ","));
    setTipo(movimento.tipo);
    setCategoria(movimento.categoria);
    setData(movimento.data);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const apagar = (id: number) => {
    setMovimentos(movimentos.filter((m) => m.id !== id));
  };

  const atualizarPlaneamento = (categoria: string, valorTexto: string) => {
    setPlaneamento(
      planeamento.map((item) =>
        normalizarTexto(item.categoria) === normalizarTexto(categoria)
          ? {
              ...item,
              valorTotalTexto: valorTexto,
            }
          : item
      )
    );
  };



  const movimentosDoMes = useMemo(() => {
    const [ano, mes] = mesSelecionado.split("-").map(Number);
  
    // início → dia 22 do mês anterior
    const inicio = new Date(ano, mes - 2, 22);
  
    // fim → dia 22 do mês atual
    const fim = new Date(ano, mes - 1, 22);
  
    return movimentos.filter((m) => {
      const dataMov = new Date(m.data);
      return dataMov >= inicio && dataMov < fim;
    });
  }, [movimentos, mesSelecionado]);
  ``
  
  

  const entradas = movimentosDoMes
    .filter((m) => m.tipo === "Entrada")
    .reduce((soma, m) => soma + m.valor, 0);

  const despesas = movimentosDoMes
    .filter((m) => m.tipo === "Despesa")
    .reduce((soma, m) => soma + m.valor, 0);

  const poupanca = movimentosDoMes
    .filter((m) => m.tipo === "Poupança")
    .reduce((soma, m) => soma + m.valor, 0);

  const investimentos = movimentosDoMes
    .filter((m) => m.tipo === "Investimento")
    .reduce((soma, m) => soma + m.valor, 0);

  const totalGuardarMensal = planeamento.reduce((soma, item) => {
    const valorNumerico = parseValor(item.valorTotalTexto);
    return soma + valorNumerico / item.divisor;
  }, 0);

  const despesasTotais = despesas + totalGuardarMensal;

  const saldoFinal = entradas - despesasTotais - poupanca - investimentos;

  const despesasPorCategoria = useMemo(() => {
    const mapaDespesas = new Map<string, number>();

    movimentosDoMes
      .filter((m) => m.tipo === "Despesa")
      .forEach((m) => {
        const nomeCategoria = m.categoria?.trim() || "Sem categoria";
        const valorAtual = mapaDespesas.get(nomeCategoria) || 0;

        mapaDespesas.set(nomeCategoria, valorAtual + m.valor);
      });

    const resultado = Array.from(mapaDespesas.entries()).map(
      ([nome, valor], index) => ({
        nome,
        valor,
        cor: cores[index % cores.length],
      })
    );

    if (totalGuardarMensal > 0) {
      resultado.push({
        nome: "Guardar/mês para anuais e trimestrais",
        valor: totalGuardarMensal,
        cor: "#111827",
      });
    }

    return resultado.sort((a, b) => b.valor - a.valor);
  }, [movimentosDoMes, totalGuardarMensal]);

  const distribuicaoMensalAgrupada = useMemo(() => {
    const totalFixas =
      movimentosDoMes
        .filter(
          (m) =>
            m.tipo === "Despesa" &&
            categoriasFixas.some((cat) =>
              categoriaCorresponde(m.categoria, cat)
            )
        )
        .reduce((soma, m) => soma + m.valor, 0) + totalGuardarMensal;

    const mapaRestantes = new Map<string, number>();

    movimentosDoMes
      .filter(
        (m) =>
          m.tipo === "Despesa" &&
          !categoriasFixas.some((cat) =>
            categoriaCorresponde(m.categoria, cat)
          )
      )
      .forEach((m) => {
        const nomeCategoria = m.categoria?.trim() || "Sem categoria";
        const valorAtual = mapaRestantes.get(nomeCategoria) || 0;

        mapaRestantes.set(nomeCategoria, valorAtual + m.valor);
      });

    const totalPoupancas = movimentosDoMes
      .filter((m) => m.tipo === "Poupança")
      .reduce((soma, m) => soma + m.valor, 0);

    const totalInvestimentos = movimentosDoMes
      .filter((m) => m.tipo === "Investimento")
      .reduce((soma, m) => soma + m.valor, 0);

    const restantes = Array.from(mapaRestantes.entries()).map(
      ([nome, valor], index) => ({
        nome,
        valor,
        cor: cores[(index + 3) % cores.length],
      })
    );

    const resultado: DadosGrafico[] = [];

    if (totalFixas > 0) {
      resultado.push({
        nome: "Contas fixas / essenciais",
        valor: totalFixas,
        cor: "#2563eb",
      });
    }

    resultado.push(...restantes);

    if (totalPoupancas > 0) {
      resultado.push({
        nome: "Poupanças",
        valor: totalPoupancas,
        cor: "#16a34a",
      });
    }

    if (totalInvestimentos > 0) {
      resultado.push({
        nome: "Investimentos",
        valor: totalInvestimentos,
        cor: "#7c3aed",
      });
    }

    return resultado.sort((a, b) => b.valor - a.valor);
  }, [movimentosDoMes, totalGuardarMensal]);

  const poupancaPorObjetivo = categoriasPoupanca
    .map((cat, index) => {
      const total = movimentosDoMes
        .filter(
          (m) =>
            m.tipo === "Poupança" &&
            normalizarTexto(m.categoria) === normalizarTexto(cat)
        )
        .reduce((soma, m) => soma + m.valor, 0);

      return {
        nome: cat,
        valor: total,
        cor: cores[index % cores.length],
      };
    })
    .filter((item) => item.valor > 0);

  return (
    <div style={styles.page}>
      <h1 style={styles.title}>Gestor Mensal de Despesas e Poupança</h1>
      <p style={styles.subtitle}>
        Controla entradas, despesas mensais, poupanças, investimentos e valores
        a guardar para despesas anuais/trimestrais.
      </p>

      <div style={styles.grid}>
        <div style={styles.card}>
          <h2>{editId !== null ? "Editar movimento" : "Adicionar movimento"}</h2>

          <label>Descrição</label>
          <input
            style={styles.input}
            placeholder="Ex: supermercado, salário..."
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
          />

          <label>Valor (€)</label>
          <input
            style={styles.input}
            type="text"
            inputMode="decimal"
            placeholder="Ex: 250.50 ou 250,50"
            value={valor}
            onChange={(e) => setValor(e.target.value)}
          />

          <label>Tipo</label>
          <select
            style={styles.input}
            value={tipo}
            onChange={(e) => mudarTipo(e.target.value as Tipo)}
          >
            <option>Entrada</option>
            <option>Despesa</option>
            <option>Poupança</option>
            <option>Investimento</option>
          </select>

          <label>Categoria</label>
          <select
            style={styles.input}
            value={categoria}
            onChange={(e) => setCategoria(e.target.value)}
          >
            {categoriasPorTipo(tipo).map((cat) => (
              <option key={cat}>{cat}</option>
            ))}
          </select>

          <label>Data</label>
          <input
            style={styles.input}
            type="date"
            value={data}
            onChange={(e) => setData(e.target.value)}
          />

          <button style={styles.button} onClick={adicionarOuEditar}>
            {editId !== null ? "Guardar alterações" : "Adicionar"}
          </button>

          {editId !== null && (
            <button style={styles.cancelButton} onClick={limparFormulario}>
              Cancelar edição
            </button>
          )}
        </div>

        <div style={styles.card}>
          <h2>Resumo mensal</h2>

          <label>Mês (eg: Agosto= 22 Jul → 21 Ago)</label>
          <input
            style={styles.input}
            type="month"
            value={mesSelecionado}
            onChange={(e) => setMesSelecionado(e.target.value)}
          />

          <div style={styles.summary}>
            <p>
              💼 Entradas: <b>{formatarEuro(entradas)} €</b>
            </p>

            <p>
              💸 Despesas mensais: <b>{formatarEuro(despesas)} €</b>
            </p>

            <p>
              💰 Poupança: <b>{formatarEuro(poupanca)} €</b>
            </p>

            <p>
              📈 Investimentos: <b>{formatarEuro(investimentos)} €</b>
            </p>

            <p>
              📌 Guardar/mês para anuais e trimestrais:{" "}
              <b>{formatarEuro(totalGuardarMensal)} €</b>
            </p>

            <p>
              🧾 Despesas totais consideradas:{" "}
              <b>{formatarEuro(despesasTotais)} €</b>
            </p>

            <hr />

            <p style={{ fontSize: 20 }}>
              Saldo final:{" "}
              <b style={{ color: saldoFinal >= 0 ? "#16a34a" : "#dc2626" }}>
                {formatarEuro(saldoFinal)} €
              </b>
            </p>
          </div>
        </div>
      </div>

      <div style={styles.card}>
        <h2>Guardar por mês para despesas anuais/trimestrais</h2>
        <p style={styles.subtitle}>
          Coloca o valor total da despesa. A app calcula automaticamente quanto
          deves guardar por mês. Este valor é considerado uma despesa e é
          subtraído ao saldo final.
        </p>

        <div style={{ overflowX: "auto" }}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Despesa</th>
                <th style={styles.th}>Periodicidade</th>
                <th style={styles.th}>Valor total (€)</th>
                <th style={styles.th}>Guardar por mês</th>
              </tr>
            </thead>
            <tbody>
              {planeamento.map((item) => {
                const valorNumerico = parseValor(item.valorTotalTexto);
                const guardarPorMes = valorNumerico / item.divisor;

                return (
                  <tr key={item.categoria}>
                    <td style={styles.td}>{item.categoria}</td>
                    <td style={styles.td}>{item.periodicidade}</td>
                    <td style={styles.td}>
                      <input
                        style={styles.smallInput}
                        type="text"
                        inputMode="decimal"
                        value={item.valorTotalTexto}
                        placeholder="Ex: 300,50"
                        onChange={(e) =>
                          atualizarPlaneamento(item.categoria, e.target.value)
                        }
                      />
                    </td>
                    <td style={styles.td}>
                      <b>{formatarEuro(guardarPorMes)} €</b>
                    </td>
                  </tr>
                );
              })}

              <tr>
                <td style={styles.td} colSpan={3}>
                  <b>Total a guardar por mês</b>
                </td>
                <td style={styles.td}>
                  <b>{formatarEuro(totalGuardarMensal)} €</b>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <PieChart
        titulo="Gráfico circular — despesas por categoria"
        dados={despesasPorCategoria}
      />

      <PieChart
        titulo="Gráfico circular — distribuição mensal total"
        dados={distribuicaoMensalAgrupada}
      />

      <PieChart
        titulo="Gráfico circular — poupança por objetivo"
        dados={poupancaPorObjetivo}
      />

      <div style={styles.card}>
        <h2>Histórico do mês</h2>

        {movimentosDoMes.length === 0 ? (
          <p>Ainda não adicionaste movimentos neste mês.</p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Data</th>
                  <th style={styles.th}>Tipo</th>
                  <th style={styles.th}>Categoria</th>
                  <th style={styles.th}>Descrição</th>
                  <th style={styles.th}>Valor</th>
                  <th style={styles.th}>Ações</th>
                </tr>
              </thead>

              <tbody>
                {movimentosDoMes.map((m) => (
                  <tr key={m.id}>
                    <td style={styles.td}>{m.data}</td>
                    <td style={styles.td}>{m.tipo}</td>
                    <td style={styles.td}>{m.categoria}</td>
                    <td style={styles.td}>{m.descricao}</td>
                    <td style={styles.td}>{formatarEuro(m.valor)} €</td>
                    <td style={styles.td}>
                      <button
                        style={styles.editButton}
                        onClick={() => editar(m)}
                      >
                        Editar
                      </button>
                      <button
                        style={styles.deleteButton}
                        onClick={() => apagar(m.id)}
                      >
                        Apagar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

const styles: any = {
  page: {
    padding: 24,
    fontFamily: "Arial, sans-serif",
    background: "#f4f6f8",
    minHeight: "100vh",
    color: "#111827",
  },
  title: {
    marginBottom: 4,
  },
  subtitle: {
    marginTop: 0,
    color: "#6b7280",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: 20,
    marginTop: 20,
  },
  card: {
    background: "white",
    borderRadius: 16,
    padding: 20,
    boxShadow: "0 8px 20px rgba(0,0,0,0.06)",
    marginTop: 20,
  },
  input: {
    width: "100%",
    padding: 10,
    marginTop: 6,
    marginBottom: 14,
    borderRadius: 8,
    border: "1px solid #d1d5db",
    fontSize: 14,
    boxSizing: "border-box",
  },
  smallInput: {
    width: 130,
    padding: 8,
    borderRadius: 8,
    border: "1px solid #d1d5db",
    fontSize: 14,
  },
  button: {
    width: "100%",
    padding: 12,
    borderRadius: 8,
    border: "none",
    background: "#2563eb",
    color: "white",
    fontWeight: "bold",
    cursor: "pointer",
  },
  cancelButton: {
    width: "100%",
    padding: 12,
    borderRadius: 8,
    border: "none",
    background: "#e5e7eb",
    color: "#111827",
    fontWeight: "bold",
    cursor: "pointer",
    marginTop: 10,
  },
  editButton: {
    padding: "6px 10px",
    borderRadius: 6,
    border: "none",
    background: "#dbeafe",
    color: "#1d4ed8",
    cursor: "pointer",
    marginRight: 8,
  },
  deleteButton: {
    padding: "6px 10px",
    borderRadius: 6,
    border: "none",
    background: "#fee2e2",
    color: "#b91c1c",
    cursor: "pointer",
  },
  summary: {
    lineHeight: 1.8,
  },
  chartContainer: {
    display: "grid",
    gridTemplateColumns: "220px 1fr",
    gap: 24,
    alignItems: "center",
  },
  pie: {
    width: 220,
    height: 220,
    borderRadius: "50%",
    border: "8px solid #f9fafb",
    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
  },
  legend: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
  },
  legendItem: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    fontSize: 14,
  },
  colorDot: {
    width: 14,
    height: 14,
    borderRadius: "50%",
    display: "inline-block",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
  },
  th: {
    textAlign: "left",
    borderBottom: "1px solid #e5e7eb",
    padding: 10,
    background: "#f9fafb",
  },
  td: {
    borderBottom: "1px solid #e5e7eb",
    padding: 10,
  },
};

