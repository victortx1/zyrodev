// Entrega o badge "natal_2026" para TODOS os usuarios existentes.
// Uso:  node scripts/dar-badge-natal-todos.js
// Precisa das mesmas variaveis de ambiente do api/_lib/firebaseAdmin.js (credencial de servico).
const admin = require('firebase-admin');
const { getFirebaseAdmin: getAdmin } = require('../api/_lib/firebaseAdmin.js');

if (!admin.apps.length) {
  getAdmin();
}
const db = admin.firestore();
const BADGE = 'natal_2026';

(async () => {
  let ultimo = null, total = 0, entregues = 0;
  for (;;) {
    let q = db.collection('usuarios').orderBy(admin.firestore.FieldPath.documentId()).limit(400);
    if (ultimo) q = q.startAfter(ultimo);
    const snap = await q.get();
    if (snap.empty) break;
    const batch = db.batch();
    snap.docs.forEach((d) => {
      total++;
      const b = d.get('badges');
      if (b && !Array.isArray(b)) { // formato antigo (objeto)
        if (b[BADGE] !== true) { batch.update(d.ref, { [`badges.${BADGE}`]: true }); entregues++; }
      } else if (!(b || []).includes(BADGE)) {
        batch.update(d.ref, { badges: admin.firestore.FieldValue.arrayUnion(BADGE) }); entregues++;
      }
    });
    await batch.commit();
    ultimo = snap.docs[snap.docs.length - 1];
  }
  console.log(`Pronto: ${entregues} badges entregues de ${total} usuarios.`);
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
