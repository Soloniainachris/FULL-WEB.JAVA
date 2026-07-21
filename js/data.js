/* ============================================================
   HUBER — data.js
   Gestion du stockage local (localStorage) + jeux de données
   de départ pour les 4 sections : restaurants, plats,
   commandes, livreurs. Tous les montants sont en Ariary (Ar).
   ============================================================ */

const HuberData = (() => {

  const PREFIX = "huber";

  const SEED = {
    restaurants: [
      { id: "r1", nom: "Koba Resto",         categorie: "Malgache",  adresse: "Analakely, Antananarivo", note: 4.7, statut: "Ouvert" },
      { id: "r2", nom: "Zebu Grill",         categorie: "Grillades", adresse: "Ankorondrano, Antananarivo", note: 4.5, statut: "Ouvert" },
      { id: "r3", nom: "Chez Fanja",         categorie: "Fast-food", adresse: "67 Ha, Antananarivo",     note: 4.2, statut: "Fermé" },
      { id: "r4", nom: "Sakafo Gasy",        categorie: "Malgache",  adresse: "Antsirabe centre",         note: 4.8, statut: "Ouvert" },
      { id: "r5", nom: "Ocean Fresh",        categorie: "Fruits de mer", adresse: "Toliara plage",        note: 4.6, statut: "Ouvert" },
    
    ],
    plats: [
      { id: "p1", nom: "Romazava",         restaurant: "Koba Resto",  categorie: "Plat principal", prix: 8000,  statut: "Disponible" },
      { id: "p2", nom: "Ravitoto sy henakisoa", restaurant: "Sakafo Gasy", categorie: "Plat principal", prix: 7500, statut: "Disponible" },
      { id: "p3", nom: "Brochettes de zébu", restaurant: "Zebu Grill", categorie: "Grillade", prix: 9500,  statut: "Disponible" },
      { id: "p4", nom: "Poulet frit & frites", restaurant: "Chez Fanja", categorie: "Fast-food", prix: 6000, statut: "Rupture" },
      { id: "p5", nom: "Crevettes grillées", restaurant: "Ocean Fresh", categorie: "Fruits de mer", prix: 14000, statut: "Disponible" },
    ],
    commandes: [
      { id: "c1", client: "Nirina Randria",  restaurant: "Koba Resto",  livreur: "Tojo Ravelojaona",   adresse: "Ivandry",       montant: 12000, statut: "En livraison" },
      { id: "c2", client: "Lova Rasoamanana",restaurant: "Zebu Grill",  livreur: "Hary Rakotomalala",  adresse: "Tanjombato",    montant: 18500, statut: "Livrée" },
      { id: "c3", client: "Nomena Rakoto",   restaurant: "Sakafo Gasy", livreur: "Rija Andrianasolo",  adresse: "Ambohipo",      montant: 7500,  statut: "En préparation" },
      { id: "c4", client: "Onja Randrianja", restaurant: "Ocean Fresh", livreur: "Fanja Rabemananjara",adresse: "Toliara centre",montant: 16000, statut: "Annulée" },
      { id: "c5", client: "Tiana Ramamonjy", restaurant: "Chez Fanja",  livreur: "Tojo Ravelojaona",   adresse: "Behoririka",    montant: 6000,  statut: "Livrée" },
      { id: "c2", client: "Lova Rasoamanana",restaurant: "Zebu Grill",  livreur: "Hary Rakotomalala",  adresse: "Tanjombato",    montant: 18500, statut: "Livrée" },
      { id: "c6", client: "Isaia Rakotomalala", restorant: "Anja resto", livreur: "Anissa Pazzy", Adresse: "Antanety", montant: 52000, statut: "En préparation" },
    ],
    livreurs: [
      { id: "l1", nom: "Rija Andrianasolo",   telephone: "034 12 345 67", vehicule: "Moto",  note: 4.8, statut: "Disponible" },
      { id: "l2", nom: "Hary Rakotomalala",   telephone: "033 22 456 78", vehicule: "Moto",  note: 4.6, statut: "En livraison" },
      { id: "l3", nom: "Tojo Ravelojaona",    telephone: "032 44 567 89", vehicule: "Vélo",  note: 4.9, statut: "Disponible" },
      { id: "l4", nom: "Miora Rasoanaivo",    telephone: "034 55 678 90", vehicule: "Moto",  note: 4.5, statut: "Hors service" },
      { id: "l5", nom: "Fanja Rabemananjara", telephone: "033 66 789 01", vehicule: "Pied",  note: 4.7, statut: "Disponible" },
      
    ],
  };

  function key(section)      { return `${PREFIX}:${section}`; }
  function trashKey(section) { return `${PREFIX}:${section}:trash`; }

  function init() {
    Object.keys(SEED).forEach(section => {
      if (localStorage.getItem(key(section)) === null) {
        localStorage.setItem(key(section), JSON.stringify(SEED[section]));
      }
      if (localStorage.getItem(trashKey(section)) === null) {
        localStorage.setItem(trashKey(section), JSON.stringify([]));
      }
    });
  }

  function getAll(section) {
    try {
      return JSON.parse(localStorage.getItem(key(section))) || [];
    } catch (e) {
      return [];
    }
  }

  function saveAll(section, items) {
    localStorage.setItem(key(section), JSON.stringify(items));
  }

  function getTrash(section) {
    try {
      return JSON.parse(localStorage.getItem(trashKey(section))) || [];
    } catch (e) {
      return [];
    }
  }

  function saveTrash(section, items) {
    localStorage.setItem(trashKey(section), JSON.stringify(items));
  }

  function add(section, item) {
    const items = getAll(section);
    item.id = `${section[0]}${Date.now()}`;
    items.unshift(item);
    saveAll(section, items);
    return item;
  }

  function removeMany(section, ids) {
    const items = getAll(section);
    const removed = items.filter(i => ids.includes(i.id));
    const kept = items.filter(i => !ids.includes(i.id));
    saveAll(section, kept);

    const trash = getTrash(section);
    saveTrash(section, [...removed, ...trash]);
    return removed;
  }

  function restoreLast(section) {
    const trash = getTrash(section);
    if (trash.length === 0) return null;
    const [restored, ...rest] = trash;
    saveTrash(section, rest);

    const items = getAll(section);
    items.unshift(restored);
    saveAll(section, items);
    return restored;
  }

  function resetSeed(section) {
    saveAll(section, JSON.parse(JSON.stringify(SEED[section])));
    saveTrash(section, []);
  }

  return { init, getAll, saveAll, getTrash, add, removeMany, restoreLast, resetSeed };
})();
