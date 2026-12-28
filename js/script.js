

const nome = document.getElementById("nome");
const telefone = document.getElementById("telefone");
const lanche = document.getElementById("lanche");
const quantidade = document.getElementById("quantidade");
const pimenta = document.getElementById("pimenta");
const valorPimenta = document.getElementById("valor-pimenta");
const horario = document.getElementById("horario");
const observacoes = document.getElementById("observacoes");

const botaoAdicionar = document.getElementById("btn-adicionar");
const botaoLimpar = document.getElementById("btn-limpar");

const contador = document.getElementById("contador");
const listaPedidos = document.getElementById("lista-pedidos");
const totalGeral = document.getElementById("total-geral");
const mensagens = document.getElementById("mensagens");


// conforme modifico o valor da pimenta ele atualiza

pimenta.addEventListener("input", function() {
    valorPimenta.textContent = pimenta.value;
});


// verifica qual radio esta marcado

function obterRadioMarcado(nomeGrupo) {

    const opcoes = document.querySelectorAll(
        'input[name="' + nomeGrupo + '"]'
    );

    for (const opcao of opcoes) {

        if (opcao.checked) {
            return opcao;
        }

    }

    return null;
}


// colocar o checked para pegar os adicionais

function obterAdicionais() {

    const marcados = document.querySelectorAll(
        'input[name="adicional"]:checked'
    );

    const nomes = [];
    let soma = 0;

    marcados.forEach(function(item, indice) {

        nomes.push(item.value);

        // Os três primeiros adicionais são gratuitos.
        if (indice >= 3) {
            soma += Number(item.dataset.preco);
        }

    });

    return {
        nomes: nomes,
        soma: soma
    };

}
// aqui ele exibe a mensagem de error

function mostrarErro(texto) {
    const mensagem = document.createElement("p");
    mensagem.textContent = texto;
    mensagem.classList.add("erro-mensagem");
    mensagens.appendChild(mensagem);

}


//após mostrar os erros ele vai limpar os erros nessa função(na verdade so irá limpar)

function limparErros() {
    mensagens.textContent = "";
    const camposComErro = document.querySelectorAll(".erro");
    camposComErro.forEach(function(campo) {
        campo.classList.remove("erro");
    });

}


// colocando uma validação nos campos obrigatorios

function validarFormulario(tamanho, entrega) {
    let valido = true;
    if (nome.value.trim() === "") {
        mostrarErro("Informe o nome do cliente.");
        nome.classList.add("erro");
        valido = false;

    }
    if (lanche.value === "") {
        mostrarErro("Selecione um lanche.");
        lanche.classList.add("erro");
        valido = false;
    }
    if (tamanho === null) {
        mostrarErro("Selecione o tamanho do lanche.");
        const opcoes = document.querySelectorAll(
            'input[name="tamanho"]'
        );
        opcoes.forEach(function(opcao) {
            opcao.classList.add("erro");
        });
        valido = false;

    }

    if (entrega === null) {
        mostrarErro("Selecione a forma de entrega.");
        const opcoes = document.querySelectorAll(
            'input[name="entrega"]'
        );
        opcoes.forEach(function(opcao) {
            opcao.classList.add("erro");
        });
        valido = false;

    }

    if (horario.value === "") {
        mostrarErro("Informe o horário do pedido.");
        horario.classList.add("erro");
        valido = false;
    }

    if (
        quantidade.value === "" ||
        !Number.isInteger(Number(quantidade.value)) ||
        Number(quantidade.value) < 1 ||
        Number(quantidade.value) > 10
    ) {
        mostrarErro("A quantidade deve ser entre 1 e 10.");
        quantidade.classList.add("erro");
        valido = false;
    }
    return valido;
}
// formatação do preço, para reais.
function formatarMoeda(valor) {
    return valor.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}
// cria o paragrafo
function criarParagrafo(texto, classe) {
    const paragrafo = document.createElement("p");
    paragrafo.textContent = texto;
    if (classe) {
        paragrafo.classList.add(classe);
    }
    return paragrafo;
}


