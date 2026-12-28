// Carrega PDF.js dinamicamente
function carregarPDFJS() {
  return new Promise((resolve, reject) => {
    if (window.pdfjsLib) return resolve();
    const s = document.createElement("script");
    s.src = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
    s.onload = () => {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc =
        "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
      resolve();
    };
    s.onerror = reject;
    document.head.appendChild(s);
  });
}

async function extrairTexto(file) {
  if (file.type === "text/plain") return await file.text();
  await carregarPDFJS();
  const buf = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
  let full = "";
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    full += content.items.map(it => it.str).join(" ") + "\n";
  }
  return full;
}

// Lista de palavras-chave comuns em editais
const PALAVRAS_CHAVE = [
  "LÍNGUA PORTUGUESA", "PORTUGUÊS", "RACIOCÍNIO LÓGICO", "MATEMÁTICA",
  "DIREITO CONSTITUCIONAL", "DIREITO ADMINISTRATIVO", "DIREITO PENAL",
  "DIREITO CIVIL", "DIREITO PROCESSUAL CIVIL", "DIREITO PROCESSUAL PENAL",
  "DIREITO DO TRABALHO", "DIREITO TRIBUTÁRIO", "DIREITO PREVIDENCIÁRIO",
  "INFORMÁTICA", "ATUALIDADES", "CONHECIMENTOS GERAIS", "LEGISLAÇÃO",
  "ÉTICA", "ADMINISTRAÇÃO PÚBLICA", "CONTABILIDADE", "ESTATÍSTICA",
  "ECONOMIA", "AUDITORIA", "INGLÊS", "ESPANHOL", "REDAÇÃO",
  "DIREITOS HUMANOS", "SEGURANÇA PÚBLICA", "TRÂNSITO", "ARQUIVOLOGIA"
];

function extrairDisciplinas(texto) {
  const upper = texto.toUpperCase();
  const encontradas = [];
  PALAVRAS_CHAVE.forEach(p => {
    if (upper.includes(p) && !encontradas.includes(p)) encontradas.push(p);
  });

  // fallback via regex de título: "DISCIPLINA: XXX"
  const regex = /(?:DISCIPLINA|MATÉRIA|MATERIA|MÓDULO|MODULO|CONTEÚDO|CONTEUDO)[:\-\s]+([A-ZÁÉÍÓÚÂÊÔÃÕÇ0-9 ,\/\-]{3,70})/gi;
  let m;
  while ((m = regex.exec(texto)) !== null) {
    const nome = m[1].trim().replace(/\s+/g, " ").slice(0, 60);
    if (nome && !encontradas.includes(nome.toUpperCase())) {
      encontradas.push(nome.toUpperCase());
    }
  }
  return encontradas;
}

function salvarPlano(disciplinas, cargo, dataProva) {
  const plano = { cargo, disciplinas, dataProva, criadoEm: new Date().toISOString() };
  localStorage.setItem("planoEstudo", JSON.stringify(plano));
}

function getPlano() {
  try { return JSON.parse(localStorage.getItem("planoEstudo") || "null"); }
  catch { return null; }
}
