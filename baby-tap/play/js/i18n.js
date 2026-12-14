/**
 * Baby Tap Web Playable — 9-Language Internationalization
 * Supported: EN, ZH, DE, IT, ES, PT, FR, JA, KO
 * Auto-detects browser language, supports ?lang=xx URL param & localStorage persistence.
 */
window.BABY_TAP_I18N = (function () {
  var LANGUAGES = [
    { code: "en", shortLabel: "EN", label: "English",    htmlLang: "en" },
    { code: "zh", shortLabel: "中文", label: "简体中文",   htmlLang: "zh-CN" },
    { code: "de", shortLabel: "DE", label: "Deutsch",    htmlLang: "de" },
    { code: "it", shortLabel: "IT", label: "Italiano",   htmlLang: "it" },
    { code: "es", shortLabel: "ES", label: "Español",    htmlLang: "es" },
    { code: "pt", shortLabel: "PT", label: "Português",  htmlLang: "pt" },
    { code: "fr", shortLabel: "FR", label: "Français",   htmlLang: "fr" },
    { code: "ja", shortLabel: "JA", label: "日本語",     htmlLang: "ja" },
    { code: "ko", shortLabel: "KO", label: "한국어",     htmlLang: "ko" }
  ];

  var DICT = {
    en: {
      pageTitle: "Baby Tap — Calm Sensory Play · 15s Web Preview",
      appName: "Baby Tap",
      tagline: "Calm Sensory Play · 100% Ad-Free",
      getApp: "GET APP",
      soundOn: "Sound On",
      soundOff: "Muted",
      selectThemesTitle: "Pick Toy Themes to Mix",
      selectThemesHint: "12 themes · 144 gentle toys — select any number for a 15s preview",
      selectedCount: "{n} Selected",
      surpriseMix: "Surprise Mix",
      selectAll: "Select All",
      clearAll: "Clear",
      startPlaySingle: "START 15s PLAY · 1 Theme",
      startPlayMultiple: "START 15s PLAY · {n} Themes",
      startPlaySurprise: "START 15s PLAY · All 12 Sample",
      playDockNote: "Tap toys & listen to soothing pentatonic xylophone notes · No sign-up",
      trustLock: "Baby-Proof Lock in App",
      trustOffline: "100% Offline in App",
      trustAdFree: "Zero Ads · Zero Tracking",
      previewCountdown: "FREE PREVIEW · {s}s",
      gameHint: "Tap anywhere or swipe to explore!",
      backHome: "Back to Home",
      modalBadge: "15s Preview Complete",
      modalTitle: "Enjoying Baby Tap?",
      modalSubtitle:
        "Download the full Android app on Google Play for calm, worry-free sensory play anywhere.",
      featLockTitle: "Baby-Proof Screen Lock",
      featLockDesc: "Prevents accidental exits & calls",
      featToysTitle: "12 Themes · 144 Toys",
      featToysDesc: "Mix & match endless gentle play",
      featOfflineTitle: "100% Offline & Ad-Free",
      featOfflineDesc: "Lifesaver for flights & car rides",
      featTimerTitle: "Gentle Bedtime Timer",
      featTimerDesc: "Dims peacefully with zero tears",
      downloadBtn: "Download on Google Play",
      downloadSub: "Free to try · One-time unlock · No subscriptions",
      iosNote: "Currently available on Android (Google Play). You can still preview the store page below.",
      themes: {
        TOY_CARS: "Toy Cars",
        TRUCKS: "Trucks",
        ANIMALS: "Animals",
        OCEAN: "Ocean",
        TOY_DOLLS: "Cute Dolls",
        DESSERTS: "Desserts",
        DRESSES: "Dresses",
        SHOES: "Shoes",
        AEROS: "Astronaut",
        ALIENS: "Aliens",
        CUTES: "Cute Things",
        DINOS: "Dinosaurs"
      }
    },

    zh: {
      pageTitle: "Baby Tap — 温和宝宝感官玩具 · 15秒在线试玩",
      appName: "Baby Tap",
      tagline: "低刺激感官早教 · 100% 零广告",
      getApp: "下载 App",
      soundOn: "音效开",
      soundOff: "已静音",
      selectThemesTitle: "自由选择玩具主题",
      selectThemesHint: "12 大主题 · 144 个温和玩具，任意多选试玩 15 秒",
      selectedCount: "已选 {n} 个",
      surpriseMix: "随机混搭",
      selectAll: "全选",
      clearAll: "清空",
      startPlaySingle: "开始 15 秒试玩 · 1 个主题",
      startPlayMultiple: "开始 15 秒试玩 · 已选 {n} 个主题",
      startPlaySurprise: "开始 15 秒试玩 · 全主题精选",
      playDockNote: "轻触屏幕聆听柔和五声音阶木琴音效 · 无需注册即可体验",
      trustLock: "App 支持防误触儿童锁",
      trustOffline: "App 支持完全离线畅玩",
      trustAdFree: "零广告 · 零隐私追踪",
      previewCountdown: "免费试玩 · {s}s",
      gameHint: "轻点任意位置或上下滑动，感受柔和木琴音效",
      backHome: "返回首页",
      modalBadge: "15 秒试玩结束",
      modalTitle: "喜欢 Baby Tap 吗？",
      modalSubtitle:
        "前往 Google Play 下载完整版 App，随时随地给宝宝安心、柔和的感官陪伴。",
      featLockTitle: "100% 防误触儿童锁",
      featLockDesc: "防止宝宝误点退出或拨打电话",
      featToysTitle: "12 大主题 · 144 个玩具",
      featToysDesc: "任意混搭，温和不刺眼",
      featOfflineTitle: "完全离线 · 零广告",
      featOfflineDesc: "坐飞机、自驾出行带娃神器",
      featTimerTitle: "睡前温柔息屏倒计时",
      featTimerDesc: "到点柔和渐暗，不哭不闹",
      downloadBtn: "前往 Google Play 下载",
      downloadSub: "免费体验 · 一次买断无订阅 · 家长安心之选",
      iosNote: "当前完整版已上架 Android (Google Play)，点击下方也可预览商店页。",
      themes: {
        TOY_CARS: "玩具小车",
        TRUCKS: "工程卡车",
        ANIMALS: "萌趣动物",
        OCEAN: "海洋世界",
        TOY_DOLLS: "可爱玩偶",
        DESSERTS: "甜蜜甜点",
        DRESSES: "梦幻裙装",
        SHOES: "童趣小鞋",
        AEROS: "太空探险",
        ALIENS: "萌萌外星",
        CUTES: "治愈小物",
        DINOS: "可爱恐龙"
      }
    },

    de: {
      pageTitle: "Baby Tap — Ruhiges Sensorik-Spiel · 15s Web-Vorschau",
      appName: "Baby Tap",
      tagline: "Ruhiges Sensorik-Spiel · 100 % werbefrei",
      getApp: "APP HOLEN",
      soundOn: "Ton an",
      soundOff: "Stumm",
      selectThemesTitle: "Spielzeug-Themen wählen",
      selectThemesHint: "12 Themen · 144 sanfte Spielzeuge — beliebig mischen & 15s testen",
      selectedCount: "{n} gewählt",
      surpriseMix: "Zufallsmix",
      selectAll: "Alle wählen",
      clearAll: "Leeren",
      startPlaySingle: "15s TESTEN · 1 Thema",
      startPlayMultiple: "15s TESTEN · {n} Themen",
      startPlaySurprise: "15s TESTEN · Alle 12 Proben",
      playDockNote: "Antippen & sanfte pentatonische Xylophon-Klänge hören · Ohne Anmeldung",
      trustLock: "Kindersicherung in der App",
      trustOffline: "100 % offline in der App",
      trustAdFree: "Keine Werbung · Kein Tracking",
      previewCountdown: "VORSCHAU · {s}s",
      gameHint: "Tippe überall oder wische zum Entdecken!",
      backHome: "Zurück zur Startseite",
      modalBadge: "15s Vorschau beendet",
      modalTitle: "Gefällt dir Baby Tap?",
      modalSubtitle:
        "Lade die vollständige Android-App bei Google Play herunter — für ruhiges, sorgenfreies Spielen überall.",
      featLockTitle: "100 % Kindersicherung",
      featLockDesc: "Verhindert versehentliches Beenden & Anrufe",
      featToysTitle: "12 Themen · 144 Spielzeuge",
      featToysDesc: "Beliebig kombinierbar & reizarm",
      featOfflineTitle: "100 % offline & werbefrei",
      featOfflineDesc: "Ideal für Flüge & Autofahrten",
      featTimerTitle: "Sanfter Schlaf-Timer",
      featTimerDesc: "Blendet ruhig ab — ganz ohne Tränen",
      downloadBtn: "Bei Google Play laden",
      downloadSub: "Kostenlos testen · Einmalkauf · Keine Abos",
      iosNote: "Aktuell für Android (Google Play) verfügbar. Du kannst die Store-Seite unten ansehen.",
      themes: {
        TOY_CARS: "Spielzeugautos",
        TRUCKS: "Lastwagen",
        ANIMALS: "Tiere",
        OCEAN: "Ozean",
        TOY_DOLLS: "Puppen",
        DESSERTS: "Desserts",
        DRESSES: "Kleider",
        SHOES: "Schuhe",
        AEROS: "Astronaut",
        ALIENS: "Aliens",
        CUTES: "Süße Dinge",
        DINOS: "Dinosaurier"
      }
    },

    it: {
      pageTitle: "Baby Tap — Gioco Sensoriale Calmo · Anteprima Web 15s",
      appName: "Baby Tap",
      tagline: "Gioco sensoriale calmo · 100% senza pubblicità",
      getApp: "SCARICA APP",
      soundOn: "Audio on",
      soundOff: "Muto",
      selectThemesTitle: "Scegli i temi da combinare",
      selectThemesHint: "12 temi · 144 giocattoli delicati — seleziona e prova per 15s",
      selectedCount: "{n} selezionati",
      surpriseMix: "Mix sorpresa",
      selectAll: "Seleziona tutto",
      clearAll: "Cancella",
      startPlaySingle: "PROVA 15s · 1 Tema",
      startPlayMultiple: "PROVA 15s · {n} Temi",
      startPlaySurprise: "PROVA 15s · Tutti i 12 temi",
      playDockNote: "Tocca i giocattoli per ascoltare note di xilofono rilassanti · Senza registrazione",
      trustLock: "Blocco bimbi nell'app",
      trustOffline: "100% offline nell'app",
      trustAdFree: "Zero pubblicità · Zero tracciamento",
      previewCountdown: "ANTEPRIMA · {s}s",
      gameHint: "Tocca ovunque o scorri per esplorare!",
      backHome: "Torna alla Home",
      modalBadge: "Anteprima di 15s terminata",
      modalTitle: "Ti è piaciuto Baby Tap?",
      modalSubtitle:
        "Scarica l'app Android completa su Google Play per un gioco sensoriale sereno e sicuro ovunque.",
      featLockTitle: "Blocco Schermo Bimbi",
      featLockDesc: "Evita uscite e chiamate accidentali",
      featToysTitle: "12 Temi · 144 Giocattoli",
      featToysDesc: "Combina liberamente in totale calma",
      featOfflineTitle: "100% Offline e Zero Ads",
      featOfflineDesc: "Perfetto per voli e viaggi in auto",
      featTimerTitle: "Timer Nanna Delicato",
      featTimerDesc: "Si spegne dolcemente senza capricci",
      downloadBtn: "Scarica su Google Play",
      downloadSub: "Prova gratuita · Acquisto unico · Nessun abbonamento",
      iosNote: "Attualmente disponibile su Android (Google Play). Puoi comunque visitare la pagina dello store.",
      themes: {
        TOY_CARS: "Macchinine",
        TRUCKS: "Camion",
        ANIMALS: "Animali",
        OCEAN: "Oceano",
        TOY_DOLLS: "Bambole",
        DESSERTS: "Dolcetti",
        DRESSES: "Vestitini",
        SHOES: "Scarpine",
        AEROS: "Astronauta",
        ALIENS: "Alieni",
        CUTES: "Cose carine",
        DINOS: "Dinosauri"
      }
    },

    es: {
      pageTitle: "Baby Tap — Juego Sensorial Tranquilo · Prueba Web 15s",
      appName: "Baby Tap",
      tagline: "Juego sensorial tranquilo · 100 % sin anuncios",
      getApp: "OBTENER APP",
      soundOn: "Sonido",
      soundOff: "Silencio",
      selectThemesTitle: "Elige temas para combinar",
      selectThemesHint: "12 temas · 144 juguetes suaves — elige los que quieras y prueba 15s",
      selectedCount: "{n} elegidos",
      surpriseMix: "Mezcla sorpresa",
      selectAll: "Elegir todos",
      clearAll: "Limpiar",
      startPlaySingle: "PROBAR 15s · 1 Tema",
      startPlayMultiple: "PROBAR 15s · {n} Temas",
      startPlaySurprise: "PROBAR 15s · 12 temas",
      playDockNote: "Toca los juguetes y escucha dulces notas de xilófono · Sin registro",
      trustLock: "Bloqueo infantil en la app",
      trustOffline: "100 % sin conexión en la app",
      trustAdFree: "Sin anuncios · Sin rastreo",
      previewCountdown: "PRUEBA GRATIS · {s}s",
      gameHint: "¡Toca en cualquier lugar o desliza para explorar!",
      backHome: "Volver al inicio",
      modalBadge: "Prueba de 15s finalizada",
      modalTitle: "¿Te gustó Baby Tap?",
      modalSubtitle:
        "Descarga la app completa para Android en Google Play y disfruta de juego sensorial tranquilo en cualquier lugar.",
      featLockTitle: "Bloqueo a prueba de bebés",
      featLockDesc: "Evita salidas y llamadas accidentales",
      featToysTitle: "12 Temas · 144 Juguetes",
      featToysDesc: "Combina sin límites con baja estimulación",
      featOfflineTitle: "100 % Offline y Sin Anuncios",
      featOfflineDesc: "Ideal para vuelos y viajes en coche",
      featTimerTitle: "Temporizador de Sueño",
      featTimerDesc: "Se atenúa suavemente y sin llantos",
      downloadBtn: "Descargar en Google Play",
      downloadSub: "Prueba gratis · Pago único · Sin suscripciones",
      iosNote: "Disponible actualmente en Android (Google Play). También puedes ver la página de la tienda abajo.",
      themes: {
        TOY_CARS: "Autos",
        TRUCKS: "Camiones",
        ANIMALS: "Animales",
        OCEAN: "Océano",
        TOY_DOLLS: "Muñecas",
        DESSERTS: "Postres",
        DRESSES: "Vestidos",
        SHOES: "Zapatos",
        AEROS: "Astronauta",
        ALIENS: "Aliens",
        CUTES: "Cosas lindas",
        DINOS: "Dinosaurios"
      }
    },

    pt: {
      pageTitle: "Baby Tap — Brincadeira Sensorial Calma · Prévia Web 15s",
      appName: "Baby Tap",
      tagline: "Brincadeira sensorial calma · 100% sem anúncios",
      getApp: "BAIXAR APP",
      soundOn: "Som ligado",
      soundOff: "Mudo",
      selectThemesTitle: "Escolha temas para misturar",
      selectThemesHint: "12 temas · 144 brinquedos suaves — escolha quantos quiser para testar 15s",
      selectedCount: "{n} escolhidos",
      surpriseMix: "Mix surpresa",
      selectAll: "Selecionar tudo",
      clearAll: "Limpar",
      startPlaySingle: "JOGAR 15s · 1 Tema",
      startPlayMultiple: "JOGAR 15s · {n} Temas",
      startPlaySurprise: "JOGAR 15s · Todos os 12",
      playDockNote: "Toque nos brinquedos para ouvir notas suaves de xilofone · Sem cadastro",
      trustLock: "Bloqueio infantil no app",
      trustOffline: "100% offline no app",
      trustAdFree: "Zero anúncios · Zero rastreio",
      previewCountdown: "PRÉVIA GRÁTIS · {s}s",
      gameHint: "Toque em qualquer lugar ou deslize para explorar!",
      backHome: "Voltar ao início",
      modalBadge: "Prévia de 15s concluída",
      modalTitle: "Gostou do Baby Tap?",
      modalSubtitle:
        "Baixe o app completo para Android no Google Play e tenha brincadeiras sensoriais tranquilas em qualquer lugar.",
      featLockTitle: "Bloqueio Infantil Seguro",
      featLockDesc: "Evita saídas e ligações acidentais",
      featToysTitle: "12 Temas · 144 Brinquedos",
      featToysDesc: "Misture livremente com estímulo suave",
      featOfflineTitle: "100% Offline e Sem Anúncios",
      featOfflineDesc: "Perfeito para voos e viagens de carro",
      featTimerTitle: "Timer Suave para Dormir",
      featTimerDesc: "Escurece aos poucos, sem choro",
      downloadBtn: "Baixar no Google Play",
      downloadSub: "Grátis para testar · Compra única · Sem assinaturas",
      iosNote: "Atualmente disponível no Android (Google Play). Você ainda pode ver a página da loja abaixo.",
      themes: {
        TOY_CARS: "Carrinhos",
        TRUCKS: "Caminhões",
        ANIMALS: "Animais",
        OCEAN: "Oceano",
        TOY_DOLLS: "Bonecas",
        DESSERTS: "Doces",
        DRESSES: "Vestidos",
        SHOES: "Sapatinhos",
        AEROS: "Astronauta",
        ALIENS: "Alienígenas",
        CUTES: "Fofuras",
        DINOS: "Dinossauros"
      }
    },

    fr: {
      pageTitle: "Baby Tap — Éveil Sensoriel Doux · Aperçu Web 15s",
      appName: "Baby Tap",
      tagline: "Éveil sensoriel doux · 100 % sans pub",
      getApp: "TÉLÉCHARGER",
      soundOn: "Son activé",
      soundOff: "Muet",
      selectThemesTitle: "Choisissez des thèmes à mixer",
      selectThemesHint: "12 thèmes · 144 jouets doux — sélectionnez librement pour un essai de 15s",
      selectedCount: "{n} choisis",
      surpriseMix: "Mix surprise",
      selectAll: "Tout choisir",
      clearAll: "Effacer",
      startPlaySingle: "ESSAI 15s · 1 Thème",
      startPlayMultiple: "ESSAI 15s · {n} Thèmes",
      startPlaySurprise: "ESSAI 15s · 12 thèmes",
      playDockNote: "Touchez l'écran pour écouter un doux xylophone pentatonique · Sans inscription",
      trustLock: "Verrou bébé dans l'app",
      trustOffline: "100 % hors ligne dans l'app",
      trustAdFree: "Zéro pub · Zéro suivi",
      previewCountdown: "APERÇU GRATUIT · {s}s",
      gameHint: "Touchez partout ou faites glisser pour explorer !",
      backHome: "Retour à l'accueil",
      modalBadge: "Aperçu de 15s terminé",
      modalTitle: "Vous aimez Baby Tap ?",
      modalSubtitle:
        "Téléchargez l'application Android complète sur Google Play pour un moment d'éveil calme et sûr partout.",
      featLockTitle: "Verrouillage Bébé Sûr",
      featLockDesc: "Empêche les sorties et appels accidentels",
      featToysTitle: "12 Thèmes · 144 Jouets",
      featToysDesc: "Mixez librement sans surstimulation",
      featOfflineTitle: "100 % Hors ligne & Sans Pub",
      featOfflineDesc: "Idéal en avion et en voiture",
      featTimerTitle: "Minuteur Dodo Doux",
      featTimerDesc: "S'assombrit en douceur, sans pleurs",
      downloadBtn: "Télécharger sur Google Play",
      downloadSub: "Essai gratuit · Achat unique · Sans abonnement",
      iosNote: "Disponible actuellement sur Android (Google Play). Vous pouvez tout de même voir la fiche ci-dessous.",
      themes: {
        TOY_CARS: "Voitures",
        TRUCKS: "Camions",
        ANIMALS: "Animaux",
        OCEAN: "Océan",
        TOY_DOLLS: "Poupées",
        DESSERTS: "Desserts",
        DRESSES: "Robes",
        SHOES: "Chaussures",
        AEROS: "Astronaute",
        ALIENS: "Aliens",
        CUTES: "Mignons",
        DINOS: "Dinosaures"
      }
    },

    ja: {
      pageTitle: "Baby Tap — やさしい赤ちゃん知育アプリ · 15秒Web体験",
      appName: "Baby Tap",
      tagline: "低刺激のやさしい知育遊び · 完全広告なし",
      getApp: "アプリ入手",
      soundOn: "音声オン",
      soundOff: "ミュート",
      selectThemesTitle: "おもちゃのテーマを選ぼう",
      selectThemesHint: "12テーマ・144種類のやさしいおもちゃを自由に組み合わせて15秒体験",
      selectedCount: "{n}個選択中",
      surpriseMix: "おまかせ",
      selectAll: "すべて選択",
      clearAll: "解除",
      startPlaySingle: "15秒おためし · 1テーマ",
      startPlayMultiple: "15秒おためし · {n}テーマ",
      startPlaySurprise: "15秒おためし · 全12テーマ",
      playDockNote: "画面をタップすると心地よい木琴の音が鳴ります · 登録不要",
      trustLock: "アプリ版は誤操作防止ロック対応",
      trustOffline: "アプリ版は完全オフライン対応",
      trustAdFree: "広告ゼロ・追跡ゼロ",
      previewCountdown: "無料おためし · 残り {s}秒",
      gameHint: "画面をタップしたり上下にスワイプしてみよう！",
      backHome: "ホームに戻る",
      modalBadge: "15秒おためし終了",
      modalTitle: "Baby Tap を気に入りましたか？",
      modalSubtitle:
        "Google Play で完全版 Android アプリをダウンロードして、いつでも安心のやさしい遊び時間を。",
      featLockTitle: "誤操作防止チャイルドロック",
      featLockDesc: "誤発信やアプリ終了をしっかり防止",
      featToysTitle: "12テーマ · 144個のおもちゃ",
      featToysDesc: "自由に組み合わせて楽しく遊べる",
      featOfflineTitle: "完全オフライン＆広告なし",
      featOfflineDesc: "飛行機やドライブのお出かけに最適",
      featTimerTitle: "やさしいおやすみタイマー",
      featTimerDesc: "時間になるとゆっくり暗くなり泣きにくい",
      downloadBtn: "Google Play でダウンロード",
      downloadSub: "無料で試せる · 買い切り型 · サブスクなし",
      iosNote: "現在 Android（Google Play）向けに配信中です。下からストアページをご覧いただけます。",
      themes: {
        TOY_CARS: "くるま",
        TRUCKS: "トラック",
        ANIMALS: "どうぶつ",
        OCEAN: "うみの生き物",
        TOY_DOLLS: "おにんぎょう",
        DESSERTS: "スイーツ",
        DRESSES: "ドレス",
        SHOES: "くつ",
        AEROS: "うちゅう",
        ALIENS: "うちゅうじん",
        CUTES: "かわいい小物",
        DINOS: "きょうりゅう"
      }
    },

    ko: {
      pageTitle: "Baby Tap — 차분한 아기 감각 놀이 · 15초 웹 체험",
      appName: "Baby Tap",
      tagline: "저자극 감각 놀이 · 100% 광고 없음",
      getApp: "앱 받기",
      soundOn: "소리 켜짐",
      soundOff: "음소거",
      selectThemesTitle: "장난감 테마를 골라보세요",
      selectThemesHint: "12개 테마 · 144개 순한 장난감 — 원하는 만큼 골라 15초 체험",
      selectedCount: "{n}개 선택",
      surpriseMix: "랜덤 조합",
      selectAll: "전체 선택",
      clearAll: "초기화",
      startPlaySingle: "15초 체험 시작 · 1개 테마",
      startPlayMultiple: "15초 체험 시작 · {n}개 테마",
      startPlaySurprise: "15초 체험 시작 · 12개 샘플",
      playDockNote: "화면을 터치해 부드러운 실로폰 소리를 들어보세요 · 가입 불필요",
      trustLock: "앱에서 아기 화면 잠금 지원",
      trustOffline: "앱에서 100% 오프라인 실행",
      trustAdFree: "광고 제로 · 추적 제로",
      previewCountdown: "무료 체험 · {s}초",
      gameHint: "화면 어디든 터치하거나 위아래로 넘겨보세요!",
      backHome: "홈으로 돌아가기",
      modalBadge: "15초 체험 종료",
      modalTitle: "Baby Tap이 마음에 드셨나요?",
      modalSubtitle:
        "Google Play에서 정식 Android 앱을 다운로드하고 언제 어디서나 안심하고 아기에게 건네주세요.",
      featLockTitle: "100% 아기 안심 화면 잠금",
      featLockDesc: "실수로 앱 종료 및 전화 걸림 방지",
      featToysTitle: "12개 테마 · 144개 장난감",
      featToysDesc: "원하는 테마만 골라 부드럽게 놀이",
      featOfflineTitle: "100% 오프라인 · 광고 없음",
      featOfflineDesc: "비행기·자동차 이동 시 육아 필수템",
      featTimerTitle: "부드러운 취침 타이머",
      featTimerDesc: "시간이 되면 서서히 어두워져 떼쓰지 않아요",
      downloadBtn: "Google Play에서 다운로드",
      downloadSub: "무료 체험 · 1회 평생 소장 · 정기 구독 없음",
      iosNote: "현재 Android(Google Play) 버전이 출시되어 있습니다. 아래에서 스토어 페이지를 확인할 수 있습니다.",
      themes: {
        TOY_CARS: "장난감 차",
        TRUCKS: "트럭",
        ANIMALS: "동물 친구",
        OCEAN: "바다 생물",
        TOY_DOLLS: "귀여운 인형",
        DESSERTS: "달콤 디저트",
        DRESSES: "예쁜 드레스",
        SHOES: "아기 신발",
        AEROS: "우주 탐험",
        ALIENS: "꼬마 외계인",
        CUTES: "귀여운 소품",
        DINOS: "공룡 친구"
      }
    }
  };

  function normalizeLangCode(raw) {
    if (!raw) return null;
    var code = String(raw).toLowerCase().trim();
    var prefix = code.split(/[-_]/)[0];
    if (DICT[prefix]) return prefix;
    return null;
  }

  function getUrlLangParam() {
    try {
      var search = window.location.search || "";
      var match = search.match(/[?&]lang=([a-zA-Z_-]+)/);
      if (match && match[1]) {
        return normalizeLangCode(match[1]);
      }
    } catch (_) {}
    return null;
  }

  function detectLang() {
    var urlLang = getUrlLangParam();
    if (urlLang) return urlLang;

    try {
      var saved = normalizeLangCode(localStorage.getItem("babytap_web_lang"));
      if (saved) return saved;
    } catch (_) {}

    var candidates = [];
    if (Array.isArray(navigator.languages)) {
      candidates = candidates.concat(navigator.languages);
    }
    if (navigator.language) candidates.push(navigator.language);
    if (navigator.userLanguage) candidates.push(navigator.userLanguage);

    for (var i = 0; i < candidates.length; i++) {
      var matched = normalizeLangCode(candidates[i]);
      if (matched) return matched;
    }
    return "en";
  }

  var currentLang = detectLang();

  function getLangMeta(code) {
    for (var i = 0; i < LANGUAGES.length; i++) {
      if (LANGUAGES[i].code === code) return LANGUAGES[i];
    }
    return LANGUAGES[0];
  }

  function setLang(lang) {
    var normalized = normalizeLangCode(lang) || "en";
    currentLang = normalized;
    try {
      localStorage.setItem("babytap_web_lang", currentLang);
    } catch (_) {}
    var meta = getLangMeta(currentLang);
    document.documentElement.lang = meta.htmlLang;
    document.title = t("pageTitle");
  }

  function getLang() {
    return currentLang;
  }

  function t(key, vars) {
    var table = DICT[currentLang] || DICT.en;
    var text = table[key] !== undefined ? table[key] : (DICT.en[key] || key);
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        text = text.replace(new RegExp("\\{" + k + "\\}", "g"), String(vars[k]));
      });
    }
    return text;
  }

  function themeName(themeId) {
    var table = DICT[currentLang] || DICT.en;
    if (table.themes && table.themes[themeId]) {
      return table.themes[themeId];
    }
    if (DICT.en.themes && DICT.en.themes[themeId]) {
      return DICT.en.themes[themeId];
    }
    return themeId;
  }

  return {
    LANGUAGES: LANGUAGES,
    t: t,
    themeName: themeName,
    getLang: getLang,
    getLangMeta: getLangMeta,
    setLang: setLang
  };
})();
