import { auth } from "./firebase.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { buscarDadosUsuario, verificarEAtualizarVip } from "./temporada-service.js";
import { aplicarTemaNatal, NATAL_BADGE_ID, NATAL_BADGE_IMG } from "./natal-tema.js";
import { garantirBadgeNatal } from "./natal-badge.js";
import { usuarioEstaBanido, sanitizeMediaUrl } from "./security-utils.js";

const perfilMediaWrap = document.getElementById("perfilMediaWrap");
const nomePerfil = document.getElementById("nomePerfil");
const bioPerfil = document.getElementById("bioPerfil");
const badgesPerfil = document.getElementById("badgesPerfil");
const empresaPerfil = document.getElementById("empresaPerfil");
const sitePerfil = document.getElementById("sitePerfil");
const bannerPerfil = document.getElementById("bannerPerfil");
const btnSair = document.getElementById("btnSair");
const btnPerfilPublico = document.getElementById("btnPerfilPublico");

function normalizarBadges(badges) {
  if (Array.isArray(badges)) return badges;
  if (badges && typeof badges === "object") return Object.keys(badges).filter((key) => badges[key] === true);
  return [];
}

function criarBadge(src, className, title, alt) {
  const badge = document.createElement("img");
  badge.src = src; badge.className = className; badge.title = title; badge.alt = alt;
  return badge;
}

function renderizarBadges(badges = []) {
  if (!badgesPerfil) return;
  badgesPerfil.innerHTML = "";

  const lista = [
    [NATAL_BADGE_ID, NATAL_BADGE_IMG, "Natal 2026", "Badge Natal"],
    ["fundador", "fotos/fundador.png", "Fundador Zyro", "Badge Fundador"],
    ["copa_do_mundo", "fotos/copa_do_mundo.png", "Copa do Mundo", "Badge Copa do Mundo"],
    ["primeira_temporada", "fotos/temporada1.png", "Conta da Primeira Temporada", "Badge Primeira Temporada"],
    ["socio", "fotos/sociozyro.png", "Sócio Zyro", "Badge Sócio"],
    ["patrocinador", "fotos/sponsor.png", "Patrocinador", "Badge Patrocinador"],
    ["criador", "fotos/criadorzyro.png", "Criador", "Badge Criador"],
  ];

  const badgesValidos = lista.filter(([id]) => badges.includes(id));
  const limite = 5;
  let expandido = false;

  const desenhar = () => {
    badgesPerfil.innerHTML = "";
    const visiveis = expandido ? badgesValidos : badgesValidos.slice(0, limite);

    visiveis.forEach(([id, src, title, alt]) => {
      badgesPerfil.appendChild(criarBadge(src, "badge-icon", title, alt));
    });

    const restantes = badgesValidos.length - limite;

    if (!expandido && restantes > 0) {
      const mais = document.createElement("button");
      mais.type = "button";
      mais.className = "badges-mais";
      mais.textContent = `+${restantes}`;
      mais.title = "Mostrar todos os badges";
      mais.setAttribute("aria-label", `Mostrar todos os ${badgesValidos.length} badges`);
      mais.addEventListener("click", () => {
        expandido = true;
        desenhar();
      });
      badgesPerfil.appendChild(mais);
    }

    if (expandido && badgesValidos.length > limite) {
      const menos = document.createElement("button");
      menos.type = "button";
      menos.className = "badges-mais";
      menos.textContent = "−";
      menos.title = "Mostrar menos badges";
      menos.setAttribute("aria-label", "Mostrar menos badges");
      menos.addEventListener("click", () => {
        expandido = false;
        desenhar();
      });
      badgesPerfil.appendChild(menos);
    }
  };

  desenhar();
}

function usuarioPodeUsarVideo(dados = {}) {
  const badges = normalizarBadges(dados.badges);
  return badges.includes("fundador") || badges.includes("socio");
}

