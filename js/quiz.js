/* ============================================================
   Hubcreate homepage — "Quiz Comptabilité et Finance"
   Face 2 section (#f2-quiz), between the brand charter and
   Contact. Port of the verified "Quiz Comptabilité et Finance"
   test space: the 32-question bank, the scoring (100 points +
   speed bonus up to 50, streak bonus from 3 in a row), the
   20-second timer, the explanations and the end-of-game recap
   are reproduced faithfully, in French and in English.
   Adaptations for the site: quiz-prefixed ids/classes, board
   styling in css/face2.css, static section strings in
   js/tobias-lang.js (f2.quiz.* keys, applied by js/lang.js);
   the question bank and the dynamic strings live in the T
   dictionary below and follow the site switcher (localStorage
   "preferred_lang"), re-rendering on .lang-btn clicks without
   losing the game in progress, exactly like js/chess.js and
   js/sim.js.
   ============================================================ */
(function () {
  "use strict";
  var root = document.getElementById("f2-quiz");
  if (!root) return;

  function siteLang() {
    try { return localStorage.getItem("preferred_lang") || "en"; } catch (e) { return "en"; }
  }
  var lang = siteLang() === "fr" ? "fr" : "en";

  var GAME_LEN = 10, TIME_PER_Q = 20;

  var T = {
    fr: {
      cats: { compta: "Comptabilité", finance: "Finance", eco: "Économie & business", mix: "Tout mélangé" },
      fbGood: "Bonne réponse !",
      fbTimeout: "Temps écoulé ! La bonne réponse était : ",
      fbWrong: "Pas tout à fait. La bonne réponse était : ",
      ptsWord: "points",
      next: "Question suivante",
      seeResult: "Voir mon résultat",
      bestLine: "Meilleur score : ",
      recapLabel: "Bonne réponse : ",
      detailScore: " Score : ",
      detailStreak: " · Meilleure série : ×",
      detailCat: " · Catégorie : ",
      verdicts: [
        [10, "Sans faute, directeur financier !", "Tu maîtrises les notions comme un pro. La compta et la finance n'ont plus de secret pour toi."],
        [8, "Excellent, esprit de gestionnaire !", "De très solides bases. Encore un petit effort sur les questions manquées et c'est le sans-faute."],
        [6, "Bon bilan, en progression.", "Les fondamentaux sont là. Relis les explications des questions manquées ci-dessous, ce sont elles qui font la différence."],
        [4, "Le bilan est mitigé.", "Certaines notions sont acquises, d'autres demandent un retour aux bases. Les explications sous chaque question sont ton plan de révision."],
        [0, "Exercice déficitaire… mais récupérable !", "Chaque expert a commencé par ces bases. Lis bien les explications et rejoue : la progression est rapide quand on comprend le pourquoi."]
      ],
      bank:
[
        /* ---- Comptabilité générale ---- */
        { cat: "compta", q: "Quelle est l'équation fondamentale du bilan ?",
          a: ["Actif = Passif + Capitaux propres", "Actif = Produits − Charges", "Actif = Trésorerie + Stock", "Passif = Actif + Résultat"],
          c: 0, x: "Le bilan est un équilibre : tout ce que l'entreprise possède (l'actif) est financé soit par des dettes (le passif), soit par les apports et bénéfices des propriétaires (les capitaux propres)." },
        { cat: "compta", q: "En comptabilité en partie double, une augmentation d'un compte d'actif s'enregistre…",
          a: ["Au crédit", "Au débit", "Au bilan seulement", "Dans le journal des ventes"],
          c: 1, x: "Les comptes d'actif augmentent au débit et diminuent au crédit. C'est l'inverse pour les comptes de passif et de produits." },
        { cat: "compta", q: "Lequel de ces éléments se trouve à l'ACTIF du bilan ?",
          a: ["Les dettes fournisseurs", "Le capital social", "Les créances clients", "Les emprunts bancaires"],
          c: 2, x: "Les créances clients sont des sommes que les clients doivent à l'entreprise : c'est un bien, donc un actif. Les dettes, le capital et les emprunts sont au passif." },
        { cat: "compta", q: "À quoi sert l'amortissement d'une machine ?",
          a: ["À augmenter sa valeur chaque année", "À répartir son coût sur sa durée d'utilisation", "À payer son entretien", "À calculer la TVA"],
          c: 1, x: "L'amortissement constate la perte de valeur d'un bien avec le temps et l'usage, en étalant son prix d'achat en charges sur plusieurs exercices." },
        { cat: "compta", q: "Le compte de résultat présente…",
          a: ["Le patrimoine de l'entreprise à une date donnée", "Les produits et les charges d'une période", "Uniquement les mouvements de banque", "Les salaires des employés"],
          c: 1, x: "Le compte de résultat raconte l'activité d'une période (un exercice) : produits moins charges égale le bénéfice ou la perte. Le bilan, lui, photographie le patrimoine à une date." },
        { cat: "compta", q: "Une entreprise achète des marchandises 1 000 $ HT avec une TVA de 5 %. Que peut-elle récupérer ?",
          a: ["Rien, la TVA est une charge définitive", "Les 50 $ de TVA, c'est la TVA déductible", "Les 1 000 $ au complet", "La TVA seulement si elle revend le même mois"],
          c: 1, x: "La TVA payée sur les achats est « déductible » : l'entreprise la récupère en la déduisant de la TVA qu'elle collecte sur ses ventes. Seul le consommateur final supporte vraiment la TVA." },
        { cat: "compta", q: "Dans le plan comptable français, les comptes de charges commencent par le chiffre…",
          a: ["1", "4", "6", "7"],
          c: 2, x: "Classe 6 = charges, classe 7 = produits, classe 1 = capitaux, classe 2 = immobilisations, classe 5 = comptes financiers (dont le 512 Banque)." },
        { cat: "compta", q: "Le résultat net d'un exercice se calcule ainsi :",
          a: ["Total de l'actif − total du passif", "Produits − Charges", "Chiffre d'affaires − Stock final", "Trésorerie de fin − Trésorerie de début"],
          c: 1, x: "Produits moins charges : si le solde est positif, c'est un bénéfice ; négatif, une perte. Ce résultat vient ensuite s'ajouter aux capitaux propres au bilan." },
        { cat: "compta", q: "Qu'est-ce que le « grand livre » ?",
          a: ["Le livre qui liste les clients", "L'ensemble des comptes de l'entreprise avec leurs mouvements", "Le registre des assemblées générales", "Le livre de caisse uniquement"],
          c: 1, x: "Le journal enregistre les opérations dans l'ordre chronologique ; le grand livre les reclasse compte par compte. La balance vérifie ensuite que total des débits = total des crédits." },
        { cat: "compta", q: "Une facture de vente de 2 400 $ TTC (TVA 20 % incluse) correspond à un chiffre d'affaires HT de…",
          a: ["2 400 $", "2 000 $", "1 920 $", "2 880 $"],
          c: 1, x: "TTC = HT × 1,20. Donc HT = 2 400 / 1,20 = 2 000 $. Le chiffre d'affaires se comptabilise toujours hors taxes ; les 400 $ de TVA sont collectés pour l'État." },
        { cat: "compta", q: "Le stock final de marchandises invendues à la clôture apparaît…",
          a: ["En charge au compte de résultat seulement", "À l'actif du bilan", "Au passif, comme une dette", "Nulle part, il est perdu"],
          c: 1, x: "Ce qui n'est pas vendu reste un bien de l'entreprise : il figure à l'actif du bilan, et sa variation ajuste les achats consommés dans le compte de résultat." },
        { cat: "compta", q: "Une provision pour risque (par exemple un litige) sert à…",
          a: ["Cacher du bénéfice", "Comptabiliser une charge probable avant qu'elle ne survienne", "Augmenter la trésorerie", "Remplacer une assurance"],
          c: 1, x: "Par prudence, on constate dès aujourd'hui la charge d'un risque probable et évaluable, même si le paiement n'aura lieu que plus tard." },

        /* ---- Finance ---- */
        { cat: "finance", q: "Le seuil de rentabilité (point mort), c'est…",
          a: ["Le chiffre d'affaires où le bénéfice est maximal", "Le chiffre d'affaires où le résultat est exactement zéro", "Le niveau de stock idéal", "Le prix le plus bas du marché"],
          c: 1, x: "Au seuil de rentabilité, la marge sur coûts variables couvre exactement les charges fixes : en dessous on perd de l'argent, au-dessus on en gagne." },
        { cat: "finance", q: "Une entreprise vend un produit 50 $, qui lui coûte 30 $ en coût variable. Sa marge unitaire sur coût variable est de…",
          a: ["50 $", "30 $", "20 $", "80 $"],
          c: 2, x: "Marge sur coût variable = prix de vente − coût variable = 50 − 30 = 20 $. C'est cette marge qui sert à payer les charges fixes, puis à dégager le bénéfice." },
        { cat: "finance", q: "Le besoin en fonds de roulement (BFR) augmente quand…",
          a: ["Les clients paient comptant", "Les stocks gonflent et les clients paient lentement", "Les fournisseurs sont payés en retard", "Les ventes diminuent"],
          c: 1, x: "Le BFR, c'est l'argent immobilisé dans le cycle d'exploitation : plus le stock est élevé et plus les clients paient tard, plus il faut de trésorerie pour faire tourner l'activité." },
        { cat: "finance", q: "Tu places 1 000 $ à 10 % d'intérêts composés. Au bout de 2 ans, tu as environ…",
          a: ["1 200 $", "1 210 $", "1 100 $", "1 020 $"],
          c: 1, x: "Année 1 : 1 000 × 1,10 = 1 100 $. Année 2 : les intérêts portent aussi sur les intérêts : 1 100 × 1,10 = 1 210 $. C'est la force des intérêts composés." },
        { cat: "finance", q: "Le ratio de liquidité générale compare…",
          a: ["Les dettes long terme aux capitaux propres", "L'actif à court terme au passif à court terme", "Le bénéfice au chiffre d'affaires", "La trésorerie aux salaires"],
          c: 1, x: "Actif circulant / passif circulant : au-dessus de 1, l'entreprise peut théoriquement payer ses dettes à court terme avec ce qu'elle possède à court terme." },
        { cat: "finance", q: "La VAN (valeur actuelle nette) d'un projet est positive. Cela signifie que…",
          a: ["Le projet coûte plus qu'il ne rapporte", "Le projet crée de la valeur au taux d'actualisation choisi", "Le projet est sans risque", "Le projet doit être financé par emprunt"],
          c: 1, x: "Une VAN positive veut dire que les flux futurs du projet, ramenés en dollars d'aujourd'hui, dépassent l'investissement de départ : le projet enrichit l'entreprise." },
        { cat: "finance", q: "Une entreprise très rentable peut quand même faire faillite si…",
          a: ["Elle a trop de capitaux propres", "Sa trésorerie est à sec parce que ses clients paient trop tard", "Son bénéfice augmente", "Elle paie ses impôts"],
          c: 1, x: "Le bénéfice n'est pas du cash. Si l'argent est bloqué dans les créances et les stocks, l'entreprise ne peut plus payer ses échéances : c'est la faillite par manque de liquidités." },
        { cat: "finance", q: "L'effet de levier financier, c'est…",
          a: ["Emprunter pour investir et amplifier la rentabilité des capitaux propres", "Négocier ses prix d'achat", "Réduire ses charges fixes", "Vendre ses immobilisations"],
          c: 0, x: "Si l'investissement rapporte plus que le coût de l'emprunt, la dette amplifie le rendement des fonds propres. Mais elle amplifie aussi les pertes si ça tourne mal." },
        { cat: "finance", q: "Le taux de marge nette se calcule par…",
          a: ["Résultat net / Chiffre d'affaires", "Chiffre d'affaires / Résultat net", "Résultat net / Total de l'actif", "Charges / Produits"],
          c: 0, x: "La marge nette dit combien de bénéfice il reste pour chaque dollar vendu. 8 $ de résultat net sur 100 $ de ventes = 8 % de marge nette." },
        { cat: "finance", q: "Pour réduire son BFR, une entreprise peut…",
          a: ["Accorder des délais de paiement plus longs à ses clients", "Négocier des délais plus longs avec ses fournisseurs", "Augmenter ses stocks de sécurité", "Embaucher plus de personnel"],
          c: 1, x: "Être payé vite par ses clients et payer ses fournisseurs plus tard libère de la trésorerie. L'inverse — stocks lourds et clients lents — l'étouffe." },

        /* ---- Économie & business ---- */
        { cat: "eco", q: "Sur un marché, si la demande augmente et l'offre reste stable, le prix a tendance à…",
          a: ["Baisser", "Augmenter", "Rester fixe", "Disparaître"],
          c: 1, x: "Plus d'acheteurs pour la même quantité de biens : la concurrence entre acheteurs pousse le prix vers le haut, jusqu'à un nouvel équilibre." },
        { cat: "eco", q: "L'inflation, c'est…",
          a: ["La hausse du chômage", "La hausse générale et durable des prix", "La baisse de la monnaie seulement face au dollar", "L'augmentation des impôts"],
          c: 1, x: "Quand les prix montent de façon générale, chaque dollar achète moins de choses : le pouvoir d'achat diminue. Les banques centrales visent souvent autour de 2 % par an." },
        { cat: "eco", q: "Le PIB (produit intérieur brut) mesure…",
          a: ["La dette d'un pays", "La valeur de tous les biens et services produits dans un pays sur une période", "Les exportations seulement", "Le revenu de l'État"],
          c: 1, x: "Le PIB additionne la valeur ajoutée créée sur un territoire pendant une période. Sa croissance indique si l'économie produit davantage que la période précédente." },
        { cat: "eco", q: "Quelle est la différence entre une action et une obligation ?",
          a: ["Aucune, ce sont deux noms pour la même chose", "L'action est une part de propriété, l'obligation est un prêt", "L'obligation est toujours plus risquée", "L'action est émise par l'État, l'obligation par les entreprises"],
          c: 1, x: "L'actionnaire devient copropriétaire et touche des dividendes variables ; le détenteur d'obligation prête de l'argent et reçoit des intérêts prévus à l'avance." },
        { cat: "eco", q: "Un dividende, c'est…",
          a: ["Un impôt sur les sociétés", "La part du bénéfice versée aux actionnaires", "Le salaire du directeur", "Une amende de la bourse"],
          c: 1, x: "Après impôts et décisions d'investissement, l'entreprise peut distribuer une partie de son bénéfice aux actionnaires : c'est le dividende." },
        { cat: "eco", q: "Le coût d'opportunité d'un choix, c'est…",
          a: ["Le prix payé en argent", "La valeur de la meilleure alternative à laquelle on renonce", "Le coût de la publicité", "Les frais bancaires"],
          c: 1, x: "Choisir, c'est renoncer : étudier à temps plein, c'est renoncer au salaire qu'on aurait gagné. Le vrai coût d'un choix inclut ce qu'on abandonne." },
        { cat: "eco", q: "Une entreprise en situation de monopole…",
          a: ["Subit le prix du marché", "Est seule vendeuse et peut fixer son prix plus librement", "Ne fait jamais de bénéfice", "Est forcément publique"],
          c: 1, x: "Sans concurrent direct, le monopoleur a un pouvoir de marché : il choisit un couple prix-quantité plus favorable pour lui, ce que les autorités de la concurrence surveillent." },
        { cat: "eco", q: "La « main invisible » d'Adam Smith décrit…",
          a: ["L'intervention de l'État dans l'économie", "Comment l'intérêt personnel peut, via le marché, servir l'intérêt général", "Les fraudes comptables invisibles", "Le travail non déclaré"],
          c: 1, x: "Pour Smith, en poursuivant leur propre intérêt dans un marché concurrentiel, individus et entreprises contribuent sans le vouloir à l'efficacité collective." },
        { cat: "eco", q: "Quand une banque centrale relève ses taux d'intérêt, l'effet recherché est généralement de…",
          a: ["Stimuler l'inflation", "Rendre le crédit plus cher pour freiner l'inflation", "Augmenter la masse monétaire", "Faire baisser le chômage immédiatement"],
          c: 1, x: "Un crédit plus cher freine la consommation et l'investissement, ce qui calme la demande et donc la hausse des prix. L'effet secondaire : la croissance ralentit aussi." },
        { cat: "eco", q: "Le chiffre d'affaires d'une entreprise représente…",
          a: ["Son bénéfice après impôts", "Le total de ses ventes sur une période", "Sa trésorerie disponible", "La valeur de son stock"],
          c: 1, x: "Le chiffre d'affaires (CA) = quantités vendues × prix de vente, hors taxes. Ce n'est pas le bénéfice : il faut encore enlever toutes les charges." }
      ]
    },
    en: {
      cats: { compta: "Accounting", finance: "Finance", eco: "Economics & business", mix: "All mixed" },
      fbGood: "Correct!",
      fbTimeout: "Time is up! The correct answer was: ",
      fbWrong: "Not quite. The correct answer was: ",
      ptsWord: "points",
      next: "Next question",
      seeResult: "See my result",
      bestLine: "Best score: ",
      recapLabel: "Correct answer: ",
      detailScore: " Score: ",
      detailStreak: " · Best streak: ×",
      detailCat: " · Category: ",
      verdicts: [
        [10, "Flawless, chief financial officer!", "You have mastered the concepts like a pro. Accounting and finance hold no more secrets for you."],
        [8, "Excellent, a manager's mindset!", "Very solid foundations. A little more work on the questions you missed and it is a perfect score."],
        [6, "A good balance sheet, on the way up.", "The fundamentals are there. Reread the explanations for the missed questions below, they are what makes the difference."],
        [4, "A mixed balance sheet.", "Some concepts are in place, others call for a return to the basics. The explanations under each question are your revision plan."],
        [0, "A loss-making year… but recoverable!", "Every expert started with these basics. Read the explanations carefully and play again: progress is fast once you understand the why."]
      ],
      bank:
[
        /* ---- General accounting ---- */
        { cat: "compta", q: "What is the fundamental accounting equation of the balance sheet?",
          a: ["Assets = Liabilities + Equity", "Assets = Revenue − Expenses", "Assets = Cash + Inventory", "Liabilities = Assets + Net income"],
          c: 0, x: "The balance sheet is a balance: everything the business owns (assets) is financed either by debts (liabilities) or by the owners' contributions and earnings (equity)." },
        { cat: "compta", q: "In double entry bookkeeping, an increase in an asset account is recorded…",
          a: ["As a credit", "As a debit", "On the balance sheet only", "In the sales journal"],
          c: 1, x: "Asset accounts increase on the debit side and decrease on the credit side. It is the reverse for liability and revenue accounts." },
        { cat: "compta", q: "Which of these items appears on the ASSETS side of the balance sheet?",
          a: ["Supplier debts", "Share capital", "Customer receivables", "Bank loans"],
          c: 2, x: "Customer receivables are amounts customers owe the business: they are an asset. Debts, capital and loans sit on the liabilities side." },
        { cat: "compta", q: "What is the purpose of depreciating a machine?",
          a: ["To increase its value every year", "To spread its cost over its useful life", "To pay for its maintenance", "To calculate VAT"],
          c: 1, x: "Depreciation records the loss of value of an asset over time and use, by spreading its purchase price as an expense over several periods." },
        { cat: "compta", q: "The income statement presents…",
          a: ["The business's net worth at a given date", "The revenue and expenses of a period", "Bank movements only", "Employee salaries"],
          c: 1, x: "The income statement tells the story of a period's activity (a fiscal year): revenue minus expenses equals profit or loss. The balance sheet, by contrast, photographs net worth at a date." },
        { cat: "compta", q: "A business buys merchandise for $1,000 before tax, with 5% VAT. What can it recover?",
          a: ["Nothing, VAT is a final expense", "The $50 of VAT, it is deductible VAT", "The full $1,000", "The VAT only if it resells in the same month"],
          c: 1, x: "VAT paid on purchases is deductible: the business recovers it by subtracting it from the VAT it collects on its sales. Only the final consumer truly bears VAT." },
        { cat: "compta", q: "In the French chart of accounts, expense accounts start with the digit…",
          a: ["1", "4", "6", "7"],
          c: 2, x: "Class 6 = expenses, class 7 = revenue, class 1 = capital, class 2 = fixed assets, class 5 = financial accounts (including 512 Bank)." },
        { cat: "compta", q: "The net result of a fiscal year is calculated as:",
          a: ["Total assets − total liabilities", "Revenue − Expenses", "Sales − Closing inventory", "Closing cash − Opening cash"],
          c: 1, x: "Revenue minus expenses: a positive balance is a profit, a negative one a loss. This result is then added to equity on the balance sheet." },
        { cat: "compta", q: "What is the general ledger?",
          a: ["The book listing the customers", "All of the business's accounts with their movements", "The register of general meetings", "The cash book only"],
          c: 1, x: "The journal records transactions in chronological order; the general ledger reclassifies them account by account. The trial balance then checks that total debits equal total credits." },
        { cat: "compta", q: "A sales invoice of $2,400 tax included (20% VAT included) corresponds to revenue before tax of…",
          a: ["$2,400", "$2,000", "$1,920", "$2,880"],
          c: 1, x: "Tax included = before tax × 1.20. So before tax = 2,400 / 1.20 = $2,000. Revenue is always recorded net of tax; the $400 of VAT is collected for the government." },
        { cat: "compta", q: "Unsold merchandise inventory at closing appears…",
          a: ["As an expense in the income statement only", "On the assets side of the balance sheet", "On the liabilities side, as a debt", "Nowhere, it is lost"],
          c: 1, x: "What is not sold remains an asset of the business: it appears on the assets side of the balance sheet, and its change adjusts the purchases consumed in the income statement." },
        { cat: "compta", q: "A provision for risk (for example a lawsuit) is used to…",
          a: ["Hide profit", "Record a probable expense before it occurs", "Increase cash", "Replace insurance"],
          c: 1, x: "Out of prudence, we record today the expense of a probable and measurable risk, even if the payment will only happen later." },

        /* ---- Finance ---- */
        { cat: "finance", q: "The break even point is…",
          a: ["The revenue where profit is at its maximum", "The revenue where the result is exactly zero", "The ideal inventory level", "The lowest price on the market"],
          c: 1, x: "At the break even point, the contribution margin covers exactly the fixed costs: below it you lose money, above it you earn money." },
        { cat: "finance", q: "A business sells a product for $50, which costs it $30 in variable cost. Its unit contribution margin is…",
          a: ["$50", "$30", "$20", "$80"],
          c: 2, x: "Contribution margin = selling price − variable cost = 50 − 30 = $20. This margin is what pays the fixed costs, then generates profit." },
        { cat: "finance", q: "Working capital requirement (WCR) increases when…",
          a: ["Customers pay cash", "Inventory swells and customers pay slowly", "Suppliers are paid late", "Sales decrease"],
          c: 1, x: "WCR is the money tied up in the operating cycle: the higher the inventory and the later customers pay, the more cash is needed to keep the activity running." },
        { cat: "finance", q: "You invest $1,000 at 10% compound interest. After 2 years, you have about…",
          a: ["$1,200", "$1,210", "$1,100", "$1,020"],
          c: 1, x: "Year 1: 1,000 × 1.10 = $1,100. Year 2: interest also earns interest: 1,100 × 1.10 = $1,210. That is the power of compound interest." },
        { cat: "finance", q: "The current ratio compares…",
          a: ["Long term debt to equity", "Current assets to current liabilities", "Profit to revenue", "Cash to salaries"],
          c: 1, x: "Current assets / current liabilities: above 1, the business can theoretically pay its short term debts with what it owns in the short term." },
        { cat: "finance", q: "A project's NPV (net present value) is positive. This means that…",
          a: ["The project costs more than it returns", "The project creates value at the chosen discount rate", "The project is risk free", "The project must be financed by a loan"],
          c: 1, x: "A positive NPV means the project's future cash flows, brought back to today's dollars, exceed the initial investment: the project makes the business richer." },
        { cat: "finance", q: "A very profitable business can still go bankrupt if…",
          a: ["It has too much equity", "Its cash is dry because its customers pay too late", "Its profit increases", "It pays its taxes"],
          c: 1, x: "Profit is not cash. If the money is stuck in receivables and inventory, the business can no longer meet its payments: that is bankruptcy through lack of liquidity." },
        { cat: "finance", q: "Financial leverage is…",
          a: ["Borrowing to invest and amplify the return on equity", "Negotiating purchase prices", "Reducing fixed costs", "Selling fixed assets"],
          c: 0, x: "If the investment returns more than the cost of the loan, debt amplifies the return on equity. But it also amplifies losses if things go wrong." },
        { cat: "finance", q: "The net margin rate is calculated as…",
          a: ["Net income / Revenue", "Revenue / Net income", "Net income / Total assets", "Expenses / Revenue"],
          c: 0, x: "The net margin tells how much profit remains for each dollar sold. $8 of net income on $100 of sales = an 8% net margin." },
        { cat: "finance", q: "To reduce its WCR, a business can…",
          a: ["Give customers longer payment terms", "Negotiate longer terms with its suppliers", "Increase its safety stock", "Hire more staff"],
          c: 1, x: "Being paid quickly by customers and paying suppliers later frees up cash. The reverse, heavy inventory and slow customers, chokes it." },

        /* ---- Economics & business ---- */
        { cat: "eco", q: "In a market, if demand increases and supply stays stable, the price tends to…",
          a: ["Fall", "Rise", "Stay fixed", "Disappear"],
          c: 1, x: "More buyers for the same quantity of goods: competition between buyers pushes the price up, until a new equilibrium." },
        { cat: "eco", q: "Inflation is…",
          a: ["Rising unemployment", "A general and lasting rise in prices", "A fall of the currency against the dollar only", "An increase in taxes"],
          c: 1, x: "When prices rise across the board, every dollar buys less: purchasing power decreases. Central banks often target around 2% per year." },
        { cat: "eco", q: "GDP (gross domestic product) measures…",
          a: ["A country's debt", "The value of all goods and services produced in a country over a period", "Exports only", "Government revenue"],
          c: 1, x: "GDP adds up the value added created within a territory over a period. Its growth shows whether the economy is producing more than in the previous period." },
        { cat: "eco", q: "What is the difference between a share and a bond?",
          a: ["None, they are two names for the same thing", "A share is a piece of ownership, a bond is a loan", "A bond is always riskier", "A share is issued by the government, a bond by businesses"],
          c: 1, x: "The shareholder becomes a co-owner and receives variable dividends; the bondholder lends money and receives interest set in advance." },
        { cat: "eco", q: "A dividend is…",
          a: ["A corporate tax", "The share of profit paid out to shareholders", "The director's salary", "A stock market fine"],
          c: 1, x: "After taxes and investment decisions, the business can distribute part of its profit to shareholders: that is the dividend." },
        { cat: "eco", q: "The opportunity cost of a choice is…",
          a: ["The price paid in money", "The value of the best alternative given up", "The cost of advertising", "Bank fees"],
          c: 1, x: "To choose is to give up: studying full time means giving up the salary you could have earned. The true cost of a choice includes what you abandon." },
        { cat: "eco", q: "A business in a monopoly position…",
          a: ["Takes the market price", "Is the only seller and can set its price more freely", "Never makes a profit", "Is necessarily public"],
          c: 1, x: "Without a direct competitor, the monopolist has market power: it chooses a price and quantity combination more favourable to itself, which competition authorities watch closely." },
        { cat: "eco", q: "Adam Smith's invisible hand describes…",
          a: ["Government intervention in the economy", "How self interest can, through the market, serve the general interest", "Invisible accounting fraud", "Undeclared work"],
          c: 1, x: "For Smith, by pursuing their own interest in a competitive market, individuals and businesses contribute, without intending to, to collective efficiency." },
        { cat: "eco", q: "When a central bank raises its interest rates, the intended effect is generally to…",
          a: ["Stimulate inflation", "Make credit more expensive to slow inflation", "Increase the money supply", "Lower unemployment immediately"],
          c: 1, x: "More expensive credit slows consumption and investment, which calms demand and therefore price increases. The side effect: growth slows too." },
        { cat: "eco", q: "A business's revenue represents…",
          a: ["Its profit after tax", "The total of its sales over a period", "Its available cash", "The value of its inventory"],
          c: 1, x: "Revenue = quantities sold × selling price, net of tax. It is not profit: all the expenses still have to be subtracted." }
      ]
    }
  };

  function t() { return T[lang]; }
  function entry(item) { return T[lang].bank[item.bank]; }

  var $ = function (id) { return document.getElementById(id); };
  var state = {
    cat: "mix", deck: [], idx: 0, score: 0, streak: 0, bestStreak: 0,
    correct: 0, results: [], timer: null, timeLeft: 0, locked: false,
    chosen: null, pts: 0, best: 0, screen: "start"
  };

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  function show(screen) {
    state.screen = screen;
    $("quizStart").classList.toggle("quiz-hidden", screen !== "start");
    $("quizGame").classList.toggle("quiz-hidden", screen !== "game");
    $("quizEnd").classList.toggle("quiz-hidden", screen !== "end");
  }

  /* ---- Category picker ---- */
  $("quizCats").addEventListener("click", function (e) {
    var btn = e.target.closest(".quiz-cat");
    if (!btn) return;
    state.cat = btn.getAttribute("data-cat");
    var all = $("quizCats").querySelectorAll(".quiz-cat");
    for (var i = 0; i < all.length; i++) {
      all[i].setAttribute("aria-pressed", all[i] === btn ? "true" : "false");
    }
  });

  function buildDeck() {
    var bank = T.fr.bank;
    var pool = [];
    for (var i = 0; i < bank.length; i++) {
      if (state.cat === "mix" || bank[i].cat === state.cat) pool.push(i);
    }
    pool = shuffle(pool).slice(0, GAME_LEN);
    return pool.map(function (bi) {
      var order = shuffle([0, 1, 2, 3]);
      return {
        bank: bi, cat: bank[bi].cat,
        options: order,
        correct: order.indexOf(bank[bi].c)
      };
    });
  }

  function startGame() {
    state.deck = buildDeck();
    state.idx = 0; state.score = 0; state.streak = 0; state.bestStreak = 0;
    state.correct = 0; state.results = [];
    show("game");
    paintCells();
    nextQuestion();
  }

  function paintCells() {
    var html = "";
    for (var i = 0; i < state.deck.length; i++) {
      var cls = "";
      if (state.results[i] === true) cls = "good";
      else if (state.results[i] === false) cls = "bad";
      else if (i === state.idx && !state.locked) cls = "now";
      else if (i < state.idx) cls = "done";
      html += '<i class="' + cls + '"></i>';
    }
    $("quizCells").innerHTML = html;
  }

  function updateHud() {
    $("quizHudQ").textContent = Math.min(state.idx + 1, GAME_LEN) + " / " + GAME_LEN;
    $("quizHudScore").textContent = state.score;
    $("quizHudStreak").textContent = "×" + state.streak;
    $("quizHudTime").textContent = Math.max(0, Math.ceil(state.timeLeft)) + " s";
  }

  function stopTimer() {
    if (state.timer) { clearInterval(state.timer); state.timer = null; }
  }

  function paintQuestion() {
    var item = state.deck[state.idx];
    var e = entry(item);
    $("quizQCat").textContent = t().cats[item.cat];
    $("quizQText").textContent = e.q;
    var letters = ["A", "B", "C", "D"];
    var wrap = $("quizAnswers");
    wrap.innerHTML = "";
    item.options.forEach(function (aIdx, i) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quiz-answer";
      btn.setAttribute("data-i", i);
      var letter = document.createElement("span");
      letter.className = "quiz-letter";
      letter.textContent = letters[i];
      var txt = document.createElement("span");
      txt.textContent = e.a[aIdx];
      btn.appendChild(letter);
      btn.appendChild(txt);
      if (state.locked) {
        btn.disabled = true;
        if (i === item.correct) btn.classList.add("correct");
        else if (i === state.chosen) btn.classList.add("wrong");
        else btn.classList.add("faded");
      }
      wrap.appendChild(btn);
    });
    if (state.locked) {
      paintFeedback();
      $("quizNextRow").classList.remove("quiz-hidden");
    } else {
      $("quizFeedback").classList.add("quiz-hidden");
      $("quizNextRow").classList.add("quiz-hidden");
    }
    updateHud();
    paintCells();
  }

  function paintFeedback() {
    var item = state.deck[state.idx];
    var e = entry(item);
    var good = state.results[state.idx] === true;
    var fb = $("quizFeedback");
    fb.classList.remove("quiz-hidden", "good", "bad");
    fb.classList.add(good ? "good" : "bad");
    fb.innerHTML = "";
    var b = document.createElement("b");
    b.className = "t";
    if (good) {
      b.innerHTML = t().fbGood + " <span class='pts'>+" + state.pts + " " + t().ptsWord + "</span>";
    } else if (state.chosen === -1) {
      b.textContent = t().fbTimeout + e.a[e.c];
    } else {
      b.textContent = t().fbWrong + e.a[e.c];
    }
    fb.appendChild(b);
    fb.appendChild(document.createTextNode(e.x));
    $("quizNextBtn").textContent = state.idx === state.deck.length - 1 ? t().seeResult : t().next;
  }

  function nextQuestion() {
    stopTimer();
    state.locked = false;
    state.chosen = null;
    state.pts = 0;
    paintQuestion();
    state.timeLeft = TIME_PER_Q;
    $("quizTimerbar").classList.remove("low");
    $("quizTimerfill").style.width = "100%";
    updateHud();
    var started = Date.now();
    state.timer = setInterval(function () {
      state.timeLeft = TIME_PER_Q - (Date.now() - started) / 1000;
      var pct = Math.max(0, state.timeLeft / TIME_PER_Q * 100);
      $("quizTimerfill").style.width = pct + "%";
      if (state.timeLeft <= 5) $("quizTimerbar").classList.add("low");
      updateHud();
      if (state.timeLeft <= 0) { answer(-1); }
    }, 100);
  }

  function answer(chosen) {
    if (state.locked) return;
    state.locked = true;
    stopTimer();
    var item = state.deck[state.idx];
    var good = chosen === item.correct;
    var pts = 0;
    if (good) {
      pts = 100 + Math.round(Math.max(0, state.timeLeft) / TIME_PER_Q * 50);
      state.streak += 1;
      if (state.streak >= 3) pts += 25 * (state.streak - 2);
      state.bestStreak = Math.max(state.bestStreak, state.streak);
      state.correct += 1;
    } else {
      state.streak = 0;
    }
    state.score += pts;
    state.pts = pts;
    state.chosen = chosen;
    state.results[state.idx] = good;
    paintQuestion();
  }

  $("quizAnswers").addEventListener("click", function (e) {
    var btn = e.target.closest(".quiz-answer");
    if (!btn || btn.disabled) return;
    answer(parseInt(btn.getAttribute("data-i"), 10));
  });

  $("quizNextBtn").addEventListener("click", function () {
    state.idx += 1;
    if (state.idx >= state.deck.length) endGame();
    else nextQuestion();
  });

  function paintEnd() {
    $("quizFinalNum").textContent = state.correct;
    var pct = state.correct / GAME_LEN;
    var stars = Math.round(pct * 5);
    var sHtml = "";
    for (var i = 0; i < 5; i++) sHtml += '<span class="' + (i < stars ? "on" : "") + '">★</span>';
    $("quizStars").innerHTML = sHtml;
    var v = t().verdicts[t().verdicts.length - 1];
    for (var j = 0; j < t().verdicts.length; j++) {
      if (state.correct >= t().verdicts[j][0]) { v = t().verdicts[j]; break; }
    }
    $("quizVerdict").textContent = v[1];
    $("quizFinalDetail").textContent = v[2] + t().detailScore + state.score + " " + t().ptsWord + t().detailStreak + state.bestStreak + t().detailCat + t().cats[state.cat] + ".";
    var recap = $("quizRecap");
    recap.innerHTML = "";
    state.deck.forEach(function (item, i) {
      var e = entry(item);
      var ok = state.results[i];
      var row = document.createElement("div");
      var mark = document.createElement("span");
      mark.className = "quiz-mark " + (ok ? "ok" : "ko");
      mark.textContent = ok ? "✓" : "✗";
      var body = document.createElement("span");
      var bq = document.createElement("b");
      bq.textContent = e.q;
      body.appendChild(bq);
      body.appendChild(document.createElement("br"));
      body.appendChild(document.createTextNode(t().recapLabel + e.a[e.c]));
      row.appendChild(mark);
      row.appendChild(body);
      recap.appendChild(row);
    });
  }

  function paintBest() {
    if (state.best > 0) {
      $("quizBest").innerHTML = "";
      $("quizBest").appendChild(document.createTextNode(t().bestLine));
      var b = document.createElement("b");
      b.textContent = state.best + " " + t().ptsWord;
      $("quizBest").appendChild(b);
    }
  }

  function endGame() {
    stopTimer();
    show("end");
    paintEnd();
    if (state.score > state.best) {
      state.best = state.score;
      paintBest();
    }
  }

  $("quizStartBtn").addEventListener("click", startGame);
  $("quizAgainBtn").addEventListener("click", startGame);
  $("quizChangeBtn").addEventListener("click", function () { show("start"); });

  /* The site switcher owns the language; follow it (js/chess.js pattern):
     re-render the visible screen in the new language, game untouched. */
  document.querySelectorAll(".lang-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      setTimeout(function () {
        var l = siteLang() === "fr" ? "fr" : "en";
        if (l === lang) return;
        lang = l;
        paintBest();
        if (state.screen === "game") paintQuestion();
        else if (state.screen === "end") paintEnd();
      }, 0);
    });
  });

  show("start");
})();
