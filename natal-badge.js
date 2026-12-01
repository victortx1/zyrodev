// Entrega o badge de Natal para a conta logada (contas antigas e novas) ate 27/12/2026.
import { db } from "./firebase.js";
import { doc, updateDoc, arrayUnion } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { NATAL_BADGE_ID, natalBadgeAberto } from "./natal-tema.js";

function listaBadges(b) {
  if (Array.isArray(b)) return b;
  if (b && typeof b === "object") return Object.keys(b).filter((k) => b[k] === true);
  return [];
}

// Retorna os dados ja com o badge (ou como vieram, se nao der para entregar).
export async function garantirBadgeNatal(uid, dados = {}) {
  try {
    if (!uid || !natalBadgeAberto()) return dados;
    // badges salvo como objeto (formato antigo) nao aceita arrayUnion: so mexe se for lista/vazio
    if (dados.badges && !Array.isArray(dados.badges)) return dados;
    if (listaBadges(dados.badges).includes(NATAL_BADGE_ID)) return dados;
    await updateDoc(doc(db, "usuarios", uid), { badges: arrayUnion(NATAL_BADGE_ID) });
    return { ...dados, badges: [...listaBadges(dados.badges), NATAL_BADGE_ID] };
  } catch (e) {
    console.warn("Badge de Natal nao entregue agora:", e);
    return dados;
  }
}