// função da criação o cartão pedido
function criarCartao(dados) {
    const cartao = document.createElement("article");
    cartao.classList.add("card-pedido");
    cartao.dataset.subtotal = dados.subtotal.toFixed(2);
    // nome, lanche e tamanho
    const titulo = document.createElement("h3");
    titulo.textContent =
        dados.nome + " — " +
        dados.lanche + " (" + dados.tamanho + ")";
    cartao.appendChild(titulo);
    // quantidade, entrega e o horário
    cartao.appendChild(
        criarParagrafo(
            "Quantidade: " + dados.quantidade +
            " | " + dados.entrega +
            " | Horário: " + dados.horario
        )
    );
    // tel
    if (dados.telefone !== "") {
        cartao.appendChild(
            criarParagrafo("Telefone: " + dados.telefone)
        );
    }
    // pimenta
    cartao.appendChild(
        criarParagrafo("Pimenta: " + dados.pimenta + "/5")
    );
    // adicionais
    if (dados.adicionais.nomes.length > 0) {
        const lista = document.createElement("ul");
        dados.adicionais.nomes.forEach(function(nomeAdicional) {
            const item = document.createElement("li");
            item.textContent = nomeAdicional;
            lista.appendChild(item);
        });
        cartao.appendChild(lista);

    }
    // Obs
    if (dados.observacoes !== "") {
        cartao.appendChild(
            criarParagrafo("Observações: " + dados.observacoes)
        );
    }
    // total
    cartao.appendChild(
        criarParagrafo(
            "Subtotal: " + formatarMoeda(dados.subtotal),
            "subtotal"
        )
    );
    // botao remover
    const botaoRemover = document.createElement("button");
    botaoRemover.className = "btn-remover"
    botaoRemover.textContent = "Remover";
    botaoRemover.type = "button";
    botaoRemover.addEventListener("click", function() {
        cartao.remove();
        atualizarResumo();
    });

     cartao.appendChild(botaoRemover);
   

    const botaoPronto = document.createElement("button");
    botaoPronto.className = "btn-pronto"
    botaoPronto.textContent = "Pronto"
    botaoPronto.type = "button";
    
    botaoPronto.addEventListener("click",function(){
        botaoPronto.textContent = "Concluído";
        botaoPronto.classList.add("Ativo");

        atualizarResumo();
    });

    cartao.appendChild(botaoPronto);
    return cartao;

}
// atualiza o contador e o total
function atualizarResumo() {
    const cartoes = listaPedidos.querySelectorAll(".card-pedido");
    let total = 0;
    cartoes.forEach(function(cartao) {
        total += Number(cartao.dataset.subtotal);
    });
    if (cartoes.length === 0) {
        contador.textContent = "Nenhum pedido registrado";
        listaPedidos.textContent = "";
        const vazio = document.createElement("p");
        vazio.classList.add("lista-vazia");
        vazio.textContent = "Nenhum pedido por enquanto.";
        listaPedidos.appendChild(vazio);
    } else {
        contador.textContent =
            cartoes.length + " pedido(s) registrado(s)";

        const vazio = listaPedidos.querySelector(".lista-vazia");
        if (vazio) {
            vazio.remove();
        }
    }


    totalGeral.textContent = "Total: " + formatarMoeda(total);

}

//limpar novamente(formulario)
function limparFormulario() {
    nome.value = "";
    telefone.value = "";
    lanche.value = "";
    quantidade.value = 1;
    pimenta.value = 0;
    horario.value = "";
    observacoes.value = "";

    // para desmarcar as caixas radio
    const campos = document.querySelectorAll(
        'input[type="radio"], input[name="adicional"]'
    );

    campos.forEach(function(campo) {
        campo.checked = false;
    });

    valorPimenta.textContent = pimenta.value;
    limparErros();

}

//btn adcionar

botaoAdicionar.addEventListener("click", function() {
    limparErros();
    const tamanho = obterRadioMarcado("tamanho");
    const entrega = obterRadioMarcado("entrega");


    // Valida se o formulario

    if (!validarFormulario(tamanho, entrega)) {
        return;
    }


    // preço so do lanche

    const opcaoEscolhida = lanche.options[lanche.selectedIndex];

    const precoLanche = Number(opcaoEscolhida.dataset.preco);


    // preço do tamanho do lanche

    const precoTamanho = Number(tamanho.dataset.preco);


    //  os adicionais

    const adicionais = obterAdicionais();


    // subtotal

    const subtotal = (
        precoLanche +
        precoTamanho +
        adicionais.soma
    ) * Number(quantidade.value);


    // Reúne os dados com melhor visualização

    const dados = {

        nome: nome.value.trim(),

        telefone: telefone.value.trim(),

        lanche: opcaoEscolhida.textContent,

        tamanho: tamanho.value,

        quantidade: Number(quantidade.value),

        adicionais: adicionais,

        pimenta: pimenta.value,

        entrega: entrega.value === "delivery"
            ? "Delivery"
            : "Retirada no balcão",

        horario: horario.value,

        observacoes: observacoes.value.trim(),

        subtotal: subtotal

    };


    // cria o cartão

    const cartao = criarCartao(dados);

    listaPedidos.appendChild(cartao);




    atualizarResumo();


    // Limpa o new_order

    limparFormulario();

    nome.focus();

});


//limpar

botaoLimpar.addEventListener("click", function() {

    limparFormulario();

});


//resumo
atualizarResumo();