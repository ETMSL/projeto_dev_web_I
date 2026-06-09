// Evento ao enviar o formulário

const form = document.querySelector(".contato-form");
form.addEventListener("submit", (event) => {
  let isValid = true;

  document.querySelectorAll(".error").forEach((el) => {
    el.classList.remove("error");
  });

  const requiredInputs = form.querySelectorAll(
    "input[id='input-nome'], input[id='input-email']",
  );
  requiredInputs.forEach((input) => {
    if (!input.value.trim()) {
      mostrarErro(input, "Campo obrigatório");
      isValid = false;
    }
  });

  const idadeInput = form.querySelector('input[type="number"]');
  const idadeValue = parseInt(idadeInput.value);

  if (idadeValue <= 0 || idadeValue > 120) {
    // Verifica limites
    mostrarErro(idadeInput, "Idade inválida (1-120)");
    isValid = false;
  }

  const genero = form.querySelector('input[name="genero"]:checked');
  if (!genero) {
    mostrarErro(form.querySelector(".form-item-radio"), "Selecione uma opção");
    isValid = false;
  }

  if (!isValid) {
    event.preventDefault();
  } else {
    var nome = document.getElementById("input-nome").value;
    var email = document.getElementById("input-email").value;
    const urlBase = "https://wa.me/5531995326439";

    var url = `${urlBase}?text=Olá! Meu nome é ${nome}, entrando em contato sobre o trabalho apresentado. E-mail: ${email}`;
    window.open(url, "_blank");
  }
});

function mostrarErro(element, message) {
  const container = element.closest(
    ".form-item, .select-item, .form-item-radio",
  );
  if (container) {
    container.style.setProperty("--error-message", `"${message}"`);
    container.classList.add("error");
  }
}

function resetarEstilosInput(inputElement) {
  const container = inputElement.closest(
    ".form-item, .select-item, .form-item-radio",
  );

  if (container) {
    container.classList.remove("error");
    container.style.removeProperty("--error-message");
  }
}

// DADOS DE CIDADE E ESTADO

// FUNÇÕES DE BUSCA NA API DO IBGE

async function fetchEstados() {
  try {
    const resposta = await fetch(
      `https://servicodados.ibge.gov.br/api/v1/localidades/estados?orderBy=nome`,
    );
    if (!resposta.ok) throw new Error(`Erro: ${resposta.status}`);
    return await resposta.json();
  } catch (erro) {
    console.error("Erro ao buscar estados:", erro.message);
    return [];
  }
}

async function fetchMunicipiosPorEstado(estadoId) {
  try {
    const resposta = await fetch(
      `https://servicodados.ibge.gov.br/api/v1/localidades/estados/${estadoId}/municipios?orderBy=nome`,
    );
    if (!resposta.ok) throw new Error(`Erro: ${resposta.status}`);
    return await resposta.json();
  } catch (erro) {
    console.error("Erro ao buscar municípios:", erro.message);
    return [];
  }
}

// FUNÇÕES DE INTERAÇÃO (DOM)

async function atualizarSeletorMunicipios(estadoId) {
  const municipioSelect = document.getElementById("municipio-select");
  if (!municipioSelect) return;

  if (!estadoId) {
    municipioSelect.innerHTML = `<option value="">Selecione um estado primeiro</option>`;
    return;
  }

  let htmlConteudo = `<option value="">Selecione uma cidade</option>`;
  const listaMunicipios = await fetchMunicipiosPorEstado(estadoId);

  for (const municipio of listaMunicipios) {
    htmlConteudo += `<option value="${municipio.id}">${municipio.nome}</option>`;
  }

  municipioSelect.innerHTML = htmlConteudo;
}

async function inicializarSeletorEstados() {
  const estadoSelect = document.getElementById("estado-select");
  if (!estadoSelect) return;

  let htmlConteudo = `<option value="">Selecione um estado</option>`;
  const listaEstados = await fetchEstados();

  for (const estado of listaEstados) {
    htmlConteudo += `<option value="${estado.id}">${estado.nome}</option>`;
  }

  estadoSelect.innerHTML = htmlConteudo;

  // O evento apenas chama a função responsável por atualizar as cidades
  estadoSelect.addEventListener("change", function () {
    atualizarSeletorMunicipios(this.value);
  });
}

// Inicializa o fluxo do formulário
inicializarSeletorEstados();
