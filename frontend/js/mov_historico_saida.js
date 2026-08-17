let resposta = document.getElementById('resposta')
let gerar_grafico = document.getElementById('gerar_grafico')
let meuGrafico = null

gerar_grafico.addEventListener('click', () => {
    resposta.innerHTML = '<p style="color: yellow;">Carregando dados de estoque...</p>'

    // Usa /produtos que tem dados reais com qtdeEstoque
    fetch(`${API_URL}/produtos`)
    .then(res => res.json())
    .then(dados => {
        console.log("=========================================")
        console.log("DADOS DOS PRODUTOS PARA GRÁFICO DE ESTOQUE:")
        console.log(dados)
        console.log("=========================================")

        // Filtra produtos com estoque crítico (< 10)
        let dadosCriticos = dados.filter(p => parseInt(p.qtdeEstoque || 0) < 10)

        if (dadosCriticos.length === 0) {
            resposta.innerHTML = '<p style="color: lightgreen;">Nenhum produto com estoque crítico (< 10 unidades). Estoque saudável!</p>'
            if (meuGrafico !== null) meuGrafico.destroy()
            return
        }

        // Ordena do menor para o maior estoque
        dadosCriticos.sort((a, b) => parseInt(a.qtdeEstoque) - parseInt(b.qtdeEstoque))

        let produtos = dadosCriticos.map(p => p.nome)
        let estoques = dadosCriticos.map(p => parseInt(p.qtdeEstoque || 0))

        resposta.innerHTML = `<p style="color: #ffaa00;">⚠️ Alerta! ${dadosCriticos.length} produto(s) com estoque crítico (< 10 unidades).</p>`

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
                labels: produtos,
                datasets: [{
                    label: 'Quantidade em Estoque',
                    data: estoques,
                    backgroundColor: estoques.map(v =>
                        v <= 3 ? 'rgba(255, 60, 60, 0.85)' :
                        v <= 6 ? 'rgba(255, 140, 0, 0.85)' :
                                 'rgba(255, 220, 50, 0.85)'
                    ),
                    borderColor: 'rgba(255,255,255,0.25)',
                    borderWidth: 1,
                    borderRadius: 6,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    title: {
                        display: true,
                        text: 'Estoque Físico Crítico (< 10 unidades)',
                        font: { size: 16, weight: 'bold' }
                    },
                    datalabels: {
                        display: true,
                        align: 'top',
                        color: 'white',
                        font: { weight: 'bold', size: 14 }
                    }
                },
                scales: {
                    x: {
                        ticks: { color: '#cbd5e1', maxRotation: 30 },
                        title: { display: true, text: 'Produto', color: '#94a3b8' },
                        grid: { color: 'rgba(255,255,255,0.04)' }
                    },
                    y: {
                        ticks: { color: '#cbd5e1', stepSize: 1 },
                        title: { display: true, text: 'Unidades em Estoque', color: '#94a3b8' },
                        beginAtZero: true,
                        suggestedMax: 12,
                        grid: { color: 'rgba(255,255,255,0.08)' }
                    }
                }
            }
        }

        meuGrafico = new Chart(ctx, config)
    })
    .catch(err => {
        console.error('Erro ao buscar dados de estoque:', err)
        resposta.innerHTML = '<p style="color: red;">Erro ao carregar dados do servidor.</p>'
    })
})
