const visorResultado = document.getElementById("resultado");
const visorExpressao = document.getElementById("expressao");
const listaHistorico = document.getElementById("lista-historico");
const botaoTema = document.getElementById("botao-tema");
const botaoLimparHistorico = document.getElementById("limpar-historico");
const areaBotoes = document.getElementById("botoes");

let numeroAtual = "";
let numeroAnterior = "";
let operador = "";
let acabouDeCalcular = false;
let historico = [];

function simbolo(op) {
    if (op === "*") return "×";
    if (op === "/") return "÷";
    if (op === "-") return "−";
    return op;
}

function formatar(texto) {
    return texto.replace(".", ",");
}

function atualizarVisor() {
    let principal = numeroAtual;

    if (principal === "") {
        principal = numeroAnterior !== "" ? numeroAnterior : "0";
    }

    visorResultado.textContent = formatar(principal);
    visorResultado.classList.toggle("pequeno", principal.length > 10);

    if (numeroAnterior !== "") {
        visorExpressao.textContent = formatar(numeroAnterior) + " " + simbolo(operador);
    } else {
        visorExpressao.textContent = "";
    }

    marcarOperadorAtivo();
}

function marcarOperadorAtivo() {
    const botoesOperador = document.querySelectorAll(".operador");

    botoesOperador.forEach(function (botao) {
        const ativo = botao.dataset.operador === operador && numeroAtual === "";
        botao.classList.toggle("ativo", ativo);
    });
}

function adicionarNumero(n) {
    if (acabouDeCalcular) {
        numeroAtual = "";
        acabouDeCalcular = false;
    }

    if (numeroAtual.length >= 15) {
        return;
    }

    if (n === ".") {
        if (numeroAtual.includes(".")) {
            return;
        }
        if (numeroAtual === "" || numeroAtual === "-") {
            numeroAtual = numeroAtual + "0";
        }
    }

    if (numeroAtual === "0" && n !== ".") {
        numeroAtual = n;
    } else {
        numeroAtual = numeroAtual + n;
    }

    atualizarVisor();
}

function escolherOperador(op) {
    if (numeroAtual === "" && numeroAnterior !== "") {
        operador = op;
        atualizarVisor();
        return;
    }

    if (numeroAtual === "") {
        return;
    }

    if (numeroAnterior !== "") {
        calcular();
    }

    numeroAnterior = numeroAtual;
    numeroAtual = "";
    operador = op;
    acabouDeCalcular = false;
    atualizarVisor();
}

function calcular() {
    if (numeroAnterior === "" || numeroAtual === "") {
        return;
    }

    const a = parseFloat(numeroAnterior);
    const b = parseFloat(numeroAtual);
    let resultado;

    if (operador === "+") {
        resultado = a + b;
    } else if (operador === "-") {
        resultado = a - b;
    } else if (operador === "*") {
        resultado = a * b;
    } else if (operador === "/") {
        if (b === 0) {
            limpar();
            visorResultado.textContent = "Divisão por zero";
            visorResultado.classList.add("pequeno");
            return;
        }
        resultado = a / b;
    }

    resultado = parseFloat(resultado.toFixed(8));

    const conta = formatar(numeroAnterior) + " " + simbolo(operador) + " " + formatar(numeroAtual);
    adicionarAoHistorico(conta, String(resultado));

    numeroAtual = String(resultado);
    numeroAnterior = "";
    operador = "";
    acabouDeCalcular = true;
    atualizarVisor();
}

function limpar() {
    numeroAtual = "";
    numeroAnterior = "";
    operador = "";
    acabouDeCalcular = false;
    atualizarVisor();
}

function apagar() {
    if (acabouDeCalcular) {
        return;
    }

    numeroAtual = numeroAtual.slice(0, -1);

    if (numeroAtual === "-") {
        numeroAtual = "";
    }

    atualizarVisor();
}

function porcentagem() {
    if (numeroAtual === "") {
        return;
    }

    numeroAtual = String(parseFloat((parseFloat(numeroAtual) / 100).toFixed(8)));
    atualizarVisor();
}

