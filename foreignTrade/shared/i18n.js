const LOCALE_KEY = "demoForeign:locale";
const SUPPORTED = ["en", "zh-CN", "es", "fr", "de"];

export const LANGUAGES = [
  { id: "en", label: "English", short: "EN" },
  { id: "zh-CN", label: "简体中文", short: "中文" },
  { id: "es", label: "Español", short: "ES" },
  { id: "fr", label: "Français", short: "FR" },
  { id: "de", label: "Deutsch", short: "DE" },
];

const htmlTitles = {
  havenHeroTitle: {
    en: "Objects for<br /><em>considered</em><br />living.",
    "zh-CN": "为用心生活<br /><em>而作</em><br />的日常器物。",
    es: "Objetos para<br /><em>vivir</em><br />con intención.",
    fr: "Des objets pour<br /><em>vivre</em><br />avec intention.",
    de: "Objekte für<br /><em>bewusstes</em><br />Wohnen.",
  },
  forgeHeroTitle: {
    en: "BUILT FOR<br /><em>REPEAT</em><br />WORK.",
    "zh-CN": "为<br /><em>重复作业</em><br />而生。",
    es: "HECHO PARA<br /><em>TRABAJO</em><br />REPETIDO.",
    fr: "CONÇU POUR<br /><em>LE TRAVAIL</em><br />RÉPÉTÉ.",
    de: "GEBAUT FÜR<br /><em>WIEDERHOLTE</em><br />ARBEIT.",
  },
  kinetiqHeroTitle: {
    en: "Your day,<br /><em>turned up.</em>",
    "zh-CN": "让每一天，<br /><em>更有能量。</em>",
    es: "Tu día,<br /><em>con más energía.</em>",
    fr: "Votre journée,<br /><em>amplifiée.</em>",
    de: "Dein Tag,<br /><em>lauter gedacht.</em>",
  },
};