function renderizarMidiaPerfil(dados = {}, userAuth) {
  if (!perfilMediaWrap) return;
  const fotoFinal = sanitizeMediaUrl(dados?.foto) || sanitizeMediaUrl(userAuth?.photoURL) || "https://via.placeholder.com/150";
  const videoFinal = sanitizeMediaUrl(dados?.videoPerfil) || "";
  perfilMediaWrap.classList.remove("video-ativa");
  perfilMediaWrap.innerHTML = "";

  if (usuarioPodeUsarVideo(dados) && videoFinal) {
    perfilMediaWrap.classList.add("video-ativa");
    const video = document.createElement("video");
    video.className = "video-perfil"; video.src = videoFinal; video.autoplay = true; video.loop = true; video.muted = true; video.playsInline = true;
    perfilMediaWrap.appendChild(video);
    return;
  }

  const moldura = dados?.decoracaoAtiva === false
    ? ""
    : (sanitizeMediaUrl(dados?.molduraPerfil) || "");

  const img = document.createElement("img");
  img.className = "foto";
  img.src = fotoFinal;
  img.alt = "Foto do perfil";
  perfilMediaWrap.appendChild(img);

  if (moldura) {
    const frame = document.createElement("div");
    frame.className = "avatar-frame-overlay";
    frame.style.backgroundImage = `url("${moldura}")`;

    const moldurasAnimadas = [
      "moldura-fogo.svg",
      "moldura-neon.svg",
      "moldura-nova-era.svg",
      "moldura-galaxia.svg"
    ];
    if (moldurasAnimadas.some(nome => moldura.includes(nome))) {
      frame.classList.add("moldura-animada");
    }

    perfilMediaWrap.appendChild(frame);
  }
}

function renderizarPerfil(dados = {}, userAuth) {
  const nomeFinal = dados?.nome?.trim() ? dados.nome : userAuth?.displayName || "Usuário";
  const bioFinal = dados?.bio?.trim() ? dados.bio : "Sem bio ainda.";
  const banner = sanitizeMediaUrl(dados?.banner) || "";
  const empresa = dados?.empresa?.trim() || "";
  const site = dados?.site?.trim() || "";

  if (bannerPerfil) {
    bannerPerfil.style.setProperty("--banner-bg", banner ? `url("${banner}")` : "none");
    bannerPerfil.classList.toggle("com-banner", !!banner);
    bannerPerfil.classList.toggle("sem-banner", !banner);
  }

  const bodyPerfil = document.getElementById("bodyPerfil");
  if (bodyPerfil) {
    bodyPerfil.style.setProperty("--profile-banner-bg", banner ? `url("${banner}")` : "none");
  }
  if (nomePerfil) nomePerfil.textContent = nomeFinal;
  if (bioPerfil) bioPerfil.textContent = bioFinal;
  if (empresaPerfil) {
    empresaPerfil.textContent = empresa ? `💼 ${empresa}` : "";
    empresaPerfil.hidden = !empresa;
  }
  if (sitePerfil) {
    sitePerfil.hidden = !site;
    sitePerfil.href = site || "#";
    sitePerfil.textContent = site ? "🌐 Visitar site" : "";
  }

  const corPerfil = dados?.admin === true ? "#f5c542" : dados?.patrocinador === true ? "#2563eb" : dados?.criador === true ? "#a855f7" : (dados?.perfilCor || "#ffffff");
  const body = document.getElementById("bodyPerfil");
  if (body) {
    body.classList.remove("perfil-role-admin","perfil-role-sponsor","perfil-role-creator");
    if (dados?.admin === true) body.classList.add("perfil-role-admin");
    else if (dados?.patrocinador === true) body.classList.add("perfil-role-sponsor");
    else if (dados?.criador === true) body.classList.add("perfil-role-creator");
    body.style.setProperty("--profile-accent", corPerfil);
    body.classList.remove("perfil-vip");
  }
  if (nomePerfil) {
    nomePerfil.style.color = "";
    nomePerfil.style.textShadow = corPerfil !== "#ffffff" ? `0 0 14px ${corPerfil}88` : "";
    nomePerfil.style.fontWeight = corPerfil !== "#ffffff" ? "900" : "";
  }

  renderizarMidiaPerfil(dados, userAuth);
  renderizarBadges(normalizarBadges(dados.badges));
  aplicarTemaNatal(normalizarBadges(dados.badges));
}

onAuthStateChanged(auth, async (user) => {
  if (!user) { window.location.href = "./login.html"; return; }
  try {
    if (btnPerfilPublico) {
      btnPerfilPublico.href = `./perfil-publico.html?uid=${encodeURIComponent(user.uid)}`;
    }

    await verificarEAtualizarVip(user.uid);
    let dados = await buscarDadosUsuario(user.uid);
    if (usuarioEstaBanido(dados)) { await signOut(auth); window.location.href = "./login.html"; return; }
    dados = await garantirBadgeNatal(user.uid, dados || {});
    renderizarPerfil(dados || {}, user);
  } catch (error) {
    console.error("Erro ao carregar perfil:", error);
    renderizarPerfil({}, user);
  }
});

btnSair?.addEventListener("click", async () => {
  try { await signOut(auth); window.location.href = "./login.html"; }
  catch (error) { console.error(error); alert("Não foi possível sair da conta."); }
});