function inverterSinal() {
    if (numeroAtual === "" || numeroAtual === "0") {
        return;
    }

    if (numeroAtual.startsWith("-")) {
        numeroAtual = numeroAtual.slice(1);
    } else {
        numeroAtual = "-" + numeroAtual;
    }

    atualizarVisor();
}

function salvarHistorico() {
    try {
        localStorage.setItem("historico", JSON.stringify(historico));
    } catch (erro) {
        console.log("Não foi possível salvar o histórico");
    }
}

function carregarHistorico() {
    try {
        const salvo = localStorage.getItem("historico");
        if (salvo) {
            historico = JSON.parse(salvo);
        }
    } catch (erro) {
        historico = [];
    }
}

function adicionarAoHistorico(conta, resultado) {
    historico.unshift({ conta: conta, resultado: resultado });
    historico = historico.slice(0, 10);
    salvarHistorico();
    mostrarHistorico();
}

function mostrarHistorico() {
    listaHistorico.innerHTML = "";

    if (historico.length === 0) {
        const vazio = document.createElement("li");
        vazio.textContent = "Nenhum cálculo ainda.";
        vazio.className = "vazio";
        listaHistorico.appendChild(vazio);
        return;
    }

    historico.forEach(function (item) {
        const li = document.createElement("li");

        const conta = document.createElement("div");
        conta.className = "conta";
        conta.textContent = item.conta + " =";

        const valor = document.createElement("div");
        valor.className = "valor";
        valor.textContent = formatar(item.resultado);

        li.appendChild(conta);
        li.appendChild(valor);

        li.addEventListener("click", function () {
            numeroAtual = item.resultado;
            numeroAnterior = "";
            operador = "";
            acabouDeCalcular = true;
            atualizarVisor();
        });

        listaHistorico.appendChild(li);
    });
}

function limparHistorico() {
    historico = [];
    salvarHistorico();
    mostrarHistorico();
}

function aplicarTema(tema) {
    document.body.dataset.tema = tema;
    botaoTema.textContent = tema === "escuro" ? "☀️" : "🌙";

    try {
        localStorage.setItem("tema", tema);
    } catch (erro) {
        console.log("Não foi possível salvar o tema");
    }
}

function alternarTema() {
    const novoTema = document.body.dataset.tema === "escuro" ? "claro" : "escuro";
    aplicarTema(novoTema);
}

areaBotoes.addEventListener("click", function (evento) {
    const botao = evento.target.closest("button");

    if (!botao) {
        return;
    }

    if (botao.dataset.numero !== undefined) {
        adicionarNumero(botao.dataset.numero);
    } else if (botao.dataset.operador !== undefined) {
        escolherOperador(botao.dataset.operador);
    } else if (botao.dataset.acao === "igual") {
        calcular();
    } else if (botao.dataset.acao === "limpar") {
        limpar();
    } else if (botao.dataset.acao === "apagar") {
        apagar();
    } else if (botao.dataset.acao === "porcentagem") {
        porcentagem();
    } else if (botao.dataset.acao === "sinal") {
        inverterSinal();
    }
});

document.addEventListener("keydown", function (evento) {
    const tecla = evento.key;

    if (tecla >= "0" && tecla <= "9") {
        adicionarNumero(tecla);
    } else if (tecla === "." || tecla === ",") {
        adicionarNumero(".");
    } else if (tecla === "+" || tecla === "-" || tecla === "*" || tecla === "/") {
        escolherOperador(tecla);
    } else if (tecla === "Enter" || tecla === "=") {
        calcular();
    } else if (tecla === "Backspace") {
        apagar();
    } else if (tecla === "Escape") {
        limpar();
    } else if (tecla === "%") {
        porcentagem();
    } else {
        return;
    }

    evento.preventDefault();
});

botaoTema.addEventListener("click", alternarTema);
botaoLimparHistorico.addEventListener("click", limparHistorico);

let temaSalvo = "escuro";
try {
    temaSalvo = localStorage.getItem("tema") || "escuro";
} catch (erro) {
    temaSalvo = "escuro";
}

aplicarTema(temaSalvo);
carregarHistorico();
mostrarHistorico();
atualizarVisor();
