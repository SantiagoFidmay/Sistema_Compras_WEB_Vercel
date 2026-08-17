let resposta = document.getElementById('resposta')
let gerar_grafico = document.getElementById('gerar_grafico')
let meuGrafico = null

gerar_grafico.addEventListener('click', () => {
    resposta.innerHTML = '<p style="color: yellow;">Carregando dados de volume de compras...</p>'

    fetch(`${API_URL}/relatorio/volume-compras`)
    .then(res => res.json())
    .then(dados => {
        console.log("=========================================")
        console.log("DADOS DO RELATÓRIO DE VOLUME DE COMPRAS:")
        console.log(dados)
        console.log("=========================================")

        // Sem histórico de compras no banco: exibe estoque atual como fallback
        if (!dados || dados.length === 0) {
            resposta.innerHTML = `
                <p style="color: #ffaa00;">⚠️ Nenhum movimento de compra registrado no sistema.</p>
                <p style="color: #94a3b8; font-size: 0.9em;">Exibindo estoque atual dos produtos como referência.</p>
            `

            fetch(`${API_URL}/produtos`)
            .then(res2 => res2.json())
            .then(produtos => {
                if (!produtos || produtos.length === 0) {
                    resposta.innerHTML = '<p style="color: red;">Nenhum dado disponível.</p>'
                    return
                }

                produtos.sort((a, b) => parseInt(b.qtdeEstoque || 0) - parseInt(a.qtdeEstoque || 0))
                let limite = produtos.length > 10 ? 10 : produtos.length

                let labels = []
                let quantidades = []
                for (let i = 0; i < limite; i++) {
                    labels.push(produtos[i].nome || `Produto ${i+1}`)
                    quantidades.push(parseInt(produtos[i].qtdeEstoque || 0))
                }

                renderGrafico(ctx, labels, quantidades, `Top ${limite} Produtos — Estoque Atual (sem histórico de compras)`)
            })
            return
        }

        dados.sort((a, b) => {
            let valorA = parseInt(a.quantidade_total_movimentada || 0)
            let valorB = parseInt(b.quantidade_total_movimentada || 0)
            return valorB - valorA
        })

        let limite = dados.length > 10 ? 10 : dados.length
        let labels = []
        let quantidades = []
        for (let i = 0; i < limite; i++) {
            labels.push(dados[i].nome || `Item ${i+1}`)
            quantidades.push(parseInt(dados[i].quantidade_total_movimentada || 0))
        }

        resposta.innerHTML = `<p style="color: lightgreen;">✅ Sucesso! Gráfico com dados reais de compras.</p>`
        renderGrafico(document.getElementById('graf').getContext('2d'), labels, quantidades, `Top ${limite} - Volume de Compras por Produto (Qtd)`)
    })
    .catch(err => {
        console.error('Erro ao buscar dados do relatório gráfico:', err)
        resposta.innerHTML = '<p style="color: red;">Erro ao carregar dados do servidor.</p>'
    })
})

// Variável para armazenar o context após o fetch aninhado
let ctx = document.getElementById('graf').getContext('2d')

function renderGrafico(ctx, labels, quantidades, titulo) {
    if (meuGrafico !== null) {
        meuGrafico.destroy()
    }

    if (typeof ChartDataLabels !== 'undefined') {
        Chart.register(ChartDataLabels)
    }

    Chart.defaults.color = '#fff'
    Chart.defaults.font.size = 13
    Chart.defaults.font.family = 'Segoe UI, sans-serif'

    meuGrafico = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Quantidade',
                data: quantidades,
                backgroundColor: [
                    'rgba(0, 255, 127, 0.85)',
                    'rgba(0, 200, 255, 0.85)',
                    'rgba(255, 165, 0, 0.85)',
                    'rgba(180, 100, 255, 0.85)',
                    'rgba(255, 80, 80, 0.85)',
                    'rgba(80, 200, 120, 0.85)',
                    'rgba(255, 220, 50, 0.85)',
                    'rgba(100, 160, 255, 0.85)',
                    'rgba(255, 120, 200, 0.85)',
                    'rgba(60, 220, 220, 0.85)',
                ],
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
                    text: titulo,
                    font: { size: 16, weight: 'bold' }
                },
                datalabels: {
                    display: true,
                    align: 'top',
                    anchor: 'end',
                    color: 'white',
                    font: { weight: 'bold', size: 13 }
                }
            },
            scales: {
                x: {
                    ticks: { color: '#cbd5e1', maxRotation: 30 },
                    title: { display: true, text: 'Produto', color: '#94a3b8' },
                    grid: { color: 'rgba(255,255,255,0.04)' }
                },
                y: {
                    ticks: { color: '#cbd5e1' },
                    title: { display: true, text: 'Quantidade', color: '#94a3b8' },
                    beginAtZero: true,
                    grid: { color: 'rgba(255,255,255,0.08)' }
                }
            }
        }
    })
}