const dictionary = {
  Home: { "zh-CN": "首页", es: "Inicio", fr: "Accueil", de: "Start" },
  Shop: { "zh-CN": "商店", es: "Tienda", fr: "Boutique", de: "Shop" },
  "Our craft": { "zh-CN": "工艺", es: "Nuestro oficio", fr: "Notre savoir-faire", de: "Handwerk" },
  "Trade programme": { "zh-CN": "批发计划", es: "Programa mayorista", fr: "Programme pro", de: "Großhandel" },
  "My account": { "zh-CN": "我的账户", es: "Mi cuenta", fr: "Mon compte", de: "Mein Konto" },
  Overview: { "zh-CN": "概览", es: "Resumen", fr: "Aperçu", de: "Übersicht" },
  "Tool catalogue": { "zh-CN": "工具目录", es: "Catálogo", fr: "Catalogue", de: "Werkzeugkatalog" },
  "Service hub": { "zh-CN": "服务中心", es: "Servicio", fr: "Service", de: "Service" },
  "Quote builder": { "zh-CN": "报价单", es: "Crear cotización", fr: "Devis", de: "Angebot" },
  Support: { "zh-CN": "支持", es: "Soporte", fr: "Assistance", de: "Support" },
  Audio: { "zh-CN": "音频", es: "Audio", fr: "Audio", de: "Audio" },
  Power: { "zh-CN": "电源", es: "Energía", fr: "Énergie", de: "Energie" },
  Wearables: { "zh-CN": "穿戴设备", es: "Wearables", fr: "Objets connectés", de: "Wearables" },
  "Smart home": { "zh-CN": "智能家居", es: "Hogar inteligente", fr: "Maison connectée", de: "Smart Home" },
  Search: { "zh-CN": "搜索", es: "Buscar", fr: "Rechercher", de: "Suchen" },
  Quote: { "zh-CN": "报价", es: "Cotización", fr: "Devis", de: "Angebot" },
  Bag: { "zh-CN": "购物袋", es: "Bolsa", fr: "Panier", de: "Warenkorb" },
  "View product": { "zh-CN": "查看商品", es: "Ver producto", fr: "Voir le produit", de: "Produkt ansehen" },
  "Add to bag": { "zh-CN": "加入购物袋", es: "Añadir a la bolsa", fr: "Ajouter au panier", de: "In den Warenkorb" },
  "Add to sample board": { "zh-CN": "加入样品板", es: "Añadir a muestras", fr: "Ajouter aux échantillons", de: "Zu Mustern" },
  "Add to comparison": { "zh-CN": "加入对比", es: "Comparar", fr: "Comparer", de: "Vergleichen" },
  "Add to quote": { "zh-CN": "加入报价", es: "Añadir a cotización", fr: "Ajouter au devis", de: "Zum Angebot" },
  "Shop all pieces": { "zh-CN": "查看全部产品", es: "Ver todo", fr: "Voir tous les produits", de: "Alle Produkte" },
  "Shop all products": { "zh-CN": "查看全部商品", es: "Ver todos", fr: "Voir tous les produits", de: "Alle Produkte" },
  "Explore the collection": { "zh-CN": "浏览系列", es: "Explorar colección", fr: "Explorer la collection", de: "Kollektion entdecken" },
  "Apply for trade": { "zh-CN": "申请批发账户", es: "Solicitar cuenta pro", fr: "Demander un compte pro", de: "Gewerbekonto beantragen" },
  "Open a trade account": { "zh-CN": "开立批发账户", es: "Abrir cuenta pro", fr: "Ouvrir un compte pro", de: "Gewerbekonto eröffnen" },
  "Buyer favorites": { "zh-CN": "采购商精选", es: "Favoritos", fr: "Sélection acheteurs", de: "Bestseller" },
  "Pieces that keep selling.": {
    "zh-CN": "持续畅销的经典产品。",
    es: "Piezas que siguen vendiendo.",
    fr: "Des pièces qui se vendent.",
    de: "Stücke, die sich bewähren.",
  },
  "A quieter way to build a collection.": {
    "zh-CN": "用更克制的方式构建产品系列。",
    es: "Una forma más serena de crear una colección.",
    fr: "Une façon plus calme de composer une collection.",
    de: "Eine ruhigere Art, eine Kollektion aufzubauen.",
  },
  "Choose by the work. Not the shelf.": {
    "zh-CN": "按作业需求选择，而不是按货架选择。",
    es: "Elige por el trabajo, no por el estante.",
    fr: "Choisissez selon le travail, pas le rayon.",
    de: "Nach Aufgabe wählen, nicht nach Regal.",
  },
  "Useful by design.": { "zh-CN": "设计，为实用而生。", es: "Útil por diseño.", fr: "Utile par nature.", de: "Nützlich durch Design." },
  "The everyday edit.": { "zh-CN": "日常精选。", es: "Selección diaria.", fr: "La sélection quotidienne.", de: "Der Alltags-Edit." },
  "What does your day need?": {
    "zh-CN": "你的一天需要什么？",
    es: "¿Qué necesita tu día?",
    fr: "De quoi votre journée a-t-elle besoin ?",
    de: "Was braucht dein Tag?",
  },
  "Find your upgrade": { "zh-CN": "找到你的升级装备", es: "Encuentra tu mejora", fr: "Trouvez votre évolution", de: "Finde dein Upgrade" },
  "Shop by category": { "zh-CN": "按分类选购", es: "Comprar por categoría", fr: "Acheter par catégorie", de: "Nach Kategorie" },
  "Shop by routine": { "zh-CN": "按日常场景选购", es: "Comprar por rutina", fr: "Acheter par routine", de: "Nach Alltag" },
  "New": { "zh-CN": "新品", es: "Nuevo", fr: "Nouveau", de: "Neu" },
  "New in": { "zh-CN": "新品上市", es: "Novedades", fr: "Nouveautés", de: "Neuheiten" },
  Bestseller: { "zh-CN": "畅销", es: "Más vendido", fr: "Best-seller", de: "Bestseller" },
  "Low MOQ": { "zh-CN": "低起订量", es: "Pedido mínimo bajo", fr: "Faible MOQ", de: "Niedrige Mindestmenge" },
  "In stock": { "zh-CN": "有库存", es: "En existencias", fr: "En stock", de: "Auf Lager" },
  "Low stock": { "zh-CN": "库存偏低", es: "Poco stock", fr: "Stock faible", de: "Niedriger Bestand" },
  "Free delivery over $120": { "zh-CN": "满 $120 免费配送", es: "Envío gratis desde $120", fr: "Livraison offerte dès $120", de: "Versandkostenfrei ab $120" },
  "30-day returns": { "zh-CN": "30 天退货", es: "Devoluciones en 30 días", fr: "Retours sous 30 jours", de: "30 Tage Rückgabe" },
  "Search products": { "zh-CN": "搜索商品", es: "Buscar productos", fr: "Rechercher des produits", de: "Produkte suchen" },
  "Search tools": { "zh-CN": "搜索工具", es: "Buscar herramientas", fr: "Rechercher des outils", de: "Werkzeuge suchen" },
  "Open account": { "zh-CN": "打开账户", es: "Abrir cuenta", fr: "Ouvrir le compte", de: "Konto öffnen" },
  "Open navigation": { "zh-CN": "打开导航", es: "Abrir navegación", fr: "Ouvrir la navigation", de: "Navigation öffnen" },
  "Open sample board": { "zh-CN": "打开样品板", es: "Abrir tablero de muestras", fr: "Ouvrir les échantillons", de: "Musterliste öffnen" },
  "Sample board": { "zh-CN": "样品板", es: "Tablero de muestras", fr: "Sélection d’échantillons", de: "Musterliste" },
  "Shopping bag": { "zh-CN": "购物袋", es: "Bolsa de compra", fr: "Panier", de: "Warenkorb" },
  "Compare products": { "zh-CN": "商品对比", es: "Comparar productos", fr: "Comparer les produits", de: "Produkte vergleichen" },
  "Compare tools": { "zh-CN": "工具对比", es: "Comparar herramientas", fr: "Comparer les outils", de: "Werkzeuge vergleichen" },
  "Your bag is waiting.": { "zh-CN": "购物袋还是空的。", es: "Tu bolsa te espera.", fr: "Votre panier vous attend.", de: "Dein Warenkorb wartet." },
  Subtotal: { "zh-CN": "小计", es: "Subtotal", fr: "Sous-total", de: "Zwischensumme" },
  "Review bag & checkout": { "zh-CN": "查看购物袋并结算", es: "Revisar y pagar", fr: "Vérifier et payer", de: "Prüfen und bezahlen" },
  Checkout: { "zh-CN": "结算", es: "Pagar", fr: "Paiement", de: "Kasse" },
  "Order confirmed": { "zh-CN": "订单已确认", es: "Pedido confirmado", fr: "Commande confirmée", de: "Bestellung bestätigt" },
  "My devices": { "zh-CN": "我的设备", es: "Mis dispositivos", fr: "Mes appareils", de: "Meine Geräte" },
  "Registered devices": { "zh-CN": "已注册设备", es: "Dispositivos registrados", fr: "Appareils enregistrés", de: "Registrierte Geräte" },
  Wishlist: { "zh-CN": "心愿单", es: "Favoritos", fr: "Favoris", de: "Wunschliste" },
  "Support cases": { "zh-CN": "支持工单", es: "Casos de soporte", fr: "Demandes d’assistance", de: "Supportfälle" },
  Orders: { "zh-CN": "订单", es: "Pedidos", fr: "Commandes", de: "Bestellungen" },
  "Your orders": { "zh-CN": "我的订单", es: "Tus pedidos", fr: "Vos commandes", de: "Deine Bestellungen" },
  "Active orders": { "zh-CN": "进行中订单", es: "Pedidos activos", fr: "Commandes actives", de: "Aktive Bestellungen" },
  "Track order": { "zh-CN": "追踪订单", es: "Seguir pedido", fr: "Suivre la commande", de: "Bestellung verfolgen" },
  "Open support centre": { "zh-CN": "打开支持中心", es: "Abrir soporte", fr: "Ouvrir l’assistance", de: "Support öffnen" },
  "Admin console": { "zh-CN": "管理后台", es: "Panel de gestión", fr: "Administration", de: "Adminbereich" },
  "Open admin console": { "zh-CN": "打开管理后台", es: "Abrir panel de gestión", fr: "Ouvrir l’administration", de: "Adminbereich öffnen" },
  "Three brands · Three buying journeys · Connected client demos": {
    "zh-CN": "三个品牌 · 三条采购路径 · 完整客户演示",
    es: "Tres marcas · Tres recorridos de compra · Demos conectadas",
    fr: "Trois marques · Trois parcours d’achat · Des démos connectées",
    de: "Drei Marken · Drei Kaufwege · Verbundene Demos",
  },
  "Client demo / 2026": { "zh-CN": "客户演示 / 2026", es: "Demo cliente / 2026", fr: "Démo client / 2026", de: "Kundendemo / 2026" },
  "Homeware & lifestyle · B2B / wholesale": {
    "zh-CN": "家居生活 · B2B / 批发",
    es: "Hogar y lifestyle · B2B / mayorista",
    fr: "Maison et lifestyle · B2B / gros",
    de: "Wohnen & Lifestyle · B2B / Großhandel",
  },
  "Professional tools · Distribution / fleet": {
    "zh-CN": "专业工具 · 分销 / 车队",
    es: "Herramientas profesionales · Distribución / flotas",
    fr: "Outils professionnels · Distribution / flottes",
    de: "Profiwerkzeuge · Vertrieb / Flotten",
  },
  "Consumer electronics · DTC / retail": {
    "zh-CN": "消费电子 · DTC / 零售",
    es: "Electrónica · DTC / retail",
    fr: "Électronique · DTC / retail",
    de: "Unterhaltungselektronik · DTC / Handel",
  },
  "Tactile homeware for thoughtful retailers. Curated collections, low-MOQ sampling, project boards and transparent production timelines.": {
    "zh-CN": "为注重品质的零售商提供触感家居。精选系列、低起订量打样、项目样板板和透明生产周期。",
    es: "Artículos de hogar táctiles para minoristas exigentes. Colecciones, muestras de bajo MOQ y plazos transparentes.",
    fr: "Des objets tactiles pour des détaillants exigeants. Collections, échantillons à faible MOQ et délais transparents.",
    de: "Taktile Wohnartikel für anspruchsvolle Händler. Kuratierte Kollektionen, Muster mit niedriger Mindestmenge und transparente Lieferzeiten.",
  },
  "Professional tools built for repeat work. Technical selection, side-by-side comparison, fleet pricing, warranty lookup and service booking.": {
    "zh-CN": "为重复作业打造的专业工具。参数选型、并排对比、车队价格、质保查询和服务预约。",
    es: "Herramientas para trabajo repetido. Selección técnica, comparación, precios de flota y servicio.",
    fr: "Des outils conçus pour le travail répété. Sélection technique, comparaison, tarifs flotte et service.",
    de: "Profiwerkzeuge für wiederholte Arbeit. Technische Auswahl, Vergleich, Flottenpreise und Service.",
  },
  "Everyday technology tuned for real routines. Product discovery, compatibility checks, comparison, bag and checkout, device registration and customer care.": {
    "zh-CN": "为真实日常调校的科技产品。场景选品、兼容检查、产品对比、购物袋、设备注册和客户服务。",
    es: "Tecnología cotidiana para rutinas reales. Descubrimiento, compatibilidad, compra y soporte.",
    fr: "Une technologie pensée pour le quotidien. Découverte, compatibilité, panier et assistance.",
    de: "Alltagstechnik für echte Routinen. Produktsuche, Kompatibilität, Warenkorb und Support.",
  },
  "Sample-led product discovery": { "zh-CN": "以样品为核心的产品探索", es: "Descubrimiento basado en muestras", fr: "Découverte guidée par les échantillons", de: "Musterbasierte Produktsuche" },
  "Wholesale quote workflow": { "zh-CN": "批发报价流程", es: "Flujo de cotización mayorista", fr: "Workflow de devis en gros", de: "Großhandelsangebot" },
  "Project boards & order tracking": { "zh-CN": "项目样板板与订单追踪", es: "Tableros de proyecto y pedidos", fr: "Tableaux projet et commandes", de: "Projektboards & Bestellungen" },
  "Specification-led product search": { "zh-CN": "参数化产品搜索", es: "Búsqueda por especificaciones", fr: "Recherche par caractéristiques", de: "Suche nach Spezifikationen" },
  "Quote builder & kit comparison": { "zh-CN": "报价单与套装对比", es: "Cotización y comparación", fr: "Devis et comparaison", de: "Angebot & Set-Vergleich" },
  "Warranty, service & fleet registry": { "zh-CN": "质保、服务与车队登记", es: "Garantía, servicio y flota", fr: "Garantie, service et flotte", de: "Garantie, Service & Flotte" },
  "Routine-led product finder": { "zh-CN": "按日常场景选品", es: "Buscador por rutina", fr: "Sélection par routine", de: "Produktfinder nach Alltag" },
  "Bag, promo code & checkout": { "zh-CN": "购物袋、优惠码与结算", es: "Bolsa, código y pago", fr: "Panier, code promo et paiement", de: "Warenkorb, Code & Kasse" },
  "Devices, rewards & support": { "zh-CN": "设备、积分与支持", es: "Dispositivos, recompensas y soporte", fr: "Appareils, récompenses et support", de: "Geräte, Prämien & Support" },
  "Enter the homeware storefront": { "zh-CN": "进入家居品牌官网", es: "Entrar en la tienda de hogar", fr: "Entrer dans la boutique maison", de: "Zur Wohnmarke" },
  "Enter the professional tool storefront": { "zh-CN": "进入专业工具官网", es: "Entrar en herramientas", fr: "Entrer dans l’outillage pro", de: "Zum Profiwerkzeug-Shop" },
  "Enter the electronics storefront": { "zh-CN": "进入消费电子官网", es: "Entrar en electrónica", fr: "Entrer dans l’électronique", de: "Zum Elektronik-Shop" },
  "All product data and customer interactions are demonstration-only.": {
    "zh-CN": "所有产品数据和客户交互仅用于演示。",
    es: "Todos los datos y acciones son solo demostrativos.",
    fr: "Toutes les données et interactions sont uniquement des démos.",
    de: "Alle Produktdaten und Interaktionen dienen nur der Demo.",
  },
  "Generated imagery · Local browser data · Responsive client flows": {
    "zh-CN": "生成图片 · 本地浏览器数据 · 响应式客户流程",
    es: "Imágenes generadas · Datos locales · Flujos responsive",
    fr: "Images générées · Données locales · Parcours responsive",
    de: "Generierte Bilder · Lokale Daten · Responsive Abläufe",
  },
  "Open foreign trade admin": { "zh-CN": "打开外贸管理后台", es: "Abrir panel mayorista", fr: "Ouvrir l’administration export", de: "Export-Admin öffnen" },
  "Check compatibility": { "zh-CN": "检查兼容性", es: "Comprobar compatibilidad", fr: "Vérifier la compatibilité", de: "Kompatibilität prüfen" },
  "Register a product": { "zh-CN": "注册产品", es: "Registrar producto", fr: "Enregistrer un produit", de: "Produkt registrieren" },
  "Device registered.": { "zh-CN": "设备已注册。", es: "Dispositivo registrado.", fr: "Appareil enregistré.", de: "Gerät registriert." },
  "Fleet account": { "zh-CN": "车队账户", es: "Cuenta de flota", fr: "Compte flotte", de: "Flottenkonto" },
  "Quotes": { "zh-CN": "报价单", es: "Cotizaciones", fr: "Devis", de: "Angebote" },
  "Service tickets": { "zh-CN": "服务工单", es: "Tickets de servicio", fr: "Tickets service", de: "Service-Tickets" },
  "Warranty": { "zh-CN": "质保", es: "Garantía", fr: "Garantie", de: "Garantie" },
  "Documents": { "zh-CN": "文档", es: "Documentos", fr: "Documents", de: "Dokumente" },
  "Request received": { "zh-CN": "请求已收到", es: "Solicitud recibida", fr: "Demande reçue", de: "Anfrage erhalten" },
  "Trade enquiries": { "zh-CN": "批发咨询", es: "Consultas mayoristas", fr: "Demandes pro", de: "Großhandel" },
  "Wholesale programme": { "zh-CN": "批发合作计划", es: "Programa mayorista", fr: "Programme de gros", de: "Großhandelsprogramm" },
  "Sampling": { "zh-CN": "样品", es: "Muestras", fr: "Échantillons", de: "Muster" },
  "Client account": { "zh-CN": "客户账户", es: "Cuenta cliente", fr: "Compte client", de: "Kundenkonto" },
  "Business email": { "zh-CN": "企业邮箱", es: "Email de empresa", fr: "E-mail professionnel", de: "Geschäftliche E-Mail" },
  "Join the list": { "zh-CN": "订阅", es: "Unirse", fr: "S’inscrire", de: "Anmelden" },
  "Email address": { "zh-CN": "邮箱地址", es: "Correo electrónico", fr: "Adresse e-mail", de: "E-Mail-Adresse" },
  "Add to wishlist": { "zh-CN": "加入心愿单", es: "Añadir a favoritos", fr: "Ajouter aux favoris", de: "Zur Wunschliste" },
  "Remove from wishlist": { "zh-CN": "移出心愿单", es: "Quitar de favoritos", fr: "Retirer des favoris", de: "Von Wunschliste entfernen" },
  "Tabletop": { "zh-CN": "餐桌器皿", es: "Mesa", fr: "Art de la table", de: "Tischkultur" },
  "Textiles": { "zh-CN": "纺织品", es: "Textiles", fr: "Textiles", de: "Textilien" },
  "Storage": { "zh-CN": "收纳", es: "Almacenaje", fr: "Rangement", de: "Aufbewahrung" },
  "Lighting": { "zh-CN": "照明", es: "Iluminación", fr: "Éclairage", de: "Beleuchtung" },
  "Fragrance": { "zh-CN": "香氛", es: "Aroma", fr: "Parfum d’intérieur", de: "Duft" },
  "Power tools": { "zh-CN": "电动工具", es: "Herramientas eléctricas", fr: "Outils électriques", de: "Elektrowerkzeuge" },
  "Hand tools": { "zh-CN": "手动工具", es: "Herramientas manuales", fr: "Outils à main", de: "Handwerkzeuge" },
  "Safety": { "zh-CN": "安全防护", es: "Seguridad", fr: "Sécurité", de: "Sicherheit" },
  "Desk": { "zh-CN": "桌面", es: "Escritorio", fr: "Bureau", de: "Schreibtisch" },
  "Audio": { "zh-CN": "音频", es: "Audio", fr: "Audio", de: "Audio" },
  "Terrace Stoneware Dinner Set": { "zh-CN": "露台炻器餐盘套装", es: "Juego de mesa Terrace", fr: "Set de table Terrace", de: "Terrace Steinzeug-Set" },
  "Moss Organic Serving Bowl": { "zh-CN": "苔绿色有机餐碗", es: "Fuente orgánica Moss", fr: "Plat Moss organique", de: "Moss Servierschale" },
  "Washed Linen Throw": { "zh-CN": "水洗亚麻盖毯", es: "Manta de lino lavado", fr: "Plaid en lin lavé", de: "Gewaschene Leinenwurf" },
  "Clay Cushion Cover": { "zh-CN": "陶土色亚麻抱枕套", es: "Funda de cojín Clay", fr: "Housse Clay", de: "Clay Kissenbezug" },
  "Seagrass Market Basket": { "zh-CN": "海草购物篮", es: "Cesta de mercado", fr: "Panier en jonc de mer", de: "Seegras-Marktkorb" },
  "Smoked Oak Catchall Tray": { "zh-CN": "烟熏橡木收纳盘", es: "Bandeja de roble", fr: "Plateau en chêne fumé", de: "RäucherEichen-Ablage" },
  "Oak & Linen Table Lamp": { "zh-CN": "橡木亚麻台灯", es: "Lámpara Oak & Linen", fr: "Lampe Oak & Linen", de: "Oak & Linen Tischlampe" },
  "Amber Candle No. 04": { "zh-CN": "琥珀香氛蜡烛 04", es: "Vela Amber N.º 04", fr: "Bougie Amber n° 04", de: "Amber Kerze Nr. 04" },
  "620X Brushless Hammer Drill": { "zh-CN": "620X 无刷锤钻", es: "Taladro 620X sin escobillas", fr: "Perceuse 620X sans balais", de: "620X Bürstenloser Hammerbohrer" },
  "450Q Compact Impact Driver": { "zh-CN": "450Q 紧凑型冲击起子", es: "Atornillador 450Q", fr: "Visseuse 450Q", de: "450Q Kompakt-Schlagschrauber" },
  "210-Piece Mechanics Set": { "zh-CN": "210 件汽修工具套装", es: "Set mecánico de 210 piezas", fr: "Set mécanique 210 pièces", de: "210-teiliges Mechaniker-Set" },
  "901 Rolling Tool Chest": { "zh-CN": "901 移动工具柜", es: "Caja móvil 901", fr: "Armoire roulante 901", de: "901 Rollwerkzeugwagen" },
  "SiteDay Essential Safety Kit": { "zh-CN": "SiteDay 基础安全套装", es: "Kit de seguridad SiteDay", fr: "Kit sécurité SiteDay", de: "SiteDay Sicherheits-Set" },
  "Pulse One ANC Headphones": { "zh-CN": "Pulse One 降噪耳机", es: "Auriculares Pulse One ANC", fr: "Casque Pulse One ANC", de: "Pulse One ANC Kopfhörer" },
  "Loop Air Wireless Earbuds": { "zh-CN": "Loop Air 真无线耳机", es: "Auriculares Loop Air", fr: "Écouteurs Loop Air", de: "Loop Air kabellose Ohrhörer" },
  "Orbit Mini Smart Speaker": { "zh-CN": "Orbit Mini 智能音箱", es: "Altavoz Orbit Mini", fr: "Enceinte Orbit Mini", de: "Orbit Mini Smart Speaker" },
  "MagCharge Duo 2-in-1": { "zh-CN": "MagCharge Duo 二合一", es: "MagCharge Duo 2 en 1", fr: "MagCharge Duo 2-en-1", de: "MagCharge Duo 2-in-1" },
  "Arc Watch S2": { "zh-CN": "Arc Watch S2 智能手表", es: "Reloj Arc Watch S2", fr: "Montre Arc Watch S2", de: "Arc Watch S2" },
  "Beam Smart Desk Light": { "zh-CN": "Beam 智能桌面灯", es: "Lámpara Beam Smart", fr: "Lampe Beam Smart", de: "Beam Smart Schreibtischlampe" },
};

