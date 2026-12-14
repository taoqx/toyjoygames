/**
 * Baby Tap Web Playable — Configuration & Theme Catalog
 * Mirrors com.toyjoygames.babytoybox.model.Models & ResourceManager
 */
window.BABY_TAP_CONFIG = (function () {
  const PACKAGE_ID = "com.toyjoygames.toyjoyboxmini";
  const GOOGLE_PLAY_URL =
    "https://play.google.com/store/apps/details?id=" +
    PACKAGE_ID +
    "&referrer=utm_source%3Dweb_demo%26utm_medium%3Dplayable_15s";

  const TRIAL_DURATION_SEC = 15;

  // Soft tactile pastel palette cycling across the 12 theme cards (HomeScreen.kt)
  const CARD_PALETTES = [
    { base: "#EAF4FC", accent: "#1B6B93" }, // Sky
    { base: "#FFF4DC", accent: "#452B00" }, // Sunny
    { base: "#EAF5FD", accent: "#3A9BDC" }, // Primary
    { base: "#EAF4FC", accent: "#1B6B93" }, // Sky
    { base: "#FFEBF2", accent: "#A82458" }, // Coral
    { base: "#FFF4DC", accent: "#452B00" }, // Sunny
    { base: "#FFEBF2", accent: "#A82458" }, // Coral
    { base: "#F3EBFF", accent: "#6838A8" }, // Plum
    { base: "#F3EBFF", accent: "#6838A8" }, // Plum
    { base: "#EAF5FD", accent: "#3A9BDC" }, // Primary
    { base: "#FFEBF2", accent: "#A82458" }, // Coral
    { base: "#EAF5FD", accent: "#3A9BDC" }  // Primary
  ];

  // All 12 Themes with their 12 real .webp artworks each (144 toys total)
  const THEMES = [
    { id: "TOY_CARS",  prefix: "cars",     nameEn: "Toy Cars",    nameZh: "玩具小车" },
    { id: "TRUCKS",    prefix: "trucks",   nameEn: "Trucks",      nameZh: "工程卡车" },
    { id: "ANIMALS",   prefix: "animals",  nameEn: "Animals",     nameZh: "萌趣动物" },
    { id: "OCEAN",     prefix: "ocean",    nameEn: "Ocean",       nameZh: "海洋世界" },
    { id: "TOY_DOLLS", prefix: "dolls",    nameEn: "Cute Dolls",  nameZh: "可爱玩偶" },
    { id: "DESSERTS",  prefix: "desserts", nameEn: "Desserts",    nameZh: "甜蜜甜点" },
    { id: "DRESSES",   prefix: "dresses",  nameEn: "Dresses",     nameZh: "梦幻裙装" },
    { id: "SHOES",     prefix: "shoes",    nameEn: "Shoes",       nameZh: "童趣小鞋" },
    { id: "AEROS",     prefix: "aeros",    nameEn: "Astronaut",   nameZh: "太空探险" },
    { id: "ALIENS",    prefix: "aliens",   nameEn: "Aliens",      nameZh: "萌萌外星" },
    { id: "CUTES",     prefix: "cutes",    nameEn: "Cute Things", nameZh: "治愈小物" },
    { id: "DINOS",     prefix: "dinos",    nameEn: "Dinosaurs",   nameZh: "可爱恐龙" }
  ].map(function (theme, idx) {
    var toys = [];
    for (var i = 1; i <= 12; i++) {
      toys.push("assets/toys/" + theme.prefix + "_" + i + ".webp");
    }
    return {
      id: theme.id,
      prefix: theme.prefix,
      nameEn: theme.nameEn,
      nameZh: theme.nameZh,
      icon: toys[0],
      toys: toys,
      palette: CARD_PALETTES[idx % CARD_PALETTES.length]
    };
  });

  // Default 3 pre-selected themes so users can tap Start immediately or mix & match freely
  const DEFAULT_SELECTED_IDS = ["TOY_CARS", "ANIMALS", "OCEAN"];

  // 25 authentic Baby Sensory pastel background colors (ResourceManager.backgroundColors)
  const BACKGROUND_COLORS = [
    "#FFADAD", "#F9BEC7", "#FFD6A5", "#FFC89A", "#FDFFB6",
    "#FFF0A6", "#CAFFBF", "#B5EAD7", "#DDEEA2", "#9BFBC0",
    "#A0E7E5", "#A0C4FF", "#B4D8FF", "#BDB2FF", "#D4BFFF",
    "#FFCFE3", "#FFB7B2", "#FFF1E6", "#F8EDEB", "#D6E6F2",
    "#EAE4FF", "#EBD8C3", "#FFD38A", "#FFAAA5", "#C7CEEA"
  ];

  // Macaron candy particle colors (ParticleEffects.kt BabyColors)
  const BABY_COLORS = [
    "#FF6B8B", // Strawberry Pink
    "#4ECDC4", // Mint Green
    "#FFD13B", // Sunny Yellow
    "#FF9248", // Peach Orange
    "#9B7BFF", // Lavender
    "#63D471", // Apple Sprout
    "#56CCF2", // Sky Bubble
    "#FF85A1"  // Sakura Pink
  ];

  return {
    PACKAGE_ID: PACKAGE_ID,
    GOOGLE_PLAY_URL: GOOGLE_PLAY_URL,
    TRIAL_DURATION_SEC: TRIAL_DURATION_SEC,
    THEMES: THEMES,
    DEFAULT_SELECTED_IDS: DEFAULT_SELECTED_IDS,
    BACKGROUND_COLORS: BACKGROUND_COLORS,
    BABY_COLORS: BABY_COLORS
  };
})();
