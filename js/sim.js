/* ============================================================
   Hubcreate homepage — "Ma petite entreprise" business simulation
   Face 1 section (#sim), between the brand charter and Contact.
   Port of the verified "Ma petite entreprise" test space:
   game logic and accounting are reproduced faithfully (12 months,
   price / stock / team / advertising decisions, bank loans, monthly
   events, simplified income statement, double-entry journal,
   balance sheet, reputation, seasonality, break-even, bankruptcy
   below a -2 000 $ overdraft, star rating on closing equity).
   Adaptations for the site: sim-prefixed ids/classes, dark Face 1
   styling in css/tobias.css, and full FR/EN — static strings live
   in js/tobias-lang.js (tb.sim.* keys, applied by js/lang.js);
   dynamic strings live in the T dictionary below and follow the
   site switcher (localStorage "preferred_lang"), re-rendering on
   .lang-btn clicks, exactly like js/chess.js.
   ============================================================ */
(function () {
  "use strict";
  var root = document.getElementById("sim");
  if (!root) return;

  function siteLang() {
    try { return localStorage.getItem("preferred_lang") || "en"; } catch (e) { return "en"; }
  }
  var lang = siteLang() === "fr" ? "fr" : "en";

  /* ================= Données (inchangées) ================= */
  var SEASON = [0.90, 0.85, 0.95, 1.00, 1.05, 1.10, 1.15, 1.10, 1.00, 0.95, 1.05, 1.30];
  var SALARY = 1600, LOAN_MAX = 15000, LOAN_RATE = 0.012, OVERDRAFT = -2000, START_CASH = 12000;

  var BIZ = {
    cafe: { emoji: "☕", cost: 3, refPrice: 7, baseDemand: 950, rent: 1200, capPer: 550, perishable: true,
      priceMin: 3.5, priceMax: 14, priceStep: 0.25, orderStep: 50 },
    boulangerie: { emoji: "🥐", cost: 1.2, refPrice: 3.5, baseDemand: 1700, rent: 1000, capPer: 750, perishable: true,
      priceMin: 1.75, priceMax: 7, priceStep: 0.25, orderStep: 100 },
    boutique: { emoji: "👕", cost: 18, refPrice: 45, baseDemand: 230, rent: 1800, capPer: 130, perishable: false,
      priceMin: 22, priceMax: 90, priceStep: 1, orderStep: 10 }
  };

  /* Les fonctions d'effet des événements sont identiques à l'original ;
     leurs textes vivent dans T[lang].events, dans le même ordre. */
  var EVENTS = [
    { apply: function (m) { m.extraCharge += 700; } },
    { apply: function (m) { m.repDelta += 12; } },
    { apply: function (m) { m.costMod = 1.15; m.costModMonths = 1; } },
    { apply: function (m) { m.costModOnce = 0.90; } },
    { apply: function (m) { m.demandMod *= 1.30; } },
    { apply: function (m) { m.demandMod *= 0.80; } },
    { apply: function (m) { m.demandMod *= 1.20; } },
    { apply: function (m) { m.capMod *= 0.70; } },
    { apply: function (m) { m.extraCharge += 350; } },
    { apply: function (m) { m.extraCharge += 250; } },
    { apply: function (m) { m.repDelta += 8; m.demandMod *= 1.10; } },
    { apply: function (m) { m.demandMod *= 0.85; } }
  ];

  /* ================= Textes dynamiques FR / EN ================= */
  var T = {
    fr: {
      months: ["Janvier","Février","Mars","Avril","Mai","Juin","Juillet","Août","Septembre","Octobre","Novembre","Décembre"],
      monthsShort: ["Janv.","Févr.","Mars","Avr.","Mai","Juin","Juil.","Août","Sept.","Oct.","Nov.","Déc."],
      bizNames: { cafe: "Café Chez Hubert", boulangerie: "La Mie d'Hubert", boutique: "Hubert Style" },
      defaultName: "Mon entreprise",
      biz: {
        cafe: { name: "Café de quartier", product: "consommation", unit: "consommations",
          desc: "Beaucoup de clients, petites marges, et le stock du jour est perdu le soir." },
        boulangerie: { name: "Boulangerie", product: "article", unit: "articles",
          desc: "La file du matin ne pardonne pas les ruptures. Invendus du jour = poubelle." },
        boutique: { name: "Boutique de vêtements", product: "pièce", unit: "pièces",
          desc: "Grosse marge par pièce, clientèle plus rare. Le stock non vendu reste en rayon." }
      },
      cardCost: "Coût unitaire :", cardPrice: "Prix du marché :", cardDemand: "Demande de base :",
      cardRent: "Loyer :", cardStock: "Stock :", perMonth: "/mois", perishable: "périssable", durable: "durable",
      tips: [
        "<b class='sim-t'>Le coin compta · Marge brute :</b> prix de vente − coût d'achat. C'est elle qui doit couvrir le loyer, les salaires et la pub. Le reste, c'est ton bénéfice.",
        "<b class='sim-t'>Le coin compta · Seuil de rentabilité :</b> le nombre d'unités à vendre pour couvrir toutes tes charges fixes. En dessous, tu perds de l'argent même en travaillant fort.",
        "<b class='sim-t'>Le coin compta · Trésorerie ≠ bénéfice :</b> acheter du stock fait baisser ta caisse tout de suite, mais ce n'est une charge que quand l'article est vendu (ou perdu).",
        "<b class='sim-t'>Le coin compta · Le bilan :</b> à gauche ce que tu possèdes (actif), à droite ce que tu dois et ce qui t'appartient (passif). Les deux côtés sont toujours égaux.",
        "<b class='sim-t'>Le coin compta · Rupture de stock :</b> un client qui repart les mains vides, c'est une vente perdue… et souvent un client perdu. La réputation compte double.",
        "<b class='sim-t'>Le coin compta · L'emprunt :</b> il gonfle ta trésorerie mais pas ta richesse : au bilan, la caisse monte et la dette monte autant. Seul le bénéfice crée des capitaux propres.",
        "<b class='sim-t'>Le coin compta · Élasticité :</b> baisser le prix de 10 % ne fait pas vendre 10 % de plus… souvent beaucoup plus, mais sur une marge plus mince. À tester prudemment.",
        "<b class='sim-t'>Le coin compta · Stock dormant :</b> du stock qui ne tourne pas, c'est de l'argent qui dort sur une étagère au lieu de travailler."
      ],
      events: [
        { tag: "Panne", title: "Équipement en panne !", text: "Réparation urgente au pire moment. Charges exceptionnelles de 700 $." },
        { tag: "Presse", title: "Un article élogieux sur ton commerce", text: "Le journal du quartier parle de toi en bien. Réputation +12." },
        { tag: "Fournisseur", title: "Ton fournisseur augmente ses prix", text: "Coût d'achat +15 % pour ce mois et le suivant. Ta marge va souffrir." },
        { tag: "Bonne affaire", title: "Remise exceptionnelle du fournisseur", text: "Coût d'achat −10 % ce mois-ci. C'est le moment de faire du stock." },
        { tag: "Clientèle", title: "Une commande de groupe tombe", text: "Un bureau du coin commande en quantité. Demande +30 % ce mois-ci." },
        { tag: "Concurrence", title: "Un concurrent ouvre en face", text: "Il casse les prix pour se lancer. Demande −20 % ce mois-ci." },
        { tag: "Quartier", title: "Grande braderie dans la rue", text: "Le quartier est plein de monde. Demande +20 % ce mois-ci." },
        { tag: "Équipe", title: "Un employé tombe malade", text: "Capacité de service −30 % ce mois-ci. Il faudra assurer." },
        { tag: "Administration", title: "Contrôle et régularisation", text: "Frais administratifs et petite amende : 350 $. Les papiers, ça compte." },
        { tag: "Énergie", title: "Facture d'énergie en forte hausse", text: "Le chauffage et les machines coûtent plus cher ce mois-ci : +250 $ de charges." },
        { tag: "Bouche-à-oreille", title: "Un client te recommande partout", text: "Réputation +8 et demande +10 % ce mois-ci." },
        { tag: "Météo", title: "Mois pluvieux, rues désertes", text: "Les clients restent chez eux. Demande −15 % ce mois-ci." }
      ],
      yearDone: "Année terminée",
      monthOf: function (m) { return T.fr.months[m - 1] + " · mois " + m + "/12"; },
      gameSub: function (emoji, name, product, costStr, changed) {
        return emoji + " " + name + " · " + product + " à " + costStr + " de coût unitaire" + (changed ? " (prix fournisseur modifié)" : "");
      },
      kpiCash: "💰 Trésorerie", kpiCashNeg: "Découvert, danger !", kpiCashSub: "Cash disponible",
      kpiStock: "📦 Stock", kpiStockValue: function (v) { return "Valeur " + v; },
      kpiLoan: "🏦 Emprunt", kpiLoanSub: "Intérêts 1,2 %/mois",
      kpiEquity: "🧮 Capitaux propres", kpiEquityUp: "Au-dessus du départ", kpiEquityDown: "Sous le capital de départ",
      kpiRep: "⭐ Réputation",
      priceHelp: function (refStr) { return "Prix du marché : <b>" + refStr + "</b>. Plus cher = plus de marge par vente, mais moins de clients (et une réputation qui glisse)."; },
      orderHelp: function (costStr, perishable) {
        return "Coût unitaire actuel : <b>" + costStr + "</b>. " + (perishable ? "Attention : les invendus du mois sont perdus." : "Les invendus restent en stock pour les mois suivants.");
      },
      staffHelp: function (cap, unit, salaryStr, total) {
        return "Chaque personne sert jusqu'à <b>" + cap + " " + unit + "</b>/mois. Salaire : " + salaryStr + " par employé (toi, tu te paies sur le bénéfice). Capacité actuelle : <b>" + total + "</b>.";
      },
      launchMonth: "▶ Lancer le mois", launchLast: "▶ Lancer le dernier mois",
      quickChip: function (pct, n) { return "≈ " + pct + " % de la demande (" + n + ")"; },
      fcDemand: "Demande estimée", fcCapacity: "Capacité de service", fcStock: "Stock disponible",
      fcSales: "Ventes prévues", fcMargin: "Marge par unité", fcFixed: "Charges fixes du mois",
      fcBreakEven: "Seuil de rentabilité", fcImpossible: "Impossible à ce prix !",
      alertLoss: "⚠️ Tu vends à perte : ton prix est sous ton coût d'achat. Chaque vente te fait perdre de l'argent.",
      alertStockout: function (n, unit) { return "⚠️ Rupture probable : il te manquerait environ " + n + " " + unit + ". Les clients repartiront déçus (réputation ↓)."; },
      alertWaste: "⚠️ Gros risque de gaspillage : tu commandes bien plus que la demande estimée, et les invendus seront perdus.",
      alertCapacity: "⚠️ Ton équipe ne peut pas servir toute la demande. Embaucher ou accepter des ventes perdues ?",
      alertOk: "✅ Équilibre correct : stock, équipe et demande semblent alignés.",
      alertCash: function (limitStr) { return "💸 Attention trésorerie : après achats et charges, tu frôlerais la limite de découvert (" + limitStr + "). Pense à emprunter avant de lancer le mois."; },
      loanCap: function (maxStr) { return "Plafond d'emprunt atteint (" + maxStr + ")."; },
      loanOk: function (amtStr) { return "✅ " + amtStr + " ajoutés à ta trésorerie. Ta dette augmente d'autant."; },
      repayNone: "Rien à rembourser, ou trésorerie insuffisante.",
      repayOk: function (amtStr) { return "✅ Remboursement de " + amtStr + " effectué."; },
      bilanCash: "Actif · Trésorerie", bilanStock: "Actif · Stock", bilanLoan: "Passif · Emprunt", bilanEquity: "Capitaux propres",
      bilanLine: function (startStr, cls, signedStr) { return "Départ : " + startStr + " · Variation : <b class='" + cls + "'>" + signedStr + "</b>"; },
      histEmpty: "Aucun mois joué pour l'instant.",
      chartEmpty: "Le graphique apparaîtra après ton premier mois.",
      chartStart: "Départ", chartAria: "Graphique trésorerie et capitaux propres", chartZero: "0 $",
      legendEquity: "Capitaux propres", legendCash: "Trésorerie",
      evTag: "Événement", calmTitle: "Mois calme", calmText: "Rien à signaler : le commerce tourne normalement.",
      resultTitle: function (monthName) { return "Résultat de " + monthName; },
      soldLine: function (sales, unit, demand) { return sales + " " + unit + " vendues sur " + demand + " demandées"; },
      stockoutPart: function (n) { return ' · <b class="sim-neg">' + n + " clients repartis bredouilles</b>"; },
      allServed: " · tous les clients servis 🎉",
      netLabel: "Résultat net",
      stmtTitle: "Compte de résultat simplifié",
      stRevenue: function (sales, priceStr) { return "Chiffre d'affaires (" + sales + " × " + priceStr + ")"; },
      stCogs: "Coût des produits vendus", stGross: "Marge brute", stRent: "Loyer", stSalaries: "Salaires",
      stPub: "Publicité", stInterest: "Intérêts d'emprunt", stExtra: "Charges exceptionnelles (événement)",
      stWaste: function (n, unit) { return "Pertes sur invendus (" + n + " " + unit + ")"; },
      stNet: "Résultat net",
      journalTitle: "📖 Voir le journal comptable simplifié",
      jEntry: "Écriture", jDebit: "Débit", jCredit: "Crédit",
      jSales: function (unit) { return "Ventes de " + unit; },
      jPurchases: "Achats de stock", jRent: "Loyer", jSalaries: "Salaires", jPub: "Publicité",
      jInterest: "Intérêts d'emprunt", jExtra: "Charges exceptionnelles",
      journalNote: "Chaque opération touche deux côtés : ce que l'entreprise reçoit et ce qu'elle donne. C'est la partie double, la base de la comptabilité.",
      resCash: "Trésorerie après le mois", resEquity: "Capitaux propres", resStock: "Stock restant", resRep: "Réputation",
      supplierMore: function (n) { return "🏷️ Prix fournisseur majorés encore " + n + " mois."; },
      btnVerdict: "Voir le verdict…", btnCloseYear: "Clôturer l'année →",
      btnNext: function (monthName) { return "Passer à " + monthName + " →"; },
      ariaOrderLess: "Commander moins", ariaOrderMore: "Commander plus",
      ariaStaffLess: "Réduire l'équipe", ariaStaffMore: "Embaucher",
      endBankruptTitle: "Faillite…",
      endBankruptText: function (limitStr, monthName) {
        return "Ta trésorerie est passée sous la limite de découvert de " + limitStr + " au mois de " + monthName + ". La banque ferme le robinet : l'aventure s'arrête là. Recharge une partie, baisse les charges fixes… et retente ta chance.";
      },
      endHardTitle: "Année difficile",
      endHardText: "Tu termines l'année avec moins que ton capital de départ. Les charges ont mangé la marge : prix trop bas, stock mal calibré ou équipe trop lourde ?",
      endOkTitle: "Tu t'en sors",
      endOkText: "L'entreprise survit et vaut à peu près son capital de départ. Stable, mais la croissance viendra d'une meilleure marge ou de ruptures évitées.",
      endGoodTitle: "Belle gestion !",
      endGoodText: "Une année rentable, une trésorerie saine et des capitaux propres en croissance. Ton commerce a trouvé son rythme.",
      endGreatTitle: "Entreprise florissante",
      endGreatText: "Forte croissance des capitaux propres : tu maîtrises prix, stock et charges comme un vrai gestionnaire.",
      endTopTitle: "Magnat du quartier !",
      endTopText: "Performance exceptionnelle : tu as plus que doublé la valeur de ton entreprise en un an. Les autres commerçants veulent ton secret.",
      esBiz: "Commerce", esRevenue: "Chiffre d'affaires total", esProfit: "Bénéfice total de l'année",
      esCash: "Trésorerie finale", esStock: "Stock final", esLoan: "Emprunt restant",
      esEquity: "Capitaux propres finaux (ton score)"
    },
    en: {
      months: ["January","February","March","April","May","June","July","August","September","October","November","December"],
      monthsShort: ["Jan.","Feb.","Mar.","Apr.","May","June","July","Aug.","Sept.","Oct.","Nov.","Dec."],
      bizNames: { cafe: "Hubert's Café", boulangerie: "Hubert's Bakery", boutique: "Hubert Style" },
      defaultName: "My business",
      biz: {
        cafe: { name: "Neighborhood café", product: "serving", unit: "servings",
          desc: "Lots of customers, thin margins, and today's stock is lost tonight." },
        boulangerie: { name: "Bakery", product: "item", unit: "items",
          desc: "The morning line does not forgive stockouts. Anything unsold at day's end goes to the bin." },
        boutique: { name: "Clothing shop", product: "piece", unit: "pieces",
          desc: "A big margin per piece, fewer customers. Unsold stock stays on the rack." }
      },
      cardCost: "Unit cost:", cardPrice: "Market price:", cardDemand: "Base demand:",
      cardRent: "Rent:", cardStock: "Inventory:", perMonth: "/month", perishable: "perishable", durable: "durable",
      tips: [
        "<b class='sim-t'>Accounting corner · Gross margin:</b> selling price minus purchase cost. It has to cover rent, salaries and advertising. Whatever is left is your profit.",
        "<b class='sim-t'>Accounting corner · Break-even:</b> the number of units you must sell to cover all your fixed costs. Below it, you lose money even working hard.",
        "<b class='sim-t'>Accounting corner · Cash is not profit:</b> buying inventory lowers your cash right away, but it only becomes a cost when the item is sold (or lost).",
        "<b class='sim-t'>Accounting corner · The balance sheet:</b> on the left, what you own (assets); on the right, what you owe and what belongs to you (liabilities and equity). Both sides always balance.",
        "<b class='sim-t'>Accounting corner · Stockouts:</b> a customer who leaves empty-handed is a lost sale… and often a lost customer. Reputation counts double.",
        "<b class='sim-t'>Accounting corner · Loans:</b> a loan inflates your cash, not your wealth: on the balance sheet, cash goes up and debt goes up just as much. Only profit creates equity.",
        "<b class='sim-t'>Accounting corner · Elasticity:</b> cutting your price by 10% does not sell 10% more… often much more, but on a thinner margin. Test carefully.",
        "<b class='sim-t'>Accounting corner · Sleeping inventory:</b> stock that does not move is money asleep on a shelf instead of working."
      ],
      events: [
        { tag: "Breakdown", title: "Equipment breakdown!", text: "An urgent repair at the worst moment. Exceptional charges of $700." },
        { tag: "Press", title: "A glowing article about your business", text: "The neighborhood paper writes you up. Reputation +12." },
        { tag: "Supplier", title: "Your supplier raises prices", text: "Purchase cost +15% for this month and the next. Your margin will feel it." },
        { tag: "Good deal", title: "Exceptional supplier discount", text: "Purchase cost −10% this month. Time to stock up." },
        { tag: "Customers", title: "A group order lands", text: "A local office orders in bulk. Demand +30% this month." },
        { tag: "Competition", title: "A competitor opens across the street", text: "They slash prices to launch. Demand −20% this month." },
        { tag: "Neighborhood", title: "Big street sale in the area", text: "The streets are packed. Demand +20% this month." },
        { tag: "Team", title: "An employee falls sick", text: "Serving capacity −30% this month. You will have to cover." },
        { tag: "Administration", title: "Inspection and regularization", text: "Admin fees and a small fine: $350. Paperwork matters." },
        { tag: "Energy", title: "Energy bill spikes", text: "Heating and machines cost more this month: +$250 in charges." },
        { tag: "Word of mouth", title: "A customer recommends you everywhere", text: "Reputation +8 and demand +10% this month." },
        { tag: "Weather", title: "Rainy month, empty streets", text: "Customers stay home. Demand −15% this month." }
      ],
      yearDone: "Year complete",
      monthOf: function (m) { return T.en.months[m - 1] + " · month " + m + "/12"; },
      gameSub: function (emoji, name, product, costStr, changed) {
        return emoji + " " + name + " · " + product + " at " + costStr + " per unit" + (changed ? " (supplier price changed)" : "");
      },
      kpiCash: "💰 Cash", kpiCashNeg: "Overdraft, danger!", kpiCashSub: "Cash on hand",
      kpiStock: "📦 Inventory", kpiStockValue: function (v) { return "Value " + v; },
      kpiLoan: "🏦 Loan", kpiLoanSub: "Interest 1.2%/month",
      kpiEquity: "🧮 Equity", kpiEquityUp: "Above the start", kpiEquityDown: "Below the starting capital",
      kpiRep: "⭐ Reputation",
      priceHelp: function (refStr) { return "Market price: <b>" + refStr + "</b>. Higher means more margin per sale, but fewer customers (and a reputation that slips)."; },
      orderHelp: function (costStr, perishable) {
        return "Current unit cost: <b>" + costStr + "</b>. " + (perishable ? "Careful: unsold stock at month end is lost." : "Unsold items stay in inventory for the following months.");
      },
      staffHelp: function (cap, unit, salaryStr, total) {
        return "Each person serves up to <b>" + cap + " " + unit + "</b>/month. Salary: " + salaryStr + " per employee (you pay yourself out of the profit). Current capacity: <b>" + total + "</b>.";
      },
      launchMonth: "▶ Launch the month", launchLast: "▶ Launch the final month",
      quickChip: function (pct, n) { return "≈ " + pct + "% of demand (" + n + ")"; },
      fcDemand: "Estimated demand", fcCapacity: "Serving capacity", fcStock: "Available inventory",
      fcSales: "Expected sales", fcMargin: "Margin per unit", fcFixed: "Fixed costs this month",
      fcBreakEven: "Break-even point", fcImpossible: "Impossible at this price!",
      alertLoss: "⚠️ You are selling at a loss: your price is below your purchase cost. Every sale loses you money.",
      alertStockout: function (n, unit) { return "⚠️ Shortage likely: you would be short about " + n + " " + unit + ". Customers will leave disappointed (reputation ↓)."; },
      alertWaste: "⚠️ Big waste risk: you are ordering far more than the estimated demand, and unsold stock will be lost.",
      alertCapacity: "⚠️ Your team cannot serve all the demand. Hire, or accept lost sales?",
      alertOk: "✅ Well balanced: inventory, team and demand look aligned.",
      alertCash: function (limitStr) { return "💸 Cash warning: after purchases and costs, you would come close to the overdraft limit (" + limitStr + "). Consider a loan before launching the month."; },
      loanCap: function (maxStr) { return "Loan ceiling reached (" + maxStr + ")."; },
      loanOk: function (amtStr) { return "✅ " + amtStr + " added to your cash. Your debt grows by the same amount."; },
      repayNone: "Nothing to repay, or not enough cash.",
      repayOk: function (amtStr) { return "✅ Repayment of " + amtStr + " done."; },
      bilanCash: "Assets · Cash", bilanStock: "Assets · Inventory", bilanLoan: "Liabilities · Loan", bilanEquity: "Equity",
      bilanLine: function (startStr, cls, signedStr) { return "Start: " + startStr + " · Change: <b class='" + cls + "'>" + signedStr + "</b>"; },
      histEmpty: "No month played yet.",
      chartEmpty: "The chart will appear after your first month.",
      chartStart: "Start", chartAria: "Cash and equity chart", chartZero: "$0",
      legendEquity: "Equity", legendCash: "Cash",
      evTag: "Event", calmTitle: "Quiet month", calmText: "Nothing to report: business runs as usual.",
      resultTitle: function (monthName) { return "Result for " + monthName; },
      soldLine: function (sales, unit, demand) { return sales + " " + unit + " sold out of " + demand + " requested"; },
      stockoutPart: function (n) { return ' · <b class="sim-neg">' + n + " customers left empty-handed</b>"; },
      allServed: " · every customer served 🎉",
      netLabel: "Net result",
      stmtTitle: "Simplified income statement",
      stRevenue: function (sales, priceStr) { return "Revenue (" + sales + " × " + priceStr + ")"; },
      stCogs: "Cost of goods sold", stGross: "Gross margin", stRent: "Rent", stSalaries: "Salaries",
      stPub: "Advertising", stInterest: "Loan interest", stExtra: "Exceptional charges (event)",
      stWaste: function (n, unit) { return "Losses on unsold stock (" + n + " " + unit + ")"; },
      stNet: "Net result",
      journalTitle: "📖 See the simplified accounting journal",
      jEntry: "Entry", jDebit: "Debit", jCredit: "Credit",
      jSales: function (unit) { return "Sales of " + unit; },
      jPurchases: "Inventory purchases", jRent: "Rent", jSalaries: "Salaries", jPub: "Advertising",
      jInterest: "Loan interest", jExtra: "Exceptional charges",
      journalNote: "Every operation touches two sides: what the business receives and what it gives. That is double entry, the foundation of accounting.",
      resCash: "Cash after the month", resEquity: "Equity", resStock: "Inventory left", resRep: "Reputation",
      supplierMore: function (n) { return "🏷️ Supplier prices stay raised for " + n + " more months."; },
      btnVerdict: "See the verdict…", btnCloseYear: "Close the year →",
      btnNext: function (monthName) { return "Move to " + monthName + " →"; },
      ariaOrderLess: "Order less", ariaOrderMore: "Order more",
      ariaStaffLess: "Shrink the team", ariaStaffMore: "Hire",
      endBankruptTitle: "Bankruptcy…",
      endBankruptText: function (limitStr, monthName) {
        return "Your cash fell below the overdraft limit of " + limitStr + " in " + monthName + ". The bank turns off the tap: the adventure ends here. Start a new game, lower the fixed costs… and try your luck again.";
      },
      endHardTitle: "A hard year",
      endHardText: "You end the year with less than your starting capital. The costs ate the margin: prices too low, stock poorly calibrated, or a team that is too heavy?",
      endOkTitle: "You make it through",
      endOkText: "The business survives and is worth about its starting capital. Stable, but growth will come from a better margin or fewer stockouts.",
      endGoodTitle: "Great management!",
      endGoodText: "A profitable year, healthy cash and growing equity. Your business has found its rhythm.",
      endGreatTitle: "A thriving business",
      endGreatText: "Strong equity growth: you run price, stock and costs like a real manager.",
      endTopTitle: "Neighborhood magnate!",
      endTopText: "An exceptional performance: you more than doubled the value of your business in one year. Every other shopkeeper wants your secret.",
      esBiz: "Business", esRevenue: "Total revenue", esProfit: "Total profit for the year",
      esCash: "Final cash", esStock: "Final inventory", esLoan: "Loan remaining",
      esEquity: "Final equity (your score)"
    }
  };
  function t() { return T[lang]; }
  function bizText(key) { return T[lang].biz[key]; }

  /* ================= État ================= */
  var S = null;
  function newGame(bizKey, bizName) {
    var b = BIZ[bizKey];
    return {
      bizKey: bizKey, biz: b, name: bizName,
      month: 1, cash: START_CASH, loan: 0, inv: 0,
      staff: 2, rep: 50,
      price: b.refPrice, orderQty: 0, pub: 0,
      costMod: 1, costModMonths: 0,
      phase: "decide", history: [], lastResult: null,
      totalCA: 0, totalProfit: 0, bankrupt: false
    };
  }

  /* ================= Utilitaires ================= */
  function $(id) { return document.getElementById(id); }
  function locale() { return lang === "fr" ? "fr-CA" : "en-CA"; }
  function fmtNum(n, dec) {
    return new Intl.NumberFormat(locale(), { minimumFractionDigits: dec, maximumFractionDigits: dec }).format(n);
  }
  function fmt(n) {
    var v = fmtNum(Math.round(n), 0);
    if (lang === "fr") return v + " $";
    return v.charAt(0) === "-" ? "-$" + v.slice(1) : "$" + v;
  }
  function fmtSigned(n) { return (n > 0 ? "+" : "") + fmt(n); }
  function fmtPrice(n) {
    var v = fmtNum(n, 2);
    if (lang === "fr") return v + " $";
    return v.charAt(0) === "-" ? "-$" + v.slice(1) : "$" + v;
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function unitCost() { return S.biz.cost * S.costMod; }
  function invValue() { return S.inv * unitCost(); }
  function equity() { return S.cash + invValue() - S.loan; }
  function salaries() { return Math.max(0, S.staff - 1) * SALARY; }
  function fixedCosts() { return S.biz.rent + salaries(); }
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function scrollToSection() { root.scrollIntoView({ behavior: "smooth", block: "start" }); }

  /* ================= Demande ================= */
  function demandBase(demandMod) {
    var b = S.biz;
    var priceFactor = Math.pow(b.refPrice / S.price, 1.6);
    var pubFactor = 1 + 0.55 * Math.sqrt(S.pub / 1000);
    var repFactor = 0.7 + 0.006 * S.rep;
    return b.baseDemand * SEASON[S.month - 1] * priceFactor * pubFactor * repFactor * (demandMod || 1);
  }
  function breakEvenUnits(cost) {
    var margin = S.price - cost;
    if (margin <= 0) return Infinity;
    return Math.ceil((fixedCosts() + S.pub) / margin);
  }

  /* ================= Rendu ================= */
  function renderAll() {
    renderHeader(); renderKPIs(); renderControls(); renderForecast(); renderBank(); renderBilan(); renderChart(); renderHistory(); renderTip();
  }
  function renderHeader() {
    var bt = bizText(S.bizKey);
    $("simGameTitle").textContent = S.name;
    $("simGameSub").textContent = t().gameSub(S.biz.emoji, bt.name, bt.product, fmtPrice(unitCost()), S.costMod !== 1);
    $("simMonthLabel").textContent = S.month <= 12 ? t().monthOf(S.month) : t().yearDone;
    var html = "";
    for (var i = 1; i <= 12; i++) {
      html += '<span class="' + (i < S.month ? "done" : (i === S.month && S.phase === "decide" ? "now" : "")) + '"></span>';
    }
    $("simYearProgress").innerHTML = html;
  }
  function renderKPIs() {
    var bt = bizText(S.bizKey);
    var eq = equity();
    var repClass = S.rep >= 65 ? "sim-pos" : (S.rep <= 35 ? "sim-neg" : "");
    $("simKpis").innerHTML =
      kpi(t().kpiCash, fmt(S.cash), S.cash < 0 ? t().kpiCashNeg : t().kpiCashSub, S.cash < 0) +
      kpi(t().kpiStock, S.inv + " " + bt.unit, t().kpiStockValue(fmt(invValue())), false) +
      kpi(t().kpiLoan, fmt(S.loan), t().kpiLoanSub, false) +
      kpi(t().kpiEquity, fmt(eq), eq >= START_CASH ? t().kpiEquityUp : t().kpiEquityDown, eq < 0) +
      '<div class="sim-kpi"><div class="k-label">' + t().kpiRep + '</div><div class="k-value ' + repClass + '">' + Math.round(S.rep) + '<span style="font-size:.9rem;color:var(--sim-muted)"> /100</span></div><div class="sim-repbar"><i style="width:' + clamp(S.rep, 0, 100) + '%"></i></div></div>';
  }
  function kpi(label, value, sub, isNeg) {
    return '<div class="sim-kpi' + (isNeg ? " neg" : "") + '"><div class="k-label">' + label + '</div><div class="k-value sim-mono">' + value + '</div><div class="k-sub">' + sub + "</div></div>";
  }
  function renderControls() {
    var b = S.biz, bt = bizText(S.bizKey);
    var pr = $("simPriceRange");
    pr.min = b.priceMin; pr.max = b.priceMax; pr.step = b.priceStep; pr.value = S.price;
    $("simPriceVal").textContent = fmtPrice(S.price);
    $("simPriceHelp").innerHTML = t().priceHelp(fmtPrice(b.refPrice));
    $("simOrderVal").textContent = S.orderQty;
    $("simOrderCostVal").textContent = fmt(S.orderQty * unitCost());
    $("simOrderHelp").innerHTML = t().orderHelp(fmtPrice(unitCost()), b.perishable);
    $("simPubRange").value = S.pub;
    $("simPubVal").textContent = fmt(S.pub);
    $("simStaffVal").textContent = S.staff;
    $("simStaffCostVal").textContent = fmt(salaries()) + (lang === "fr" ? " /mois" : "/month");
    $("simStaffHelp").innerHTML = t().staffHelp(b.capPer, bt.unit, fmt(SALARY), S.staff * b.capPer);
    $("simStaffMinus").disabled = S.staff <= 1 || S.phase !== "decide";
    $("simStaffPlus").disabled = S.staff >= 8 || S.phase !== "decide";
    $("simOrderMinus").disabled = S.orderQty <= 0 || S.phase !== "decide";
    $("simOrderPlus").disabled = S.phase !== "decide";
    $("simOrderMinus").setAttribute("aria-label", t().ariaOrderLess);
    $("simOrderPlus").setAttribute("aria-label", t().ariaOrderMore);
    $("simStaffMinus").setAttribute("aria-label", t().ariaStaffLess);
    $("simStaffPlus").setAttribute("aria-label", t().ariaStaffMore);
    var lock = S.phase !== "decide";
    pr.disabled = lock; $("simPubRange").disabled = lock;
    $("simLaunchBtn").disabled = lock;
    $("simLaunchBtn").textContent = S.month === 12 ? t().launchLast : t().launchMonth;
    var q = $("simOrderQuick"); q.innerHTML = "";
    [0.5, 0.8, 1, 1.2].forEach(function (f) {
      var target = Math.round(demandBase(1) * f / b.orderStep) * b.orderStep;
      var btn = document.createElement("button");
      btn.className = "sim-chip"; btn.textContent = t().quickChip(Math.round(f * 100), target);
      btn.disabled = lock;
      btn.addEventListener("click", function () { S.orderQty = target; renderControls(); renderForecast(); });
      q.appendChild(btn);
    });
  }
  function renderForecast() {
    var bt = bizText(S.bizKey);
    var cost = unitCost();
    var dem = Math.round(demandBase(1));
    var cap = S.staff * S.biz.capPer;
    var avail = S.inv + S.orderQty;
    var expSales = Math.min(dem, cap, avail);
    var be = breakEvenUnits(cost);
    var margin = S.price - cost;
    var html =
      kv(t().fcDemand, "≈ " + dem + " " + bt.unit) +
      kv(t().fcCapacity, cap + " " + bt.unit) +
      kv(t().fcStock, avail + " " + bt.unit) +
      kv(t().fcSales, "≈ " + expSales + " " + bt.unit) +
      kv(t().fcMargin, fmtPrice(margin)) +
      kv(t().fcFixed, fmt(fixedCosts() + S.pub)) +
      kv(t().fcBreakEven, isFinite(be) ? be + " " + bt.unit : t().fcImpossible);
    $("simForecast").innerHTML = html;
    var alert = "";
    if (margin <= 0) alert = '<div class="sim-alert bad">' + t().alertLoss + "</div>";
    else if (avail < Math.min(dem, cap)) alert = '<div class="sim-alert warn">' + t().alertStockout(Math.min(dem, cap) - avail, bt.unit) + "</div>";
    else if (avail > dem * 1.6 && S.biz.perishable) alert = '<div class="sim-alert warn">' + t().alertWaste + "</div>";
    else if (cap < dem) alert = '<div class="sim-alert warn">' + t().alertCapacity + "</div>";
    else alert = '<div class="sim-alert good">' + t().alertOk + "</div>";
    var achats = S.orderQty * cost;
    if (S.cash - achats - fixedCosts() - S.pub < OVERDRAFT + 800) alert += '<div class="sim-alert bad">' + t().alertCash(fmt(OVERDRAFT)) + "</div>";
    $("simForecastAlert").innerHTML = alert;
  }
  function kv(k, v) { return '<div class="sim-kv"><span class="k">' + k + '</span><span class="v">' + v + "</span></div>"; }
  function renderBank() {
    $("simLoanVal").textContent = fmt(S.loan);
    root.querySelectorAll("[data-sim-loan]").forEach(function (btn) {
      btn.disabled = S.phase !== "decide";
    });
  }
  function renderBilan() {
    var eq = equity();
    $("simBilan").innerHTML =
      kv(t().bilanCash, fmt(S.cash)) +
      kv(t().bilanStock, fmt(invValue())) +
      kv(t().bilanLoan, fmt(S.loan)) +
      '<div class="sim-kv total"><span class="k">' + t().bilanEquity + '</span><span class="v ' + (eq >= 0 ? "sim-pos" : "sim-neg") + '">' + fmt(eq) + "</span></div>" +
      '<p class="sim-sub" style="margin:10px 0 0">' + t().bilanLine(fmt(START_CASH), eq - START_CASH >= 0 ? "sim-pos" : "sim-neg", fmtSigned(eq - START_CASH)) + "</p>";
  }
  function renderTip() { $("simTipBox").innerHTML = t().tips[(S.month - 1) % t().tips.length]; }
  function renderHistory() {
    var tb = $("simHistoryTable").querySelector("tbody");
    if (!S.history.length) { tb.innerHTML = '<tr><td colspan="6" style="text-align:left;color:var(--sim-muted)">' + t().histEmpty + "</td></tr>"; return; }
    tb.innerHTML = S.history.map(function (h) {
      return "<tr><td>" + t().months[h.monthIdx] + "</td><td>" + h.sales + "</td><td>" + fmt(h.ca) + "</td>" +
        '<td class="' + (h.net >= 0 ? "sim-pos" : "sim-neg") + '">' + fmtSigned(h.net) + "</td><td>" + fmt(h.cashEnd) + "</td><td>" + fmt(h.equityEnd) + "</td></tr>";
    }).join("");
  }
  function renderChart() {
    var box = $("simChart");
    var pts = [{ m: t().chartStart, cash: START_CASH, eq: START_CASH }].concat(S.history.map(function (h) { return { m: h.monthName, cash: h.cashEnd, eq: h.equityEnd }; }));
    if (pts.length < 2) { box.innerHTML = '<p class="sim-sub">' + t().chartEmpty + "</p>"; return; }
    var W = 720, H = 220, PL = 8, PR = 8, PT = 14, PB = 22;
    var vals = [];
    pts.forEach(function (p) { vals.push(p.cash, p.eq); });
    var min = Math.min.apply(null, vals.concat([0])), max = Math.max.apply(null, vals.concat([START_CASH]));
    var pad = (max - min) * 0.12 || 1000; min -= pad; max += pad;
    function X(i) { return PL + (W - PL - PR) * (pts.length === 1 ? 0.5 : i / (pts.length - 1)); }
    function Y(v) { return PT + (H - PT - PB) * (1 - (v - min) / (max - min)); }
    function line(key, color, dash) {
      var d = pts.map(function (p, i) { return (i === 0 ? "M" : "L") + X(i).toFixed(1) + "," + Y(p[key]).toFixed(1); }).join(" ");
      var dots = pts.map(function (p, i) { return '<circle cx="' + X(i) + '" cy="' + Y(p[key]) + '" r="3.2" fill="' + color + '"/>'; }).join("");
      return '<path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="2.5" ' + (dash ? 'stroke-dasharray="6 4"' : "") + ' stroke-linejoin="round"/>' + dots;
    }
    var zeroY = Y(0);
    var labels = pts.map(function (p, i) {
      var lab = i === 0 ? t().chartStart : t().monthsShort[S.history[i - 1].monthIdx];
      return '<text x="' + X(i) + '" y="' + (H - 6) + '" font-size="9.5" fill="var(--sim-muted)" text-anchor="middle">' + lab + "</text>";
    }).join("");
    box.innerHTML =
      '<svg viewBox="0 0 ' + W + " " + H + '" width="100%" role="img" aria-label="' + t().chartAria + '">' +
      '<line x1="' + PL + '" x2="' + (W - PR) + '" y1="' + zeroY + '" y2="' + zeroY + '" stroke="var(--sim-line)" stroke-width="1.5"/>' +
      '<text x="' + (W - PR) + '" y="' + (zeroY - 5) + '" font-size="10" fill="var(--sim-muted)" text-anchor="end">' + t().chartZero + "</text>" +
      line("eq", "#ff7a00", false) + line("cash", "#5b6b82", true) + labels + "</svg>" +
      '<div style="display:flex;gap:18px;font-size:.85rem;color:var(--sim-muted)"><span><span style="color:#ff7a00;font-weight:800">——</span> ' + t().legendEquity + '</span><span><span style="font-weight:800">––</span> ' + t().legendCash + "</span></div>";
  }

  /* ================= Résolution du mois ================= */
  function resolveMonth() {
    var b = S.biz;
    var mods = { demandMod: 1, capMod: 1, extraCharge: 0, repDelta: 0, costMod: S.costMod, costModOnce: null };
    var evIdx = -1;
    if (Math.random() < 0.68) { evIdx = Math.floor(Math.random() * EVENTS.length); EVENTS[evIdx].apply(mods); }
    var effCost = b.cost * (mods.costModOnce || mods.costMod);

    var demand = Math.round(demandBase(mods.demandMod) * (0.85 + Math.random() * 0.3));
    var capacity = Math.round(S.staff * b.capPer * mods.capMod);
    var avail = S.inv + S.orderQty;
    var sales = Math.min(demand, capacity, avail);
    var stockout = demand - sales;

    var ca = sales * S.price;
    var purchases = S.orderQty * effCost;
    var cogs = sales * effCost;
    var leftover = avail - sales;
    var wasteUnits = b.perishable ? leftover : 0;
    var wasteValue = wasteUnits * effCost;
    var interest = S.loan * LOAN_RATE;
    var charges = b.rent + salaries() + S.pub + interest + mods.extraCharge + wasteValue;
    var net = ca - cogs - charges;

    S.cash += ca - purchases - (b.rent + salaries() + S.pub + interest + mods.extraCharge);
    S.inv = b.perishable ? 0 : leftover;

    /* Réputation */
    var repDelta = mods.repDelta;
    if (demand > 0 && stockout > 0) repDelta -= clamp((stockout / demand) * 22, 2, 14);
    if (stockout === 0 && S.price <= b.refPrice * 1.05) repDelta += 3;
    if (S.price > b.refPrice * 1.5) repDelta -= 4;
    S.rep = clamp(S.rep + repDelta, 0, 100);

    /* Modificateur de coût persistant */
    if (mods.costModMonths) { S.costMod = mods.costMod; S.costModMonths = mods.costModMonths; }
    else if (S.costModMonths > 0) { S.costModMonths -= 1; if (S.costModMonths === 0) S.costMod = 1; }

    var res = {
      monthIdx: S.month - 1, monthName: t().months[S.month - 1], event: evIdx, demand: demand, capacity: capacity,
      sales: sales, stockout: stockout, ca: ca, purchases: purchases, cogs: cogs,
      rent: b.rent, sal: salaries(), pub: S.pub, interest: interest,
      extra: mods.extraCharge, wasteUnits: wasteUnits, wasteValue: wasteValue,
      net: net, effCost: effCost, repDelta: repDelta,
      cashEnd: S.cash, equityEnd: equity()
    };
    S.history.push(res);
    S.totalCA += ca; S.totalProfit += net;
    S.lastResult = res;
    S.phase = "result";
    if (S.cash < OVERDRAFT) S.bankrupt = true;
    return res;
  }

  function showResult(res, noScroll) {
    var b = S.biz, bt = bizText(S.bizKey);
    var evHtml = "";
    if (res.event >= 0) {
      var ev = t().events[res.event];
      evHtml = '<div class="sim-event-card sim-fade-in"><div class="e-tag">' + t().evTag + " · " + ev.tag + "</div><h3>" + ev.title + "</h3><p>" + ev.text + "</p></div>";
    } else {
      evHtml = '<div class="sim-event-card sim-fade-in" style="background:var(--sim-good-bg);border-color:var(--sim-good)"><div class="e-tag">' + t().evTag + "</div><h3>" + t().calmTitle + "</h3><p>" + t().calmText + "</p></div>";
    }
    $("simEventSlot").innerHTML = evHtml;

    var soldOut = res.stockout > 0;
    var journal =
      "<tr><td>" + t().jSales(bt.unit) + "</td><td class='n'></td><td class='n'>" + fmt(res.ca) + "</td></tr>" +
      "<tr><td>" + t().jPurchases + "</td><td class='n'>" + fmt(res.purchases) + "</td><td class='n'></td></tr>" +
      "<tr><td>" + t().jRent + "</td><td class='n'>" + fmt(res.rent) + "</td><td class='n'></td></tr>" +
      "<tr><td>" + t().jSalaries + "</td><td class='n'>" + fmt(res.sal) + "</td><td class='n'></td></tr>" +
      "<tr><td>" + t().jPub + "</td><td class='n'>" + fmt(res.pub) + "</td><td class='n'></td></tr>" +
      (res.interest > 0 ? "<tr><td>" + t().jInterest + "</td><td class='n'>" + fmt(res.interest) + "</td><td class='n'></td></tr>" : "") +
      (res.extra > 0 ? "<tr><td>" + t().jExtra + "</td><td class='n'>" + fmt(res.extra) + "</td><td class='n'></td></tr>" : "");

    $("simResultPanel").classList.remove("sim-hidden");
    $("simResultPanel").innerHTML =
      '<div class="sim-result-hero"><div><h2 style="margin:0">' + t().resultTitle(t().months[res.monthIdx]) + "</h2>" +
      '<p class="sim-sub" style="margin:4px 0 0">' + t().soldLine(res.sales, bt.unit, res.demand) +
      (soldOut ? t().stockoutPart(res.stockout) : t().allServed) + "</p></div>" +
      '<div style="text-align:right"><div style="font-size:.78rem;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:var(--sim-muted)">' + t().netLabel + "</div>" +
      '<div class="r-big sim-mono ' + (res.net >= 0 ? "sim-pos" : "sim-neg") + '">' + fmtSigned(res.net) + "</div></div></div>" +
      '<div style="display:grid;gap:16px;margin-top:16px" id="simResultGrid">' +
      "<div><h3>" + t().stmtTitle + "</h3><table class='sim-compte'>" +
      "<tr><td>" + t().stRevenue(res.sales, fmtPrice(S.price)) + "</td><td class='n'>" + fmt(res.ca) + "</td></tr>" +
      "<tr class='sub'><td>" + t().stCogs + "</td><td class='n'>− " + fmt(res.cogs) + "</td></tr>" +
      "<tr><td><b>" + t().stGross + "</b></td><td class='n'><b>" + fmt(res.ca - res.cogs) + "</b></td></tr>" +
      "<tr class='sub'><td>" + t().stRent + "</td><td class='n'>− " + fmt(res.rent) + "</td></tr>" +
      "<tr class='sub'><td>" + t().stSalaries + "</td><td class='n'>− " + fmt(res.sal) + "</td></tr>" +
      "<tr class='sub'><td>" + t().stPub + "</td><td class='n'>− " + fmt(res.pub) + "</td></tr>" +
      (res.interest > 0 ? "<tr class='sub'><td>" + t().stInterest + "</td><td class='n'>− " + fmt(res.interest) + "</td></tr>" : "") +
      (res.extra > 0 ? "<tr class='sub'><td>" + t().stExtra + "</td><td class='n'>− " + fmt(res.extra) + "</td></tr>" : "") +
      (res.wasteValue > 0 ? "<tr class='sub'><td>" + t().stWaste(res.wasteUnits, bt.unit) + "</td><td class='n'>− " + fmt(res.wasteValue) + "</td></tr>" : "") +
      "<tr class='tot'><td>" + t().stNet + "</td><td class='n " + (res.net >= 0 ? "sim-pos" : "sim-neg") + "'>" + fmtSigned(res.net) + "</td></tr>" +
      "</table>" +
      '<details class="sim-journal-box"><summary>' + t().journalTitle + "</summary>" +
      "<table class='sim-compte sim-journal'><tr><th>" + t().jEntry + "</th><th class='n'>" + t().jDebit + "</th><th class='n'>" + t().jCredit + "</th></tr>" + journal + "</table>" +
      '<p class="sim-sub" style="margin-top:8px">' + t().journalNote + "</p></details></div>" +
      "<div>" +
      kv(t().resCash, fmt(res.cashEnd)) +
      kv(t().resEquity, fmt(res.equityEnd)) +
      kv(t().resStock, S.inv + " " + bt.unit) +
      kv(t().resRep, Math.round(S.rep) + " /100 (" + (res.repDelta >= 0 ? "+" : "") + Math.round(res.repDelta) + ")") +
      (S.costModMonths > 0 ? '<div class="sim-alert warn">' + t().supplierMore(S.costModMonths) + "</div>" : "") +
      '<div style="margin-top:16px"><button class="sim-btn sim-btn-primary" id="simNextBtn">' +
      (S.bankrupt ? t().btnVerdict : (S.month === 12 ? t().btnCloseYear : t().btnNext(t().months[S.month]))) + "</button></div>" +
      "</div></div>";
    if (window.innerWidth >= 920) { var g = $("simResultGrid"); if (g) g.style.gridTemplateColumns = "1.4fr 1fr"; }
    $("simNextBtn").addEventListener("click", nextStep);
    if (!noScroll) $("simResultPanel").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function nextStep() {
    $("simEventSlot").innerHTML = "";
    $("simResultPanel").classList.add("sim-hidden");
    if (S.bankrupt || S.month >= 12) { endGame(); return; }
    S.month += 1;
    S.orderQty = 0;
    S.phase = "decide";
    renderAll();
    scrollToSection();
  }

  function endGame() {
    $("simGame").classList.add("sim-hidden");
    var end = $("simEndScreen");
    end.classList.remove("sim-hidden");
    var eq = equity();
    var title, emoji, stars, text;
    if (S.bankrupt) {
      emoji = "💥"; title = t().endBankruptTitle; stars = "☆☆☆☆☆";
      text = t().endBankruptText(fmt(OVERDRAFT), t().months[S.month - 1]);
    } else if (eq < 8000) {
      emoji = "😓"; title = t().endHardTitle; stars = "★☆☆☆☆"; text = t().endHardText;
    } else if (eq < 13000) {
      emoji = "🙂"; title = t().endOkTitle; stars = "★★☆☆☆"; text = t().endOkText;
    } else if (eq < 20000) {
      emoji = "😄"; title = t().endGoodTitle; stars = "★★★☆☆"; text = t().endGoodText;
    } else if (eq < 32000) {
      emoji = "🚀"; title = t().endGreatTitle; stars = "★★★★☆"; text = t().endGreatText;
    } else {
      emoji = "👑"; title = t().endTopTitle; stars = "★★★★★"; text = t().endTopText;
    }
    $("simEndEmoji").textContent = emoji;
    $("simEndTitle").textContent = title;
    $("simEndStars").textContent = stars;
    $("simEndText").textContent = text;
    $("simEndStats").innerHTML =
      kv(t().esBiz, esc(S.name) + " (" + bizText(S.bizKey).name + ")") +
      kv(t().esRevenue, fmt(S.totalCA)) +
      kv(t().esProfit, fmtSigned(S.totalProfit)) +
      kv(t().esCash, fmt(S.cash)) +
      kv(t().esStock, fmt(invValue())) +
      kv(t().esLoan, fmt(S.loan)) +
      '<div class="sim-kv total"><span class="k">' + t().esEquity + '</span><span class="v ' + (eq >= START_CASH ? "sim-pos" : "sim-neg") + '">' + fmt(eq) + "</span></div>";
    end.scrollIntoView({ behavior: "smooth" });
  }

  /* ================= Écran de départ ================= */
  var selectedBiz = "cafe";
  var nameEdited = false;
  function renderSetup() {
    var grid = $("simBizGrid");
    grid.innerHTML = "";
    Object.keys(BIZ).forEach(function (key) {
      var b = BIZ[key], bt = bizText(key);
      var btn = document.createElement("button");
      btn.className = "sim-biz-card" + (key === selectedBiz ? " selected" : "");
      btn.innerHTML = '<div class="emoji">' + b.emoji + "</div><h3>" + bt.name + "</h3><p>" + bt.desc + "</p>" +
        "<ul><li>" + t().cardCost + " <b>" + fmtPrice(b.cost) + "</b></li>" +
        "<li>" + t().cardPrice + " <b>" + fmtPrice(b.refPrice) + "</b></li>" +
        "<li>" + t().cardDemand + " <b>" + b.baseDemand + " " + bt.unit + t().perMonth + "</b></li>" +
        "<li>" + t().cardRent + " <b>" + fmt(b.rent) + t().perMonth + "</b></li>" +
        "<li>" + t().cardStock + " <b>" + (b.perishable ? t().perishable : t().durable) + "</b></li></ul>";
      btn.addEventListener("click", function () {
        selectedBiz = key;
        root.querySelectorAll(".sim-biz-card").forEach(function (c) { c.classList.remove("selected"); });
        btn.classList.add("selected");
        if (!nameEdited) $("simBizName").value = t().bizNames[key];
      });
      grid.appendChild(btn);
    });
    if (!nameEdited) $("simBizName").value = t().bizNames[selectedBiz];
  }

  /* ================= Événements UI ================= */
  $("simBizName").addEventListener("input", function () { nameEdited = true; });
  $("simStartBtn").addEventListener("click", function () {
    var name = $("simBizName").value.trim() || t().defaultName;
    S = newGame(selectedBiz, name);
    $("simSetup").classList.add("sim-hidden");
    $("simEndScreen").classList.add("sim-hidden");
    $("simGame").classList.remove("sim-hidden");
    renderAll();
    scrollToSection();
  });
  $("simReplayBtn").addEventListener("click", function () {
    $("simEndScreen").classList.add("sim-hidden");
    $("simSetup").classList.remove("sim-hidden");
    scrollToSection();
  });
  $("simPriceRange").addEventListener("input", function () { S.price = parseFloat(this.value); renderControls(); renderForecast(); });
  $("simPubRange").addEventListener("input", function () { S.pub = parseInt(this.value, 10); renderControls(); renderForecast(); });
  $("simOrderPlus").addEventListener("click", function () { S.orderQty += S.biz.orderStep; renderControls(); renderForecast(); });
  $("simOrderMinus").addEventListener("click", function () { S.orderQty = Math.max(0, S.orderQty - S.biz.orderStep); renderControls(); renderForecast(); });
  $("simStaffPlus").addEventListener("click", function () { if (S.staff < 8) S.staff += 1; renderAll(); });
  $("simStaffMinus").addEventListener("click", function () { if (S.staff > 1) S.staff -= 1; renderAll(); });
  root.querySelectorAll("[data-sim-loan]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var amt = parseInt(btn.getAttribute("data-sim-loan"), 10);
      var msg = "";
      if (amt > 0) {
        if (S.loan + amt > LOAN_MAX) { msg = '<div class="sim-alert bad">' + t().loanCap(fmt(LOAN_MAX)) + "</div>"; }
        else { S.loan += amt; S.cash += amt; msg = '<div class="sim-alert good">' + t().loanOk(fmt(amt)) + "</div>"; }
      } else {
        var repay = Math.min(-amt, S.loan, Math.max(0, S.cash));
        if (repay <= 0) { msg = '<div class="sim-alert warn">' + t().repayNone + "</div>"; }
        else { S.loan -= repay; S.cash -= repay; msg = '<div class="sim-alert good">' + t().repayOk(fmt(repay)) + "</div>"; }
      }
      $("simLoanMsg").innerHTML = msg;
      renderKPIs(); renderBank(); renderBilan(); renderForecast();
    });
  });
  $("simLaunchBtn").addEventListener("click", function () {
    if (S.phase !== "decide") return;
    var res = resolveMonth();
    renderAll();
    showResult(res);
  });

  /* The site switcher owns the language; follow it (js/chess.js pattern). */
  document.querySelectorAll(".lang-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      setTimeout(function () {
        var l = siteLang() === "fr" ? "fr" : "en";
        if (l === lang) return;
        lang = l;
        renderSetup();
        if (S) {
          renderAll();
          if (S.phase === "result" && S.lastResult && !$("simGame").classList.contains("sim-hidden")) showResult(S.lastResult, true);
          if (!$("simEndScreen").classList.contains("sim-hidden")) endGame();
        }
      }, 0);
    });
  });

  renderSetup();
})();