let observer = null;
let styleInjected = false;
const originalText = new WeakMap();
const originalAttributes = new WeakMap();

function readLocale() {
  try {
    const value = localStorage.getItem(LOCALE_KEY);
    return SUPPORTED.includes(value) ? value : "en";
  } catch {
    return "en";
  }
}

let currentLocale = readLocale();

export function getLocale() {
  return currentLocale;
}

function translateString(value) {
  const text = String(value ?? "");
  const normalized = text.trim();
  if (!normalized) return text;
  const entry = dictionary[normalized];
  const translated = entry?.[currentLocale];
  if (!translated) return text;
  const start = text.indexOf(normalized);
  return `${text.slice(0, start)}${translated}${text.slice(start + normalized.length)}`;
}

function translateTextNodes(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement;
      if (!parent) return NodeFilter.FILTER_REJECT;
      if (["SCRIPT", "STYLE", "OPTION"].includes(parent.tagName)) return NodeFilter.FILTER_REJECT;
      if (parent.closest("[data-no-i18n], .demo-language")) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach((node) => {
    if (!originalText.has(node)) originalText.set(node, node.nodeValue);
    const next = translateString(originalText.get(node));
    if (next !== node.nodeValue) node.nodeValue = next;
  });
}

function translateAttributes(root) {
  const elements = root.matches?.("[placeholder], [aria-label], [title]")
    ? [root, ...root.querySelectorAll("[placeholder], [aria-label], [title]")]
    : [...root.querySelectorAll("[placeholder], [aria-label], [title]")];
  elements.forEach((element) => {
    const originals = originalAttributes.get(element) || new Map();
    originalAttributes.set(element, originals);
    ["placeholder", "aria-label", "title"].forEach((name) => {
      if (!element.hasAttribute(name)) return;
      if (!originals.has(name)) originals.set(name, element.getAttribute(name));
      const value = originals.get(name);
      const next = translateString(value);
      if (next !== value) element.setAttribute(name, next);
    });
  });
}

