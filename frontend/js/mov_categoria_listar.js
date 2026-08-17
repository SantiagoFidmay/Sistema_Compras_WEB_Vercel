let resposta = document.getElementById('resposta')
let gerar_grafico = document.getElementById('gerar_grafico')
let meuGrafico = null

gerar_grafico.addEventListener('click', () => {
    resposta.innerHTML = '<p style="color: yellow;">Carregando dados financeiros...</p>'

    // Usa /produtos que tem dados reais com preco e qtdeEstoque
    fetch(`${API_URL}/produtos`)
    .then(res => res.json())
    .then(dados => {
        console.log("=========================================")
        console.log("DADOS DOS PRODUTOS PARA GRÁFICO FINANCEIRO:")
        console.log(dados)
        console.log("=========================================")

        if (dados.length === 0) {
            resposta.innerHTML = '<p style="color: #ffaa00;">Nenhum produto encontrado no catálogo.</p>'
            return
        }

        // Agrupa por categoria e soma o valor em estoque (preco * qtdeEstoque)
        let categorias = {}
        dados.forEach(p => {
            let cat = p.categoria || 'Sem Categoria'
            let valor = parseFloat(p.preco || 0) * parseInt(p.qtdeEstoque || 0)
            if (!categorias[cat]) categorias[cat] = 0
            categorias[cat] += valor
        })

        // Converte para arrays e ordena pelos maiores valores
        let entries = Object.entries(categorias).sort((a, b) => b[1] - a[1])
        let limite = entries.length > 5 ? 5 : entries.length

        let labels = entries.slice(0, limite).map(e => e[0])
        let valores = entries.slice(0, limite).map(e => parseFloat(e[1].toFixed(2)))

        resposta.innerHTML = `<p style="color: lightgreen;">✅ Sucesso! Top ${limite} categorias por valor em estoque.</p>`

        if (meuGrafico !== null) {
            meuGrafico.destroy()
        }

        let ctx = document.getElementById('graf').getContext('2d')

        if (typeof ChartDataLabels !== 'undefined') {
            Chart.register(ChartDataLabels)
        }

        Chart.defaults.color = '#fff'
        Chart.defaults.font.size = 13
        Chart.defaults.font.family = 'Segoe UI, sans-serif'

        const config = {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Valor em Estoque (R$)',
                    data: valores,
                    backgroundColor: [
                        'rgba(0, 200, 255, 0.85)',
                        'rgba(180, 100, 255, 0.85)',
                        'rgba(0, 255, 127, 0.85)',
                        'rgba(255, 165, 0, 0.85)',
                        'rgba(255, 80, 80, 0.85)',
                    ],
                    borderColor: 'rgba(255,255,255,0.25)',
                    borderWidth: 1,
                    borderRadius: 6,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                indexAxis: 'y',
                plugins: {
                    legend: { display: false },
                    title: {
                        display: true,
                        text: 'Top 5 Categorias — Valor Total em Estoque (Preço × Qtd)',
                        font: { size: 16, weight: 'bold' }
                    },
                    datalabels: {
                        display: true,
                        align: 'right',
                        color: 'white',
                        font: { weight: 'bold', size: 13 },
                        formatter: (value) => `R$ ${parseFloat(value).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`
                    }
                },
                scales: {
                    x: {
                        ticks: {
                            color: '#cbd5e1',
                            callback: (value) => `R$ ${value.toLocaleString('pt-BR')}`
                        },
                        title: { display: true, text: 'Valor Total (R$)', color: '#94a3b8' },
                        grid: { color: 'rgba(255,255,255,0.08)' },
                        beginAtZero: true
                    },
                    y: {
                        ticks: { color: '#cbd5e1' },
                        title: { display: true, text: 'Categoria', color: '#94a3b8' },
                        grid: { color: 'rgba(255,255,255,0.04)' }
                    }
                }
            }
        }

        meuGrafico = new Chart(ctx, config)
    })
    .catch(err => {
        console.error('Erro ao buscar dados financeiros:', err)
        resposta.innerHTML = '<p style="color: red;">Erro ao carregar dados do servidor.</p>'
    })
})
