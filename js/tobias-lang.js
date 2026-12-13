/* Hubcreate "Tobias" homepage language additions (2026-12).
   Loaded after js/lang.js on index.html only.
   - Plain-text keys are merged into i18nData and applied by lang.js
     through the usual [data-i18n] mechanism (EN / FR pill, localStorage).
   - Rich strings (with <strong>, <em>, <br>) live in tbHtml below and are
     applied through [data-i18n-html], because lang.js sets textContent only.
   Copy source: the approved "Tobias" homepage preview (FR), with its EN
   mirror. One typo fixed vs the preview: "ta validation" (was "ton"). */
(function () {
  if (typeof i18nData === "undefined") return;

  var en = {
    "nav.portfolio": "Projects",
    "tb.nav.cta": "Work with me",
    "tb.hero.role": "Designer & web developer",
    "tb.hero.avail": "Available for new projects",
    "tb.m1": "I create;",
    "tb.m2": "Therefore",
    "tb.m3": "I am",
    "tb.hero.btn1": "See what I've built ↓",
    "tb.hero.btn2": "My prices, no detours",
    "tb.work.label": "01 — Selected work",
    "tb.work.note": "I tell each project the way I lived it: a real problem, a design decision, a result that's live. No decorative portfolio.",
    "tb.f.all": "All",
    "tb.f.web": "Websites",
    "tb.f.branding": "Logos & branding",
    "tb.f.flyers": "Flyers & visuals",
    "tb.tag.web": "Website",
    "tb.tag.live": "Live",
    "tb.tag.progress": "In progress",
    "tb.tag.delivered": "Delivered",
    "tb.tag.deliveredPl": "Delivered",
    "tb.tag.logo": "Logo & branding",
    "tb.tag.logos": "Logos & branding",
    "tb.tag.bilingual": "Bilingual website",
    "tb.tag.studio": "My own studio",
    "tb.tag.print": "Print & social",
    "tb.tag.alberta": "St. Albert, Alberta",
    "tb.tag.immigration": "Immigration · Canada",
    "tb.tag.language": "Language training",
    "tb.tag.media": "Media",
    "tb.tag.logistics": "Logistics",
    "tb.tag.events": "Events · Promos",
    "tb.work.more": "See all 18 projects →",
    "tb.svc.label": "02 — Services",
    "tb.svc.note": "Three crafts, one person. I design the identity, I build the site, I produce the visuals — consistency is guaranteed, because it never changes hands.",
    "tb.svc.a.t": "Websites",
    "tb.svc.a.p": "Fast websites, bilingual when needed, designed phone-first — because that's where your clients see you.",
    "tb.svc.a.1": "Custom showcase website",
    "tb.svc.a.2": "HTML · CSS · JavaScript",
    "tb.svc.a.3": "Booking & forms",
    "tb.svc.a.4": "FR / EN",
    "tb.svc.b.t": "Logos & branding",
    "tb.svc.b.p": "An identity that works in a favicon as well as on a storefront sign, with the rules to use it without distorting it.",
    "tb.svc.b.1": "Logo & variations",
    "tb.svc.b.2": "Colors & typography",
    "tb.svc.b.3": "Brand guidelines",
    "tb.svc.b.4": "Mockups & ready-to-use exports",
    "tb.svc.c.t": "Flyers & visuals",
    "tb.svc.c.p": "Print and social media, in the same visual language as your site and your logo. One brand, the same everywhere.",
    "tb.svc.c.1": "Flyers & posters",
    "tb.svc.c.2": "TikTok & Instagram visuals",
    "tb.svc.c.3": "Video editing · DaVinci Resolve",
    "tb.svc.c.4": "Photoshop · Illustrator · Figma · Affinity",
    "tb.how.1.t": "We talk",
    "tb.how.1.p": "One WhatsApp message is enough. You explain your project; I tell you honestly what it needs — and what it doesn't.",
    "tb.how.2.t": "I propose",
    "tb.how.2.p": "You get a clear quote and a real preview before any production commitment. Nothing goes live without your approval.",
    "tb.how.3.t": "I build",
    "tb.how.3.p": "Design, code, adjustments. You follow the progress and comment on the real version, not on promises.",
    "tb.how.4.t": "I deliver",
    "tb.how.4.p": "Verified launch, files handed over, and follow-up after launch. Your domain stays in your name, on your account.",
    "tb.pr.label": "03 — Pricing",
    "tb.pr.title": "My prices",
    "tb.pr.note": "Displayed, owned, in Canadian dollars. I'd rather lose a client over a clear price than win one over a misunderstanding.",
    "tb.pr.1.name": "Starter",
    "tb.pr.1.sub": "To exist online, properly, starting now.",
    "tb.pr.1.1": "1-page showcase website",
    "tb.pr.1.2": "Custom design, mobile first",
    "tb.pr.1.3": "WhatsApp & email contact",
    "tb.pr.1.4": "Launch included",
    "tb.pr.1.cta": "Start with Starter",
    "tb.pr.2.name": "Pro — most chosen",
    "tb.pr.2.sub": "The complete website for a business that wants to grow.",
    "tb.pr.2.1": "Custom multi-page website",
    "tb.pr.2.2": "Logo or identity refresh",
    "tb.pr.2.3": "Project gallery / portfolio",
    "tb.pr.2.4": "Bilingual FR / EN version",
    "tb.pr.2.5": "Post-launch follow-up",
    "tb.pr.2.cta": "Start with Pro",
    "tb.pr.3.name": "Premium",
    "tb.pr.3.sub": "The complete presence: brand, website and visuals, from one hand.",
    "tb.pr.3.1": "Everything in Pro",
    "tb.pr.3.2": "Complete brand guidelines",
    "tb.pr.3.3": "Launch flyers & visuals",
    "tb.pr.3.4": "Priority support",
    "tb.pr.3.cta": "Start with Premium",
    "tb.pr.note2": "Prices in Canadian dollars (CAD). Clients based in Lomé are quoted separately, in their market — ask me for your quote.",
    "tb.ab.label": "04 — About",
    "tb.fact.1.l": "Education",
    "tb.fact.1.v": "B.Commerce — UCW, Vancouver",
    "tb.fact.2.l": "Also",
    "tb.fact.2.v": "HRM — University of Togo · ICT — Pacific Link College",
    "tb.fact.3.l": "Languages",
    "tb.fact.3.v": "French (native) · English (fluent)",
    "tb.fact.4.l": "Tools",
    "tb.fact.4.v": "Figma · Photoshop · Illustrator · Affinity · DaVinci",
    "tb.fact.5.l": "Code",
    "tb.fact.5.v": "HTML · CSS · JavaScript",
    "tb.ab.more": "Read my full story →",
    "tb.cta.label": "05 — Contact",
    "tb.cta.sub": "One message is enough. Tell me what you want to build; I'll reply with an honest opinion and a clear quote — in French or in English, as you prefer.",
    "tb.cta.wa": "WhatsApp",
    "tb.cta.form": "The project form"
  };

  var fr = {
    "nav.portfolio": "Projets",
    "tb.nav.cta": "Travailler avec moi",
    "tb.hero.role": "Designer & développeur web",
    "tb.hero.avail": "Disponible pour de nouveaux projets",
    "tb.m1": "Je crée,",
    "tb.m2": "Donc",
    "tb.m3": "Je suis",
    "tb.hero.btn1": "Voir ce que j'ai fait ↓",
    "tb.hero.btn2": "Mes prix, sans détour",
    "tb.work.label": "01 — Travail sélectionné",
    "tb.work.note": "Je raconte chaque projet comme je l'ai vécu : un problème réel, une décision de design, un résultat en ligne. Pas de portfolio décoratif.",
    "tb.f.all": "Tout",
    "tb.f.web": "Sites web",
    "tb.f.branding": "Logos & branding",
    "tb.f.flyers": "Flyers & visuels",
    "tb.tag.web": "Site web",
    "tb.tag.live": "En ligne",
    "tb.tag.progress": "En cours",
    "tb.tag.delivered": "Livré",
    "tb.tag.deliveredPl": "Livrés",
    "tb.tag.logo": "Logo & branding",
    "tb.tag.logos": "Logos & branding",
    "tb.tag.bilingual": "Site web bilingue",
    "tb.tag.studio": "Mon propre studio",
    "tb.tag.print": "Print & social",
    "tb.tag.alberta": "St. Albert, Alberta",
    "tb.tag.immigration": "Immigration · Canada",
    "tb.tag.language": "Formation linguistique",
    "tb.tag.media": "Média",
    "tb.tag.logistics": "Logistique",
    "tb.tag.events": "Événements · Promos",
    "tb.work.more": "Voir les 18 projets →",
    "tb.svc.label": "02 — Services",
    "tb.svc.note": "Trois métiers, une seule personne. Je dessine l'identité, je construis le site, je produis les visuels — la cohérence est garantie, parce qu'elle ne passe pas d'une main à l'autre.",
    "tb.svc.a.t": "Sites web",
    "tb.svc.a.p": "Des sites rapides, bilingues si besoin, pensés d'abord pour le téléphone — parce que c'est là que tes clients te voient.",
    "tb.svc.a.1": "Site vitrine sur mesure",
    "tb.svc.a.2": "HTML · CSS · JavaScript",
    "tb.svc.a.3": "Réservation & formulaires",
    "tb.svc.a.4": "FR / EN",
    "tb.svc.b.t": "Logos & branding",
    "tb.svc.b.p": "Une identité qui tient dans un favicon comme sur une enseigne, avec les règles pour l'utiliser sans la déformer.",
    "tb.svc.b.1": "Logo & déclinaisons",
    "tb.svc.b.2": "Couleurs & typographie",
    "tb.svc.b.3": "Charte graphique",
    "tb.svc.b.4": "Mockups & exports prêts à l'emploi",
    "tb.svc.c.t": "Flyers & visuels",
    "tb.svc.c.p": "Print et réseaux sociaux, dans la même langue visuelle que ton site et ton logo. Une marque, partout pareille.",
    "tb.svc.c.1": "Flyers & affiches",
    "tb.svc.c.2": "Visuels TikTok / Instagram",
    "tb.svc.c.3": "Montage vidéo · DaVinci Resolve",
    "tb.svc.c.4": "Photoshop · Illustrator · Figma · Affinity",
    "tb.how.1.t": "On parle",
    "tb.how.1.p": "Un message WhatsApp suffit. Tu m'expliques ton projet, je te dis franchement ce qu'il faut — et ce qu'il ne faut pas.",
    "tb.how.2.t": "Je propose",
    "tb.how.2.p": "Tu reçois un devis clair et un aperçu réel avant tout engagement de production. Rien ne part en ligne sans ta validation.",
    "tb.how.3.t": "Je construis",
    "tb.how.3.p": "Design, code, ajustements. Tu suis l'avancement et tu commentes la version réelle, pas des promesses.",
    "tb.how.4.t": "Je livre",
    "tb.how.4.p": "Mise en ligne vérifiée, fichiers remis, et un suivi après le lancement. Ton domaine reste à ton nom, sur ton compte.",
    "tb.pr.label": "03 — Prix",
    "tb.pr.title": "Mes prix",
    "tb.pr.note": "Affichés, assumés, en dollars canadiens. Je préfère perdre un client sur un prix clair que le gagner sur un malentendu.",
    "tb.pr.1.name": "Starter",
    "tb.pr.1.sub": "Pour exister en ligne proprement, dès maintenant.",
    "tb.pr.1.1": "Site vitrine 1 page",
    "tb.pr.1.2": "Design sur mesure, mobile d'abord",
    "tb.pr.1.3": "Contact WhatsApp & courriel",
    "tb.pr.1.4": "Mise en ligne incluse",
    "tb.pr.1.cta": "Commencer avec Starter",
    "tb.pr.2.name": "Pro — le plus choisi",
    "tb.pr.2.sub": "Le site complet d'une entreprise qui veut grandir.",
    "tb.pr.2.1": "Site multi-pages sur mesure",
    "tb.pr.2.2": "Logo ou refonte d'identité",
    "tb.pr.2.3": "Galerie projets / portfolio",
    "tb.pr.2.4": "Version bilingue FR / EN",
    "tb.pr.2.5": "Suivi après lancement",
    "tb.pr.2.cta": "Commencer avec Pro",
    "tb.pr.3.name": "Premium",
    "tb.pr.3.sub": "La présence complète : marque, site et visuels, d'une seule main.",
    "tb.pr.3.1": "Tout le pack Pro",
    "tb.pr.3.2": "Charte graphique complète",
    "tb.pr.3.3": "Flyers & visuels de lancement",
    "tb.pr.3.4": "Accompagnement prioritaire",
    "tb.pr.3.cta": "Commencer avec Premium",
    "tb.pr.note2": "Prix en dollars canadiens (CAD). Les clients basés à Lomé sont devisés séparément, dans leur marché — demande-moi ton devis.",
    "tb.ab.label": "04 — À propos",
    "tb.fact.1.l": "Formation",
    "tb.fact.1.v": "B.Commerce — UCW, Vancouver",
    "tb.fact.2.l": "Aussi",
    "tb.fact.2.v": "GRH — Université du Togo · ICT — Pacific Link College",
    "tb.fact.3.l": "Langues",
    "tb.fact.3.v": "Français (natif) · English (fluent)",
    "tb.fact.4.l": "Outils",
    "tb.fact.4.v": "Figma · Photoshop · Illustrator · Affinity · DaVinci",
    "tb.fact.5.l": "Code",
    "tb.fact.5.v": "HTML · CSS · JavaScript",
    "tb.ab.more": "Lire mon histoire complète →",
    "tb.cta.label": "05 — Contact",
    "tb.cta.sub": "Un message suffit. Dis-moi ce que tu veux construire, je te réponds avec un avis franc et un devis clair — en français ou en anglais, comme tu préfères.",
    "tb.cta.wa": "WhatsApp",
    "tb.cta.form": "Le formulaire de projet"
  };

  var tbHtml = {
    en: {
      "tb.hero.lead": "I'm Hubert. I don't sell “services”. I build brands and websites people <em>remember</em> — for businesses and organizations that want to be taken seriously.",
      "tb.hero.side1": "<strong>Hubcreate is me.</strong> Not an anonymous agency, not an invisible subcontractor. When you work with Hubcreate, you talk directly to the person who designs, codes and delivers.",
      "tb.hero.side2": "Based in Vancouver, I work remotely with clients in Canada and Africa — most of our exchanges happen on WhatsApp, simply and directly.",
      "tb.stat.1": "Projects delivered<br>Websites · Logos · Visuals",
      "tb.stat.2": "Languages<br>French · English",
      "tb.stat.3": "Remote<br>Vancouver → the world",
      "tb.stat.4": "Person to talk to<br>Me, from start to finish",
      "tb.work.title": "What I've<br>built",
      "tb.w1": "I built the website of Nkechi, a massage therapist, so her clients book without calling her: <strong>integrated Jane App booking, her real photos, her business card as the logo</strong>. She takes care of her clients; the site takes care of the rest.",
      "tb.w2": "An immigration firm needs one thing: <strong>trust, from the first second</strong>. I delivered a clear, institutional website, worthy of an accredited consultant.",
      "tb.w3": "I rebuilt the website of my brother-in-law's institute from the ground up: <strong>a clear offer, a simple enrolment path</strong>, and an image that makes you want to learn.",
      "tb.w4": "My brother's project. I'm building ACTUEL's web presence while he prepares the content — <strong>structure first, the rest follows</strong>. That's how I work: we move forward, we don't stall.",
      "tb.w5": "A <strong>bilingual FR/EN website, four pages and an FAQ</strong>, in a “night radar” direction I proposed and the client chose. Logistics, presented as a precision trade.",
      "tb.w6": "I treat my own site like my first client: <strong>I redesign it when a better idea comes</strong>, I test, and I only push to production once it's validated. What you see here is my quality bar.",
      "tb.w7": "An approved logo, a <strong>complete export package</strong> sent to the client, and a case-study page telling the story behind the mark. A logo is only worth what it lets you build next.",
      "tb.w8": "Three identities, three different characters. <strong>I don't recycle a house style</strong>: every brand starts from its market, its audience, its ambition.",
      "tb.w9": "Visuals designed to be read in two seconds on a phone: <strong>one message, one hierarchy, one call to action</strong>. The rest is decoration — and I skip it.",
      "tb.svc.title": "What<br>I do",
      "tb.pr.intro": "You know what it costs <em>before</em> you write to me. That's deliberate.",
      "tb.pr.1.amount": "<small>from</small> $129.99",
      "tb.pr.2.amount": "<small>from</small> $499",
      "tb.pr.3.amount": "<small>from</small> $1,499.99",
      "tb.ab.title": "The man<br>behind the name",
      "tb.ab.big": "My name is <span class=\"o\">Hubert Djobokou</span>. Togolese, based in Vancouver, a designer by obsession and a business graduate by training.",
      "tb.ab.p1": "I learned design as a trade of impact: <strong>good visuals sell, bad ones create doubt</strong>. My Bachelor of Commerce (University Canada West) taught me to think in results; my years in the field taught me to think in real clients.",
      "tb.ab.p2": "Hubcreate was born from a simple observation: the businesses and organizations I serve deserve the same visual quality as the big brands — <strong>without a big agency's prices or timelines</strong>.",
      "tb.ab.p3": "My mascot carries the same name as the studio: <strong>Hubcreate</strong>. One brand, one person behind it. That's my signature.",
      "tb.cta.huge": "Let's talk about<br>your project ↗"
    },
    fr: {
      "tb.hero.lead": "Je suis Hubert. Je ne vends pas des « prestations ». Je construis des marques et des sites que les gens <em>retiennent</em> — pour des entreprises et des organisations qui veulent être prises au sérieux.",
      "tb.hero.side1": "<strong>Hubcreate, c'est moi.</strong> Pas une agence anonyme, pas un sous-traitant invisible. Quand tu travailles avec Hubcreate, tu parles directement à la personne qui dessine, qui code et qui livre.",
      "tb.hero.side2": "Basé à Vancouver, je travaille à distance avec des clients au Canada et en Afrique — la plupart de nos échanges se font sur WhatsApp, simplement et sans détour.",
      "tb.stat.1": "Projets livrés<br>Sites · Logos · Visuels",
      "tb.stat.2": "Langues<br>Français · English",
      "tb.stat.3": "À distance<br>Vancouver → le monde",
      "tb.stat.4": "Interlocuteur<br>Moi, du début à la fin",
      "tb.work.title": "Ce que j'ai<br>construit",
      "tb.w1": "J'ai construit le site de Nkechi, massothérapeute, pour que ses clientes réservent sans l'appeler : <strong>réservation Jane App intégrée, ses vraies photos, sa carte en logo</strong>. Elle s'occupe de ses clientes, le site s'occupe du reste.",
      "tb.w2": "Un cabinet d'immigration a besoin d'une chose : <strong>la confiance, dès la première seconde</strong>. J'ai livré un site clair et institutionnel, à la hauteur d'un consultant accrédité.",
      "tb.w3": "J'ai refait le site de l'institut de mon beau-frère de fond en comble : <strong>une offre lisible, un parcours d'inscription simple</strong>, et une image qui donne envie d'apprendre.",
      "tb.w4": "Le projet de mon frère. Je construis la présence web d'ACTUEL pendant qu'il prépare le contenu — <strong>la structure d'abord, le reste suit</strong>. C'est comme ça que je travaille : on avance, on ne bloque pas.",
      "tb.w5": "Un site <strong>bilingue FR/EN, quatre pages et une FAQ</strong>, dans une direction « radar de nuit » que j'ai proposée et que le client a choisie. La logistique, présentée comme un métier de précision.",
      "tb.w6": "Mon site, je le traite comme mon premier client : <strong>je le redesigne quand une meilleure idée arrive</strong>, je teste, je pousse en production seulement quand c'est validé. Ce que tu vois ici, c'est ma barre de qualité.",
      "tb.w7": "Un logo approuvé, un <strong>package d'export complet</strong> envoyé au client, et une page étude de cas pour raconter les choix derrière le signe. Un logo ne vaut que par ce qu'il permet de construire ensuite.",
      "tb.w8": "Trois identités, trois caractères différents. <strong>Je ne recycle pas un style maison</strong> : chaque marque repart de son marché, de son public, de son ambition.",
      "tb.w9": "Des visuels pensés pour être lus en deux secondes sur un téléphone : <strong>une info, une hiérarchie, un appel à l'action</strong>. Le reste, c'est de la décoration — et je m'en passe.",
      "tb.svc.title": "Ce que<br>je fais",
      "tb.pr.intro": "Tu sais combien ça coûte <em>avant</em> de m'écrire. C'est volontaire.",
      "tb.pr.1.amount": "<small>dès</small> 129,99 $",
      "tb.pr.2.amount": "<small>dès</small> 499 $",
      "tb.pr.3.amount": "<small>dès</small> 1 499,99 $",
      "tb.ab.title": "L'homme<br>derrière le nom",
      "tb.ab.big": "Je m'appelle <span class=\"o\">Hubert Djobokou</span>. Togolais, installé à Vancouver, designer par obsession et commerçant par formation.",
      "tb.ab.p1": "J'ai appris le design comme un métier d'impact : <strong>un bon visuel fait vendre, un mauvais fait douter</strong>. Mon baccalauréat en commerce (University Canada West) m'a appris à penser en résultats; mes années de terrain, à penser en clients réels.",
      "tb.ab.p2": "Hubcreate est né d'un constat simple : les entreprises et organisations que je sers méritent la même qualité visuelle que les grandes marques — <strong>sans les prix ni les délais d'une grosse agence</strong>.",
      "tb.ab.p3": "Ma mascotte porte le même nom que le studio : <strong>Hubcreate</strong>. Une seule marque, une seule personne derrière. C'est ma signature.",
      "tb.cta.huge": "Parlons de<br>ton projet ↗"
    }
  };

  Object.keys(en).forEach(function (k) { i18nData.en[k] = en[k]; });
  Object.keys(fr).forEach(function (k) { i18nData.fr[k] = fr[k]; });

  function currentLang() {
    try { return localStorage.getItem("preferred_lang") || "en"; } catch (e) { return "en"; }
  }

  function applyHtml() {
    var dict = tbHtml[currentLang()];
    if (!dict) return;
    document.querySelectorAll("[data-i18n-html]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-html");
      if (dict[key]) el.innerHTML = dict[key];
    });
    var man = document.getElementById("manifesto");
    if (man) man.setAttribute("aria-label", currentLang() === "fr" ? "Je crée, donc je suis" : "I create, therefore I am");
  }

  // lang.js may apply its plain keys before or after this file runs;
  // re-apply both layers so the merged keys are always honoured.
  function applyAll() {
    if (typeof applyTranslations === "function") applyTranslations(currentLang());
    applyHtml();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", applyAll);
  } else {
    applyAll();
  }
  window.addEventListener("load", applyHtml);

  // The pill buttons are wired by lang.js; refresh the rich strings after it.
  document.querySelectorAll(".lang-btn").forEach(function (btn) {
    btn.addEventListener("click", function () { setTimeout(applyHtml, 0); });
  });
})();