function translateHtmlBlocks(root) {
  const elements = root.matches?.("[data-i18n-html]")
    ? [root, ...root.querySelectorAll("[data-i18n-html]")]
    : [...root.querySelectorAll("[data-i18n-html]")];
  elements.forEach((element) => {
    const key = element.dataset.i18nHtml;
    const next = htmlTitles[key]?.[currentLocale] || htmlTitles[key]?.en;
    if (next && element.innerHTML !== next) element.innerHTML = next;
  });
}

export function applyTranslations(root = document.body) {
  if (!root) return;
  document.documentElement.lang = currentLocale;
  translateHtmlBlocks(root);
  translateTextNodes(root);
  translateAttributes(root);
}

export function setLocale(locale) {
  if (!SUPPORTED.includes(locale)) return;
  currentLocale = locale;
  try {
    localStorage.setItem(LOCALE_KEY, locale);
  } catch {
    /* ignore */
  }
  document.querySelectorAll("[data-language-select]").forEach((select) => {
    select.value = locale;
  });
  applyTranslations(document.body);
  window.dispatchEvent(new CustomEvent("demo-locale-change", { detail: { locale } }));
}

export function languageSelectorHtml() {
  return `
    <label class="demo-language" data-no-i18n>
      <i data-lucide="languages"></i>
      <span class="sr-only">Language</span>
      <select data-language-select aria-label="Language">
        ${LANGUAGES.map((language) => `<option value="${language.id}" ${language.id === currentLocale ? "selected" : ""}>${language.label}</option>`).join("")}
      </select>
    </label>
  `;
}

export function bindLanguageSelectors(root = document) {
  root.querySelectorAll("[data-language-select]").forEach((select) => {
    select.value = currentLocale;
    if (select.dataset.bound === "true") return;
    select.dataset.bound = "true";
    select.addEventListener("change", () => setLocale(select.value));
  });
}

function injectStyles() {
  if (styleInjected || document.querySelector('link[data-demo-language-style]')) return;
  styleInjected = true;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = new URL("./language.css", import.meta.url);
  link.dataset.demoLanguageStyle = "true";
  document.head.append(link);
}

export function initI18n() {
  injectStyles();
  applyTranslations(document.body);
  bindLanguageSelectors(document);
  if (!observer && document.body) {
    observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType === Node.ELEMENT_NODE) applyTranslations(node);
        });
      });
      bindLanguageSelectors(document);
    });
    observer.observe(document.body, { childList: true, subtree: true });
  }
}
