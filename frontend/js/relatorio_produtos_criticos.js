let resposta = document.getElementById('resposta')
let btn_listar = document.getElementById('btn_listar')
let tabela_container = document.getElementById('tabela_container')

btn_listar.addEventListener('click', () => {
    resposta.innerHTML = '<p style="color: yellow;">Buscando produtos com estoque crítico...</p>'
    tabela_container.innerHTML = ''

    fetch(`${API_URL}/produtos`)
    .then(res => res.json())
    .then(produtos => {
        // Filtra localmente produtos com estoque < 10
        let criticos = produtos.filter(p => parseInt(p.qtdeEstoque || 0) < 10)

        if (criticos.length === 0) {
            resposta.innerHTML = '<p style="color: lightgreen;">✅ Nenhum produto crítico encontrado. Estoque saudável!</p>'
            return
        }

        // Ordena do menor para o maior estoque
        criticos.sort((a, b) => parseInt(a.qtdeEstoque) - parseInt(b.qtdeEstoque))

        resposta.innerHTML = `<p style="color: #ffaa00;">⚠️ Alerta! ${criticos.length} produto(s) com estoque crítico (< 10 unidades).</p>`

        let tabela = '<table><tr><th>Código do Produto</th><th>Nome</th><th>Categoria</th><th>Quantidade Atual (Estoque)</th></tr>'

        for (let i = 0; i < criticos.length; i++) {
            let cor = criticos[i].qtdeEstoque <= 3 ? 'red' : '#ffaa00'
            tabela += `<tr>
                <td>${criticos[i].codProduto}</td>
                <td>${criticos[i].nome}</td>
                <td>${criticos[i].categoria}</td>
                <td style="color: ${cor}; font-weight: bold;">${criticos[i].qtdeEstoque}</td>
            </tr>`
        }

        tabela += '</table>'
        tabela_container.innerHTML = tabela
    })
    .catch(err => {
        console.error('Erro ao listar Produtos Críticos:', err)
        resposta.innerHTML = '<p style="color: red;">Erro ao carregar o Relatório Analítico.</p>'
    })
})
