// Badge de Natal: id do badge = "natal_2026"
// O TEMA de Natal so aparece para quem tem o badge e ate 27/12/2026 00:00 (entra o Ano Novo). Depois disso fica so o badge.
export const NATAL_BADGE_ID = "natal_2026";
export const NATAL_TEMA_FIM = new Date("2026-12-27T00:00:00-03:00");
export const NATAL_BADGE_IMG = "./fotos/zyronatalbg.png";

// Prazo para ganhar o badge: ate o fim do dia 27/12/2026 (horario de Brasilia)
export const NATAL_BADGE_PRAZO = new Date("2026-12-28T00:00:00-03:00");

export function natalBadgeAberto(agora = new Date()) {
  return agora < NATAL_BADGE_PRAZO;
}

export function temaNatalAtivo(agora = new Date()) {
  return agora <= NATAL_TEMA_FIM;
}

export function aplicarTemaNatal(badges = [], alvo = document.body) {
  const lista = Array.isArray(badges) ? badges : [];
  const ativo = lista.includes(NATAL_BADGE_ID) && temaNatalAtivo();
  alvo.classList.toggle("tema-natal", ativo);
  document.getElementById("natal-neve")?.remove();
  if (!ativo) return false;

  if (!document.getElementById("natal-css")) {
    const l = document.createElement("link");
    l.id = "natal-css"; l.rel = "stylesheet"; l.href = "./natal.css";
    document.head.appendChild(l);
  }
  const neve = document.createElement("div");
  neve.id = "natal-neve"; neve.setAttribute("aria-hidden", "true");
  const reduz = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const qtd = reduz ? 0 : 38;
  for (let i = 0; i < qtd; i++) {
    const f = document.createElement("span");
    f.textContent = i % 3 === 0 ? "\u2744" : "\u2022";
    f.style.left = Math.random() * 100 + "vw";
    f.style.fontSize = 8 + Math.random() * 14 + "px";
    f.style.animationDuration = 7 + Math.random() * 9 + "s";
    f.style.animationDelay = -Math.random() * 12 + "s";
    f.style.opacity = 0.35 + Math.random() * 0.6;
    neve.appendChild(f);
  }
  document.body.appendChild(neve);
  return true;
}
