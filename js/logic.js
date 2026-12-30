(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.AvanzaLogic = factory();
})(typeof self !== "undefined" ? self : this, function () {
  var HOUSE = "Autoconsumo";
  var LEGACY_HOUSE = "Nosotros (casa)";
  function isHouseName(name) {
    return name === HOUSE || name === LEGACY_HOUSE || name === "Hogar";
  }
  function normalizeClient(name) {
    return isHouseName(name) ? HOUSE : name;
  }

  function num(v) {
    var n = Number(v);
    return Number.isFinite(n) ? n : 0;
  }

  function sum(list, fn) {
    var t = 0;
    for (var i = 0; i < list.length; i++) t += fn(list[i]);
    return t;
  }

  function todayISO(date) {
    var d = date || new Date();
    var z = function (n) { return String(n).padStart(2, "0"); };
    return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate());
  }

  function parseISO(s) {
    var p = String(s || "").split("-");
    if (p.length < 3) return null;
    return Date.UTC(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
  }

  function daysBetween(a, b) {
    var da = parseISO(a);
    var db = parseISO(b);
    if (da == null || db == null) return null;
    return Math.round((db - da) / 86400000);
  }

  function addDays(iso, n) {
    var t = parseISO(iso);
    if (t == null) return null;
    return new Date(t + n * 86400000).toISOString().slice(0, 10);
  }

  function money(n) {
    var v = Math.round(num(n));
    var sign = v < 0 ? "−" : "";
    var body = String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return sign + "$" + body;
  }

  function costOfPurchase(p) {
    if (p && p.cost != null && p.cost !== "" && Number.isFinite(num(p.cost))) return num(p.cost);
    return num(p.lineNoTax) * (1 + num(p.iva));
  }

  function isShipping(p) {
    return p.type === "Envío";
  }

  function isIncoming(p) {
    return p.arrival === "Por llegar";
  }

  function countsAsStock(p) {
    return !isShipping(p) && !isIncoming(p);
  }

  function efectivoName(db) {
    var n = String((db && db.settings && db.settings.walletNameEfectivo) || "Efectivo").trim();
    return n || "Efectivo";
  }

  function bancoName(db) {
    var n = String((db && db.settings && db.settings.walletNameBanco) || "Cuenta bancaria").trim();
    return n || "Cuenta bancaria";
  }

  function cashChannel(name, db) {
    var n = String(name || "").trim();
    if (!n) return "";
    if (n === "Dinero de la casa" || n === "Ajuste") return "";
    var banco = bancoName(db);
    var efectivo = efectivoName(db);
    var namedWallet = ((db && db.cashWallets) || []).some(function (w) {
      return String(w && w.name || "").trim() === n;
    });
    if (n === "Cuenta bancaria" || n === banco) return banco;
    if (n === "Nequi" || n === "Banco") return namedWallet && n !== banco ? n : banco;
    if (n === "Efectivo" || n === efectivo) return efectivo;
    return n;
  }

  function cashLabel(name, db) {
    var ch = cashChannel(name, db);
    if (ch) return ch;
    return String(name || "");
  }

  function walletNames(db) {
    var names = [efectivoName(db), bancoName(db)];
    ((db && db.cashWallets) || []).forEach(function (w) {
      var n = String(w.name || "").trim();
      if (n && names.indexOf(n) < 0) names.push(n);
    });
    return names;
  }

  function isCoreWalletName(db, name) {
    var n = String(name || "").trim();
    return n === efectivoName(db) || n === bancoName(db) || n === "Efectivo" || n === "Cuenta bancaria";
  }

  function paymentMovesCash(p) {
    if (p.legacy) return false;
    return !!cashChannel(p.method);
  }

  function purchaseMovesCash(p) {
    if (p.legacy) return false;
    return !!cashChannel(p.paidWith);
  }

  function priority(balance, first, today) {
    if (balance <= 0.5) return "Al día";
    if (!first) return "Cobrar ya";
    var days = daysBetween(first, today);
    if (days == null) return "Cobrar ya";
    if (days < 3) return "Reciente";
    if (days <= 9) return "Recordar";
    return "Cobrar ya";
  }

  function repurchaseStatus(writeDate, endDate, today) {
    if (!writeDate) return "";
    // Si el recordatorio es futuro (reagendado), no lo marques vencido por la fecha vieja del producto.
    if (today < writeDate) {
      var d = daysBetween(today, writeDate);
      if (d != null && d <= 7) return "Esta semana";
      return "Programado";
    }
    if (endDate && today > endDate) return "Vencido: escribir";
    return "Escribir ya";
  }

  function productMap(db) {
    var map = {};
    db.products.forEach(function (p) { map[p.name] = p; });
    return map;
  }

  function receivedCost(db, name) {
    var qty = 0;
    var cost = 0;
    db.purchases.forEach(function (p) {
      if (p.product !== name || !countsAsStock(p)) return;
      qty += num(p.qty);
      cost += costOfPurchase(p);
    });
    return { qty: qty, cost: cost, unit: qty > 0 ? cost / qty : 0 };
  }

  function inventory(db) {
    var products = db.products.map(function (prod) {
      var recv = receivedCost(db, prod.name);
      var soldQty = 0;
      var soldCost = 0;
      db.sales.forEach(function (s) {
        if (s.product !== prod.name) return;
        soldQty += num(s.qty);
        soldCost += num(s.costUnit) * num(s.qty);
      });
      var usedQty = 0;
      var usedCost = 0;
      db.consumption.forEach(function (c) {
        if (c.product !== prod.name) return;
        usedQty += num(c.qty);
        usedCost += num(c.costUnit) * num(c.qty);
      });
      var arriving = 0;
      var arrivingCost = 0;
      db.purchases.forEach(function (p) {
        if (p.product !== prod.name || isShipping(p) || !isIncoming(p)) return;
        arriving += num(p.qty);
        arrivingCost += costOfPurchase(p);
      });
      var stockAdj = num(prod.stockAdj);
      var stock = recv.qty + arriving - soldQty - usedQty + stockAdj;
      var stockValue = recv.cost + arrivingCost - soldCost - usedCost;
      var bought = recv.qty + arriving > 0 || soldQty > 0 || usedQty > 0 || stockAdj !== 0;
      var status = "Sin compras";
      if (bought) {
        if (stock <= 0) status = "Agotado";
        else if (stock < 2) status = "Por acabarse";
        else status = "";
      }
      return {
        id: prod.id,
        name: prod.name,
        category: prod.category || "Sin categoría",
        publicPrice: prod.publicPrice,
        salePrice: prod.salePrice,
        minStock: num(prod.minStock),
        durationDays: prod.durationDays,
        receivedQty: recv.qty,
        soldQty: soldQty,
        usedQty: usedQty,
        stock: stock,
        stockValue: stockValue,
        avgCost: recv.unit,
        arriving: arriving,
        arrivingCost: arrivingCost,
        status: status,
      };
    });
    return products;
  }

  function clientsView(db, today) {
    var map = {};
    function row(name) {
      if (!map[name]) map[name] = { name: name, shortName: name, sold: 0, paid: 0, first: null, promise: "", phone: "", address: "", email: "" };
      return map[name];
    }
    (db.clients || []).forEach(function (c) {
      var nm = normalizeClient(c.name);
      var r = row(nm);
      r.shortName = c.shortName || nm;
      r.promise = c.promise || "";
      r.phone = c.phone || "";
      r.address = c.address || "";
      r.email = c.email || "";
      r.id = c.id;
    });
    db.sales.forEach(function (s) {
      if (!s.client) return;
      var r = row(normalizeClient(s.client));
      r.sold += num(s.total);
      if (s.date && (!r.first || s.date < r.first)) r.first = s.date;
    });
    db.consumption.forEach(function (c) {
      var r = row(HOUSE);
      r.sold += num(c.dealerUnit) * num(c.qty);
      if (c.date && (!r.first || c.date < r.first)) r.first = c.date;
    });
    db.payments.forEach(function (p) {
      if (!p.client) return;
      var r = row(normalizeClient(p.client));
      r.paid += num(p.amount);
    });
    return Object.keys(map).map(function (n) {
      var r = map[n];
      r.balance = r.sold - r.paid;
      r.days = r.first ? daysBetween(r.first, today) : null;
      r.priority = priority(r.balance, r.first, today);
      return r;
    }).sort(function (a, b) { return b.balance - a.balance; });
  }

  function repurchaseAgenda(db, today) {
    var prods = productMap(db);
    var clients = {};
    (db.clients || []).forEach(function (c) { clients[c.name] = c.shortName || c.name; });
    var lead = num(db.settings.reorderLeadDays) || 5;
    var reminders = (db.settings && db.settings.repurchaseReminders) || {};
    var latest = {};
    db.sales.forEach(function (s) {
      if (!s.date || !s.product || isHouseName(s.client)) return;
      var prod = prods[s.product];
      var perUnit = prod && prod.durationDays ? num(prod.durationDays) : 0;
      if (!perUnit) return;
      var units = num(s.qty) > 0 ? num(s.qty) : 1;
      var dur = Math.round(perUnit * units);
      var end = addDays(s.date, dur);
      var write = addDays(s.date, Math.max(dur - lead, 0));
      var saleKey = String(s.id || (s.client + "|" + s.product + "|" + s.date));
      var altKey = s.client + "|" + s.product + "|" + s.date;
      var reminderOn = reminders[saleKey] || reminders[altKey] || "";
      if (reminderOn) {
        write = reminderOn;
        // Al reagendar, la fecha de aviso manda: no quede “vencido” por el fin original.
        if (String(end) < String(write)) end = write;
      }
      var key = s.client + "\n" + s.product;
      var prev = latest[key];
      if (prev && String(prev.bought) > String(s.date)) return;
      latest[key] = {
        saleId: s.id,
        client: s.client,
        shortName: clients[s.client] || s.client,
        product: s.product,
        bought: s.date,
        ends: end,
        writeOn: write,
        status: repurchaseStatus(write, end, today),
        qty: units,
        days: dur,
        rescheduled: !!reminderOn,
      };
    });
    var rows = Object.keys(latest).map(function (k) { return latest[k]; });
    var rank = { "Vencido: escribir": 0, "Escribir ya": 1, "Esta semana": 2, "Programado": 3 };
    rows.sort(function (a, b) {
      if (rank[a.status] !== rank[b.status]) return rank[a.status] - rank[b.status];
      return a.writeOn < b.writeOn ? -1 : 1;
    });
    return rows;
  }

  function personalBalances(db) {
    var p = db.personal || { openingCash: 0, openingNequi: 0, openingBank: 0, movements: [] };
    var cash = num(p.openingCash);
    var bank = num(p.openingNequi) + num(p.openingBank);
    var cashName = efectivoName(db);
    var bankName = bancoName(db);
    (p.movements || []).forEach(function (m) {
      var sign = m.kind === "ingreso" ? 1 : -1;
      var amt = sign * num(m.amount);
      var ch = cashChannel(m.method, db);
      if (ch === cashName || ch === "Efectivo") cash += amt;
      else if (ch === bankName || ch === "Cuenta bancaria") bank += amt;
    });
    return { cash: cash, bank: bank, nequi: bank, total: cash + bank };
  }

  function snapshot(db, today) {
    today = today || todayISO();
    var sales = db.sales || [];
    var purchases = db.purchases || [];
    var consumption = db.consumption || [];
    var payments = db.payments || [];
    var settings = db.settings || {};

    var sold = sum(sales, function (s) { return num(s.total); });
    var cogs = sum(sales, function (s) { return num(s.costUnit) * num(s.qty); });
    var gross = sold - cogs;
    var shipping = sum(purchases.filter(isShipping), costOfPurchase);
    var investment = sum(purchases, costOfPurchase);
    var consumoCost = sum(consumption, function (c) { return num(c.costUnit) * num(c.qty); });
    var consumoPay = sum(consumption, function (c) { return num(c.dealerUnit) * num(c.qty); });
    var ajustes = sum(payments.filter(function (p) { return p.method === "Ajuste"; }), function (p) { return num(p.amount); });
    var net = gross - shipping + consumoPay - consumoCost - ajustes;
    var collected = sum(payments, function (p) { return num(p.amount); });
    var receivable = sold + consumoPay - collected;
    var housePaid = sum(payments.filter(function (p) { return isHouseName(p.client); }), function (p) { return num(p.amount); });
    var houseDue = consumoPay - housePaid;

    var wallets = {};
    var cashName = efectivoName(db);
    var bankName = bancoName(db);
    walletNames(db).forEach(function (n) { wallets[n] = 0; });
    wallets[cashName] = num(settings.openingCash);
    wallets[bankName] = num(settings.openingNequi);
    (db.cashWallets || []).forEach(function (w) {
      var n = String(w.name || "").trim();
      if (!n) return;
      if (n === cashName || n === bankName) return;
      wallets[n] = (wallets[n] || 0) + num(w.opening);
    });
    payments.forEach(function (p) {
      if (!paymentMovesCash(p)) return;
      var ch = cashChannel(p.method, db);
      if (!ch) return;
      wallets[ch] = (wallets[ch] || 0) + num(p.amount);
    });
    purchases.forEach(function (p) {
      if (!purchaseMovesCash(p)) return;
      var ch = cashChannel(p.paidWith, db);
      if (!ch) return;
      wallets[ch] = (wallets[ch] || 0) - costOfPurchase(p);
    });
    (db.cashMoves || []).forEach(function (m) {
      var amt = num(m.amount);
      if (!(amt > 0)) return;
      var from = cashChannel(m.from, db);
      var to = cashChannel(m.to, db);
      if (m.kind === "traslado") {
        if (from) wallets[from] = (wallets[from] || 0) - amt;
        if (to) wallets[to] = (wallets[to] || 0) + amt;
      } else if (m.kind === "sacar") {
        if (from) wallets[from] = (wallets[from] || 0) - amt;
      } else if (m.kind === "ingresar") {
        if (to) wallets[to] = (wallets[to] || 0) + amt;
      }
    });
    var efectivo = wallets[cashName] || 0;
    var nequi = wallets[bankName] || 0;
    var cashTotal = 0;
    Object.keys(wallets).forEach(function (k) { cashTotal += num(wallets[k]); });

    var items = inventory(db);
    var stockValue = sum(items, function (i) { return i.stockValue; });
    var arrivingCost = sum(items, function (i) { return i.arrivingCost; });
    var where = [
      { key: "bodega", label: "En bodega", value: stockValue },
      { key: "vendido", label: "Costo de lo vendido", value: cogs },
      { key: "hogar", label: "Consumo de hogar", value: consumoCost },
      { key: "envio", label: "Envíos", value: shipping },
    ];
    var whereTotal = sum(where, function (w) { return w.value; });

    var people = clientsView(db, today);
    var owing = people.filter(function (c) { return c.balance > 0.5; });
    var collectNow = owing.filter(function (c) { return c.priority === "Cobrar ya"; });
    var agenda = repurchaseAgenda(db, today).map(function (a) {
      a.kind = "recompra";
      return a;
    });
    var followUps = followUpAgenda(db, today);
    var writeNow = agenda.filter(function (a) {
      return a.status === "Escribir ya" || a.status === "Vencido: escribir";
    });
    var followNow = followUps.filter(function (a) {
      return a.status === "Preguntar ya";
    });
    var outOfStock = items.filter(function (i) { return i.status === "Agotado"; });
    var restock = items.filter(function (i) { return i.status === "Por acabarse"; });

    var debts = (db.debts || []).filter(function (d) { return !d.paid && num(d.amount) > 0; });
    var debtTotal = sum(debts, function (d) { return num(d.amount); });
    var coverageBase = cashTotal + receivable;
    var coverage = debtTotal > 0 ? coverageBase / debtTotal : 0;

    return {
      today: today,
      sold: sold,
      collected: collected,
      receivable: receivable,
      cogs: cogs,
      gross: gross,
      margin: sold ? gross / sold : 0,
      shipping: shipping,
      net: net,
      investment: investment,
      consumoCost: consumoCost,
      consumoPay: consumoPay,
      housePaid: housePaid,
      houseDue: houseDue,
      efectivo: efectivo,
      nequi: nequi,
      bank: nequi,
      wallets: wallets,
      cash: cashTotal,
      where: where,
      whereTotal: whereTotal,
      control: whereTotal - investment,
      items: items,
      outOfStock: outOfStock,
      restock: restock,
      clients: people,
      owing: owing,
      collectNow: collectNow,
      agenda: agenda,
      writeNow: writeNow,
      followUps: followUps,
      followNow: followNow,
      debts: debts,
      debtTotal: debtTotal,
      coverage: coverage,
      personal: personalBalances(db),
      pvPoints: num(settings.pvPoints),
    };
  }

  function dealerUnit(product, settings) {
    var discount = num(settings && settings.distributorDiscount);
    if (!discount) discount = 0.25;
    if (product && product.publicPrice) return num(product.publicPrice) * (1 - discount);
    if (product && product.avgCost) return product.avgCost;
    return 0;
  }

  function collectionMessage(client) {
    var name = client.shortName || client.name;
    return "Hola " + name + ", ¿cómo estás? Te escribo para recordarte con cariño tu saldo de " +
      money(client.balance) + " por los productos que llevas. Cuando puedas, me avisas y lo ponemos al día. ¡Gracias!";
  }

  function repurchaseMessage(row) {
    return "Hola " + row.shortName + ", ¿cómo te fue con tu " + row.product +
      "? Ya debe estar por terminarse. ¿Te aparto otro?";
  }

  function followUpMessage(row) {
    return "Hola " + row.shortName + ", ¿cómo te va con tu " + row.product +
      "? Quería saber qué tal te ha parecido y cómo te ha ido. ¿Me cuentas?";
  }

  function followUpStatus(followOn, today) {
    if (!followOn) return "";
    if (today < followOn) {
      var d = daysBetween(today, followOn);
      if (d != null && d <= 7) return "Esta semana";
      return "Programado";
    }
    return "Preguntar ya";
  }

  function followUpAgenda(db, today) {
    var prods = productMap(db);
    var clients = {};
    (db.clients || []).forEach(function (c) { clients[c.name] = c.shortName || c.name; });
    var latest = {};
    db.sales.forEach(function (s) {
      if (!s.date || !s.product || isHouseName(s.client)) return;
      var prod = prods[s.product];
      var perUnit = prod && prod.durationDays ? num(prod.durationDays) : 0;
      if (!(perUnit >= 2)) return;
      var units = num(s.qty) > 0 ? num(s.qty) : 1;
      var dur = Math.round(perUnit * units);
      if (dur < 2) return;
      var followOn = addDays(s.date, Math.max(1, Math.round(dur / 2)));
      var end = addDays(s.date, dur);
      var key = s.client + "\n" + s.product;
      var prev = latest[key];
      if (prev && String(prev.bought) > String(s.date)) return;
      latest[key] = {
        kind: "seguimiento",
        saleId: s.id,
        client: s.client,
        shortName: clients[s.client] || s.client,
        product: s.product,
        bought: s.date,
        ends: end,
        followOn: followOn,
        writeOn: followOn,
        status: followUpStatus(followOn, today),
        qty: units,
        days: dur,
      };
    });
    var rows = Object.keys(latest).map(function (k) { return latest[k]; });
    var rank = { "Preguntar ya": 0, "Esta semana": 1, "Programado": 2 };
    rows.sort(function (a, b) {
      if (rank[a.status] !== rank[b.status]) return rank[a.status] - rank[b.status];
      return a.followOn < b.followOn ? -1 : 1;
    });
    return rows;
  }

  function uid(prefix) {
    return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  function formatDay(iso) {
    if (!iso) return "Sin fecha";
    var p = iso.split("-");
    var months = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
    return Number(p[2]) + " " + months[Number(p[1]) - 1];
  }

  function formatLong(iso) {
    if (!iso) return "";
    var p = iso.split("-");
    var months = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
    return Number(p[2]) + " de " + months[Number(p[1]) - 1];
  }

  function lessonIndex(iso, total) {
    var t = parseISO(iso);
    if (t == null) return 0;
    var n = Math.floor(t / 86400000);
    return ((n % total) + total) % total;
  }

  function clubKeysDone(c, needsClub) {
    if (!needsClub) return true;
    if (needsClub === true) return !!(c && c.clubDone);
    var keys = Array.isArray(needsClub) ? needsClub : [];
    if (!keys.length) return true;
    var map = c && c.clubDone && typeof c.clubDone === "object" ? c.clubDone : {};
    for (var i = 0; i < keys.length; i++) {
      if (!map[keys[i]]) return false;
    }
    return true;
  }

  function isCheckinDone(c, needsClub) {
    if (!c) return false;
    // Devocional empresarial: cita + pasaje + audio, y Club de Crecimiento si ese día hay encuentro.
    if (c.quoteSeen != null || c.passageDone != null || c.audioDone != null || c.clubDone != null) {
      return !!(c.quoteSeen && c.passageDone && c.audioDone && clubKeysDone(c, needsClub));
    }
    // Legacy: lectura + meta.
    return !!(c.read && c.goalDone && String(c.goal || "").trim() && clubKeysDone(c, needsClub));
  }

  function streakCount(checkins, today, clubNeeds) {
    var n = 0;
    var cursor = today;
    function done(iso) {
      var needs = typeof clubNeeds === "function" ? clubNeeds(iso) : false;
      return isCheckinDone(checkins[iso], needs);
    }
    var todayDone = done(today);
    if (!todayDone) {
      var y = addDays(today, -1);
      if (!done(y)) return 0;
      cursor = y;
    }
    while (done(cursor)) {
      n += 1;
      cursor = addDays(cursor, -1);
      if (n > 4000) break;
    }
    return n;
  }

  function recentDays(today, count) {
    var out = [];
    for (var i = count - 1; i >= 0; i--) out.push(addDays(today, -i));
    return out;
  }

  return {
    HOUSE: HOUSE,
    isHouseName: isHouseName,
    normalizeClient: normalizeClient,
    num: num,
    sum: sum,
    todayISO: todayISO,
    daysBetween: daysBetween,
    addDays: addDays,
    money: money,
    costOfPurchase: costOfPurchase,
    snapshot: snapshot,
    inventory: inventory,
    receivedCost: receivedCost,
    dealerUnit: dealerUnit,
    collectionMessage: collectionMessage,
    repurchaseMessage: repurchaseMessage,
    followUpMessage: followUpMessage,
    followUpAgenda: followUpAgenda,
    uid: uid,
    formatDay: formatDay,
    formatLong: formatLong,
    lessonIndex: lessonIndex,
    isCheckinDone: isCheckinDone,
    streakCount: streakCount,
    recentDays: recentDays,
    paymentMovesCash: paymentMovesCash,
    purchaseMovesCash: purchaseMovesCash,
    cashChannel: cashChannel,
    cashLabel: cashLabel,
    walletNames: walletNames,
    efectivoName: efectivoName,
    bancoName: bancoName,
    isCoreWalletName: isCoreWalletName,
  };
});
