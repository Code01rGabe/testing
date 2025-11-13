
// ================================
// Settings.js - UNIVERSAL SETTINGS SYSTEM v3
// - Dark mode toggle with global persistence
// - Font-size & font-family control
// - Multi-language support (40+ languages)
// - UNIVERSAL SOUND EFFECTS (click, typing, toggle, save)
// - Local persistence via localStorage
// - Cross-tab synchronization via storage events
// ================================

function setupSettingsPanel() {
  "use strict";

  // ---------- UI Elements ----------
  const q = (selector) => document.querySelector(selector);
  const qa = (selector) => document.querySelectorAll(selector);

  const island = q("#floatingIsland");
  const settingsBtn = q("#settingsButton");
  const closeBtn = q("#closeIsland");
  const actionBtn = q("#actionBtn");

  const themeSwitchCheckbox = q("#darkModeToggle");
  const textSize = q("#textSize");
  const fontFamily = q("#fontFamily");
  const langSelect = q("#langSelect");
  const notifToggle = q("#notifToggle");
  const autoSaveToggle = q("#autoSaveToggle");
  const soundEffectsToggle = q("#soundEffectsToggle");
  const clickSoundSelect = q("#clickSoundSelect");
  const typingSoundSelect = q("#typingSoundSelect");
  const typingBox = q("#typingTestBox");

  // ---------- Sound configuration ----------
  const SOUND_OPTIONS = {
    click: [
      { label: 'Default', value: 'Sounds/Default-Click.mp3' },
      { label: 'Pop', value: 'Sounds/Pop-Click.mp3' },
      { label: 'Bubble', value: 'Sounds/Bubble-Click.mp3' },
      { label: 'Switch', value: 'Sounds/Switch-Click.mp3' },
    ],
    typing: [
      { label: 'Default', value: 'Sounds/Default-Key.mp3' },
      { label: 'Mechanical', value: 'Sounds/Mechanical-Key.mp3' },
      { label: 'Typewriter', value: 'Sounds/Typewriter-Key.wav' },
      { label: 'Digital', value: 'Sounds/Digital-Key.mp3' },
    ]
  };

  const UI_SOUNDS = {
    settings: new Audio("Sounds/Settings.mp3"),
    toggle: new Audio("Sounds/Toggle.wav"),
    save: new Audio("Sounds/Save.mp3"),
  };
  
  Object.values(SOUND_OPTIONS).flat().forEach(sound => { new Audio(sound.value).preload = "auto"; });
  Object.values(UI_SOUNDS).forEach(sound => sound.preload = "auto");

  let activeSounds = {
    click: new Audio(),
    typing: new Audio(),
  };

  async function maybePlay(sound) {
    if (!soundEffectsToggle || !soundEffectsToggle.checked) return;

    let soundToPlay;
    if (typeof sound === 'string') {
      soundToPlay = activeSounds[sound];
    } else {
      soundToPlay = sound;
    }

    if (soundToPlay && soundToPlay.src) {
      soundToPlay.currentTime = 0;
      try {
        await soundToPlay.play();
      } catch (e) {
        console.warn("Audio playback failed.", e);
      }
    }
  }


  // ---------- Constants & Translations ----------
  const FONT_SIZES = Array.from({length: 23}, (_, i) => ({ value: (i + 10).toString(), label: `${i + 10}px` }));

  const FONT_LIST = [
      { value: "'Poppins', sans-serif", label: "Poppins" }, { value: "'Roboto', sans-serif", label: "Roboto" }, { value: "'Lato', sans-serif", label: "Lato" },
      { value: "'Open Sans', sans-serif", label: "Open Sans" }, { value: "'Montserrat', sans-serif", label: "Montserrat" }, { value: "'Merriweather', serif", label: "Merriweather" },
      { value: "'Inconsolata', monospace", label: "Inconsolata" }, { value: "'Source Code Pro', monospace", label: "Source Code Pro" }, { value: "'Nunito', sans-serif", label: "Nunito" },
      { value: "'Raleway', sans-serif", label: "Raleway" }, { value: "'Ubuntu', sans-serif", label: "Ubuntu" }, { value: "'Playfair Display', serif", label: "Playfair Display" },
      { value: "'Oswald', sans-serif", label: "Oswald" }, { value: "'Roboto Mono', monospace", label: "Roboto Mono" }, { value: "'PT Sans', sans-serif", label: "PT Sans" },
      { value: "'Lora', serif", label: "Lora" }, { value: "'Inter', sans-serif", label: "Inter" }, { value: "'Work Sans', sans-serif", label: "Work Sans" },
      { value: "'Zilla Slab', serif", label: "Zilla Slab" }, { value: "'Fira Sans', sans-serif", label: "Fira Sans" }, { value: "'Quicksand', sans-serif", label: "Quicksand" },
      { value: "'Karla', sans-serif", label: "Karla" }, { value: "'Cormorant Garamond', serif", label: "Cormorant Garamond" }, { value: "'Josefin Sans', sans-serif", label: "Josefin Sans" },
      { value: "'Arimo', sans-serif", label: "Arimo" }, { value: "'Crimson Text', serif", label: "Crimson Text" }, { value: "'BioRhyme', serif", label: "BioRhyme" },
      { value: "'Cabin', sans-serif", label: "Cabin" }, { value: "'Jost', sans-serif", label: "Jost" }, { value: "'DM Sans', sans-serif", label: "DM Sans" },
      { value: "'Bitter', serif", label: "Bitter" }, { value: "'IBM Plex Sans', sans-serif", label: "IBM Plex Sans" }, { value: "'Manrope', sans-serif", label: "Manrope" },
      { value: "'Space Grotesk', sans-serif", label: "Space Grotesk" }, { value: "'Syne', sans-serif", label: "Syne" }, { value: "'Exo 2', sans-serif", label: "Exo 2" },
      { value: "'Slabo 27px', serif", label: "Slabo 27px" }, { value: "'EB Garamond', serif", label: "EB Garamond" }, { value: "'Teko', sans-serif", label: "Teko" },
      { value: "'Archivo', sans-serif", label: "Archivo" }, { value: "'Rubik', sans-serif", label: "Rubik" }, { value: "'Cardo', serif", label: "Cardo" },
      { value: "'Bebas Neue', sans-serif", label: "Bebas Neue" }, { value: "'Domine', serif", label: "Domine" }, { value: "'Yanone Kaffeesatz', sans-serif", label: "Yanone Kaffeesatz" },
      { value: "'Sora', sans-serif", label: "Sora" }, { value: "'Anton', sans-serif", label: "Anton" }, { value: "'Righteous', cursive", label: "Righteous" },
      { value: "'Pacifico', cursive", label: "Pacifico" }, { value: "'Caveat', cursive", label: "Caveat" },
      { value: "'Press Start 2P', cursive", label: "Press Start 2P" }, { value: "'Sacramento', cursive", label: "Sacramento" }, { value: "'Architects Daughter', cursive", label: "Architects Daughter" },
      { value: "'Lexend', sans-serif", label: "Lexend" }, { value: "'Public Sans', sans-serif", label: "Public Sans" }, { value: "system-ui, -apple-system, sans-serif", label: "System UI" },
  ];

  const LANG_LIST = [
      ["en", "English"], ["es", "Español"], ["fr", "Français"], ["de", "Deutsch"], ["zh", "中文"], ["ja", "日本語"], ["ru", "Русский"], ["ar", "العربية"],
      ["hi", "हिन्दी"], ["pt", "Português"], ["it", "Italiano"], ["ko", "한국어"], ["tr", "Türkçe"], ["nl", "Nederlands"], ["pl", "Polski"], ["sv", "Svenska"],
      ["vi", "Tiếng Việt"], ["th", "ไทย"], ["id", "Bahasa Indonesia"], ["el", "Ελληνικά"], ["cs", "Čeština"], ["hu", "Magyar"], ["ro", "Română"], ["da", "Dansk"],
      ["fi", "Suomi"], ["no", "Norsk"], ["he", "עברית"], ["uk", "Українська"], ["ms", "Bahasa Melayu"], ["sk", "Slovenčina"], ["bg", "Български"], ["lt", "Lietuvių"],
      ["sl", "Slovenščina"], ["et", "Eesti"], ["lv", "Latviešu"], ["fa", "فارسی"], ["bn", "বাংলা"], ["gu", "ગુજરાતી"], ["ta", "தமிழ்"], ["te", "తెలుగు"],
      ["kn", "ಕನ್ನಡ"], ["mr", "मराठी"], ["ur", "اردو"], ["af", "Afrikaans"], ["sq", "Shqip"], ["hy", "Հայերեն"], ["az", "Azərbaycanca"], ["eu", "Euskara"],
      ["be", "Беларуская"], ["bs", "Bosanski"], ["ca", "Català"], ["hr", "Hrvatski"], ["is", "Íslenska"], ["ka", "ქართული"], ["km", "ភាសាខ្មែរ"], ["lo", "ລາວ"],
      ["mk", "Македонски"], ["mn", "Монгол"], ["ne", "नेपाली"], ["sr", "Српски"], ["si", "සිංහල"], ["sw", "Kiswahili"], ["uz", "Oʻzbekcha"], ["zu", "isiZulu"],
  ];
  
  const TRANSLATIONS = {
      en: { welcome: "Welcome!", description: "Click the gear icon to open settings.", settingsTitle: "Settings", openSettings: "Open Settings", closeSettings: "Close Settings", appearance: "Appearance", darkMode: "Dark Mode", textSize: "Text Size", font: "Font", language: "Language", languageLabel: "Language", preferences: "Preferences", notifications: "Notifications", autoSave: "Auto-Save", soundEffects: "Sound Effects", saveSettings: "Save", typingTest: "Typing Sound Test", typeToTest: "Type here to test...", savedMessage: "Settings saved!", clickSound: "Click Sound", typingSound: "Typing Sound" },
      es: { welcome: "¡Bienvenido!", description: "Haga clic en el icono de engranaje para abrir la configuración.", settingsTitle: "Ajustes", openSettings: "Abrir Ajustes", closeSettings: "Cerrar Ajustes", appearance: "Apariencia", darkMode: "Modo Oscuro", textSize: "Tamaño del Texto", font: "Fuente", language: "Idioma", languageLabel: "Idioma", preferences: "Preferencias", notifications: "Notificaciones", autoSave: "Auto-Guardar", soundEffects: "Efectos de Sonido", saveSettings: "Guardar", typingTest: "Prueba de Sonido de Escritura", typeToTest: "Escribe aquí para probar...", savedMessage: "¡Ajustes guardados!", clickSound: "Sonido de Clic", typingSound: "Sonido de Escritura" },
      fr: { welcome: "Bienvenue !", description: "Cliquez sur l'icône d'engrenage pour ouvrir les paramètres.", settingsTitle: "Paramètres", openSettings: "Ouvrir les Paramètres", closeSettings: "Fermer les Paramètres", appearance: "Apparence", darkMode: "Mode Sombre", textSize: "Taille du Texte", font: "Police", language: "Langue", languageLabel: "Langue", preferences: "Préférences", notifications: "Notifications", autoSave: "Sauvegarde Auto", soundEffects: "Effets Sonores", saveSettings: "Enregistrer", typingTest: "Test de Son de Frappe", typeToTest: "Tapez ici pour tester...", savedMessage: "Paramètres enregistrés !", clickSound: "Son de Clic", typingSound: "Son de Frappe" },
      de: { welcome: "Willkommen!", description: "Klicken Sie auf das Zahnrad-Symbol, um die Einstellungen zu öffnen.", settingsTitle: "Einstellungen", openSettings: "Einstellungen öffnen", closeSettings: "Einstellungen schließen", appearance: "Erscheinungsbild", darkMode: "Dunkelmodus", textSize: "Textgröße", font: "Schriftart", language: "Sprache", languageLabel: "Sprache", preferences: "Präferenzen", notifications: "Benachrichtigungen", autoSave: "Auto-Speichern", soundEffects: "Soundeffekte", saveSettings: "Speichern", typingTest: "Tipp-Sound-Test", typeToTest: "Tippen Sie hier zum Testen...", savedMessage: "Einstellungen gespeichert!", clickSound: "Klickgeräusch", typingSound: "Tippgeräusch" },
      zh: { welcome: "欢迎！", description: "点击齿轮图标打开设置。", settingsTitle: "设置", openSettings: "打开设置", closeSettings: "关闭设置", appearance: "外观", darkMode: "深色模式", textSize: "字体大小", font: "字体", language: "语言", languageLabel: "语言", preferences: "偏好", notifications: "通知", autoSave: "自动保存", soundEffects: "音效", saveSettings: "保存", typingTest: "打字声音测试", typeToTest: "在此输入以测试...", savedMessage: "设置已保存！", clickSound: "点击声音", typingSound: "打字声音" },
      ja: { welcome: "ようこそ！", description: "歯車アイコンをクリックして設定を開きます。", settingsTitle: "設定", openSettings: "設定を開く", closeSettings: "設定を閉じる", appearance: "外観", darkMode: "ダークモード", textSize: "文字サイズ", font: "フォント", language: "言語", languageLabel: "言語", preferences: "環境設定", notifications: "通知", autoSave: "自動保存", soundEffects: "効果音", saveSettings: "保存", typingTest: "タイピング音テスト", typeToTest: "ここに入力してテスト...", savedMessage: "設定が保存されました！", clickSound: "クリック音", typingSound: "タイピング音" },
      ru: { welcome: "Добро пожаловать!", description: "Нажмите на значок шестеренки, чтобы открыть настройки.", settingsTitle: "Настройки", openSettings: "Открыть настройки", closeSettings: "Закрыть настройки", appearance: "Внешний вид", darkMode: "Темный режим", textSize: "Размер текста", font: "Шрифт", language: "Язык", languageLabel: "Язык", preferences: "Предпочтения", notifications: "Уведомления", autoSave: "Автосохранение", soundEffects: "Звуковые эффекты", saveSettings: "Сохранить", typingTest: "Тест звука набора текста", typeToTest: "Печатайте здесь для теста...", savedMessage: "Настройки сохранены!", clickSound: "Звук клика", typingSound: "Звук набора текста" },
      ar: { welcome: "أهلاً بك!", description: "انقر على أيقونة الترس لفتح الإعدادات.", settingsTitle: "الإعدادات", openSettings: "فتح الإعدادات", closeSettings: "إغلاق الإعدادات", appearance: "المظهر", darkMode: "الوضع الداكن", textSize: "حجم الخط", font: "الخط", language: "اللغة", languageLabel: "اللغة", preferences: "التفضيلات", notifications: "الإشعارات", autoSave: "حفظ تلقائي", soundEffects: "المؤثرات الصوتية", saveSettings: "حفظ", typingTest: "اختبار صوت الكتابة", typeToTest: "اكتب هنا للاختبار...", savedMessage: "تم حفظ الإعدادات!", clickSound: "صوت النقر", typingSound: "صوت الكتابة" },
      hi: { welcome: " आपका स्वागत है!", description: "सेटिंग्स खोलने के लिए गियर आइकन पर क्लिक करें।", settingsTitle: "सेटिंग्स", openSettings: "सेटिंग्स खोलें", closeSettings: "सेटिंग्स बंद करें", appearance: "दिखावट", darkMode: "डार्क मोड", textSize: "टेक्स्ट का आकार", font: "फ़ॉन्ट", language: "भाषा", languageLabel: "भाषा", preferences: "वरीयताएँ", notifications: "सूचनाएं", autoSave: "स्वतः सहेजें", soundEffects: "ध्वनि प्रभाव", saveSettings: "सहेजें", typingTest: "टाइपिंग ध्वनि परीक्षण", typeToTest: "परीक्षण के लिए यहां टाइप करें...", savedMessage: "सेटिंग्स सहेजी गईं!", clickSound: "क्लिक ध्वनि", typingSound: "टाइपिंग ध्वनि" },
      pt: { welcome: "Bem-vindo!", description: "Clique no ícone de engrenagem para abrir as configurações.", settingsTitle: "Configurações", openSettings: "Abrir Configurações", closeSettings: "Fechar Configurações", appearance: "Aparência", darkMode: "Modo Escuro", textSize: "Tamanho do Texto", font: "Fonte", language: "Idioma", languageLabel: "Idioma", preferences: "Preferências", notifications: "Notificações", autoSave: "Salvamento Automático", soundEffects: "Efeitos Sonoros", saveSettings: "Salvar", typingTest: "Teste de Som de Digitação", typeToTest: "Digite aqui para testar...", savedMessage: "Configurações salvas!", clickSound: "Som de Clique", typingSound: "Som de Digitação" },
      it: { welcome: "Benvenuto!", description: "Fai clic sull'icona a forma di ingranaggio per aprire le impostazioni.", settingsTitle: "Impostazioni", openSettings: "Apri Impostazioni", closeSettings: "Chiudi Impostazioni", appearance: "Aspetto", darkMode: "Modalità Scura", textSize: "Dimensione Testo", font: "Carattere", language: "Lingua", languageLabel: "Lingua", preferences: "Preferenze", notifications: "Notifiche", autoSave: "Salvataggio Automatico", soundEffects: "Effetti Sonori", saveSettings: "Salva", typingTest: "Test Suono Digitazione", typeToTest: "Scrivi qui per provare...", savedMessage: "Impostazioni salvate!", clickSound: "Suono del Clic", typingSound: "Suono di Digitazione" },
      ko: { welcome: "환영합니다!", description: "톱니바퀴 아이콘을 클릭하여 설정을 엽니다.", settingsTitle: "설정", openSettings: "설정 열기", closeSettings: "설정 닫기", appearance: "모양", darkMode: "다크 모드", textSize: "텍스트 크기", font: "글꼴", language: "언어", languageLabel: "언어", preferences: "기본 설정", notifications: "알림", autoSave: "자동 저장", soundEffects: "음향 효과", saveSettings: "저장", typingTest: "타이핑 소리 테스트", typeToTest: "여기에 입력하여 테스트하세요...", savedMessage: "설정이 저장되었습니다!", clickSound: "클릭 소리", typingSound: "타이핑 소리" },
      tr: { welcome: "Hoş geldiniz!", description: "Ayarları açmak için dişli simgesine tıklayın.", settingsTitle: "Ayarlar", openSettings: "Ayarları Aç", closeSettings: "Ayarları Kapat", appearance: "Görünüm", darkMode: "Karanlık Mod", textSize: "Metin Boyutu", font: "Yazı Tipi", language: "Dil", languageLabel: "Dil", preferences: "Tercihler", notifications: "Bildirimler", autoSave: "Otomatik Kaydet", soundEffects: "Ses Efektleri", saveSettings: "Kaydet", typingTest: "Yazma Sesi Testi", typeToTest: "Test etmek için buraya yazın...", savedMessage: "Ayarlar kaydedildi!", clickSound: "Tıklama Sesi", typingSound: "Yazma Sesi" },
      nl: { welcome: "Welkom!", description: "Klik op het tandwielpictogram om de instellingen te openen.", settingsTitle: "Instellingen", openSettings: "Instellingen openen", closeSettings: "Instellingen sluiten", appearance: "Uiterlijk", darkMode: "Donkere modus", textSize: "Tekstgrootte", font: "Lettertype", language: "Taal", languageLabel: "Taal", preferences: "Voorkeuren", notifications: "Meldingen", autoSave: "Automatisch opslaan", soundEffects: "Geluidseffecten", saveSettings: "Opslaan", typingTest: "Typgeluid Test", typeToTest: "Typ hier om te testen...", savedMessage: "Instellingen opgeslagen!", clickSound: "Klikgeluid", typingSound: "Typgeluid" },
      pl: { welcome: "Witaj!", description: "Kliknij ikonę koła zębatego, aby otworzyć ustawienia.", settingsTitle: "Ustawienia", openSettings: "Otwórz ustawienia", closeSettings: "Zamknij ustawienia", appearance: "Wygląd", darkMode: "Tryb ciemny", textSize: "Rozmiar tekstu", font: "Czcionka", language: "Język", languageLabel: "Język", preferences: "Preferencje", notifications: "Powiadomienia", autoSave: "Autozapis", soundEffects: "Efekty dźwiękowe", saveSettings: "Zapisz", typingTest: "Test dźwięku pisania", typeToTest: "Wpisz tutaj, aby przetestować...", savedMessage: "Ustawienia zapisane!", clickSound: "Dźwięk kliknięcia", typingSound: "Dźwięk pisania" },
      sv: { welcome: "Välkommen!", description: "Klicka på kugghjulsikonen för att öppna inställningar.", settingsTitle: "Inställningar", openSettings: "Öppna inställningar", closeSettings: "Stäng inställningar", appearance: "Utseende", darkMode: "Mörkt läge", textSize: "Textstorlek", font: "Teckensnitt", language: "Språk", languageLabel: "Språk", preferences: "Preferenser", notifications: "Notifieringar", autoSave: "Spara automatiskt", soundEffects: "Ljudeffekter", saveSettings: "Spara", typingTest: "Skrivljudtest", typeToTest: "Skriv här för att testa...", savedMessage: "Inställningar sparade!", clickSound: "Klickljud", typingSound: "Skrivljud" },
      vi: { welcome: "Chào mừng!", description: "Nhấp vào biểu tượng bánh răng để mở cài đặt.", settingsTitle: "Cài đặt", openSettings: "Mở Cài đặt", closeSettings: "Đóng Cài đặt", appearance: "Giao diện", darkMode: "Chế độ tối", textSize: "Cỡ chữ", font: "Phông chữ", language: "Ngôn ngữ", languageLabel: "Ngôn ngữ", preferences: "Tùy chọn", notifications: "Thông báo", autoSave: "Tự động lưu", soundEffects: "Hiệu ứng âm thanh", saveSettings: "Lưu", typingTest: "Kiểm tra âm thanh gõ phím", typeToTest: "Gõ vào đây để kiểm tra...", savedMessage: "Đã lưu cài đặt!", clickSound: "Âm thanh nhấp chuột", typingSound: "Âm thanh gõ phím" },
      th: { welcome: "ยินดีต้อนรับ!", description: "คลิกไอคอนรูปเฟืองเพื่อเปิดการตั้งค่า", settingsTitle: "การตั้งค่า", openSettings: "เปิดการตั้งค่า", closeSettings: "ปิดการตั้งค่า", appearance: "ลักษณะ", darkMode: "โหมดมืด", textSize: "ขนาดตัวอักษร", font: "แบบอักษร", language: "ภาษา", languageLabel: "ภาษา", preferences: "ค่ากำหนด", notifications: "การแจ้งเตือน", autoSave: "บันทึกอัตโนมัติ", soundEffects: "เอฟเฟกต์เสียง", saveSettings: "บันทึก", typingTest: "ทดสอบเสียงพิมพ์", typeToTest: "พิมพ์ที่นี่เพื่อทดสอบ...", savedMessage: "บันทึกการตั้งค่าแล้ว!", clickSound: "เสียงคลิก", typingSound: "เสียงพิมพ์" },
      id: { welcome: "Selamat Datang!", description: "Klik ikon roda gigi untuk membuka pengaturan.", settingsTitle: "Pengaturan", openSettings: "Buka Pengaturan", closeSettings: "Tutup Pengaturan", appearance: "Tampilan", darkMode: "Mode Gelap", textSize: "Ukuran Teks", font: "Font", language: "Bahasa", languageLabel: "Bahasa", preferences: "Preferensi", notifications: "Notifikasi", autoSave: "Simpan Otomatis", soundEffects: "Efek Suara", saveSettings: "Simpan", typingTest: "Tes Suara Mengetik", typeToTest: "Ketik di sini untuk menguji...", savedMessage: "Pengaturan disimpan!", clickSound: "Suara Klik", typingSound: "Suara Mengetik" },
      el: { welcome: "Καλώς ήρθατε!", description: "Κάντε κλικ στο εικονίδιο με το γρανάζι για να ανοίξετε τις ρυθμίσεις.", settingsTitle: "Ρυθμίσεις", openSettings: "Άνοιγμα Ρυθμίσεων", closeSettings: "Κλείσιμο Ρυθμίσεων", appearance: "Εμφάνιση", darkMode: "Σκοτεινή λειτουργία", textSize: "Μέγεθος κειμένου", font: "Γραμματοσειρά", language: "Γλώσσα", languageLabel: "Γλώσσα", preferences: "Προτιμήσεις", notifications: "Ειδοποιήσεις", autoSave: "Αυτόματη αποθήκευση", soundEffects: "Ηχητικά εφέ", saveSettings: "Αποθήκευση", typingTest: "Δοκιμή ήχου πληκτρολόγησης", typeToTest: "Πληκτρολογήστε εδώ για δοκιμή...", savedMessage: "Οι ρυθμίσεις αποθηκεύτηκαν!", clickSound: "Ήχος κλικ", typingSound: "Ήχος πληκτρολόγησης" },
      cs: { welcome: "Vítejte!", description: "Kliknutím na ikonu ozubeného kola otevřete nastavení.", settingsTitle: "Nastavení", openSettings: "Otevřít Nastavení", closeSettings: "Zavřít Nastavení", appearance: "Vzhled", darkMode: "Tmavý režim", textSize: "Velikost textu", font: "Písmo", language: "Jazyk", languageLabel: "Jazyk", preferences: "Předvolby", notifications: "Oznámení", autoSave: "Automatické ukládání", soundEffects: "Zvukové efekty", saveSettings: "Uložit", typingTest: "Test zvuku psaní", typeToTest: "Pište zde pro test...", savedMessage: "Nastavení uloženo!", clickSound: "Zvuk kliknutí", typingSound: "Zvuk psaní" },
      hu: { welcome: "Üdvözöljük!", description: "Kattintson a fogaskerék ikonra a beállítások megnyitásához.", settingsTitle: "Beállítások", openSettings: "Beállítások megnyitása", closeSettings: "Beállítások bezárása", appearance: "Megjelenés", darkMode: "Sötét mód", textSize: "Szövegméret", font: "Betűtípus", language: "Nyelv", languageLabel: "Nyelv", preferences: "Preferenciák", notifications: "Értesítések", autoSave: "Automatikus mentés", soundEffects: "Hanghatások", saveSettings: "Mentés", typingTest: "Gépelési hang teszt", typeToTest: "Ide írjon a teszteléshez...", savedMessage: "Beállítások elmentve!", clickSound: "Kattintás hangja", typingSound: "Gépelés hangja" },
      ro: { welcome: "Bun venit!", description: "Faceți clic pe pictograma roată dințată pentru a deschide setările.", settingsTitle: "Setări", openSettings: "Deschide Setări", closeSettings: "Închide Setări", appearance: "Aspect", darkMode: "Mod întunecat", textSize: "Dimensiune text", font: "Font", language: "Limbă", languageLabel: "Limbă", preferences: "Preferințe", notifications: "Notificări", autoSave: "Salvare automată", soundEffects: "Efecte sonore", saveSettings: "Salvare", typingTest: "Test sunet tastare", typeToTest: "Tastați aici pentru a testa...", savedMessage: "Setări salvate!", clickSound: "Sunet de clic", typingSound: "Sunet de tastare" },
      da: { welcome: "Velkommen!", description: "Klik på tandhjulsikonet for at åbne indstillinger.", settingsTitle: "Indstillinger", openSettings: "Åbn Indstillinger", closeSettings: "Luk Indstillinger", appearance: "Udseende", darkMode: "Mørk tilstand", textSize: "Tekststørrelse", font: "Skrifttype", language: "Sprog", languageLabel: "Sprog", preferences: "Præferencer", notifications: "Notifikationer", autoSave: "Gem automatisk", soundEffects: "Lydeffekter", saveSettings: "Gem", typingTest: "Test af tastelyd", typeToTest: "Skriv her for at teste...", savedMessage: "Indstillinger gemt!", clickSound: "Kliklyd", typingSound: "Tastelyd" },
      fi: { welcome: "Tervetuloa!", description: "Avaa asetukset napsauttamalla hammasrataskuvaketta.", settingsTitle: "Asetukset", openSettings: "Avaa Asetukset", closeSettings: "Sulje Asetukset", appearance: "Ulkoasu", darkMode: "Tumma tila", textSize: "Tekstin koko", font: "Fontti", language: "Kieli", languageLabel: "Kieli", preferences: "Asetukset", notifications: "Ilmoitukset", autoSave: "Automaattinen tallennus", soundEffects: "Äänitehosteet", saveSettings: "Tallenna", typingTest: "Kirjoitusäänen testi", typeToTest: "Kirjoita tähän testataksesi...", savedMessage: "Asetukset tallennettu!", clickSound: "Napsautusääni", typingSound: "Kirjoitusääni" },
      no: { welcome: "Velkommen!", description: "Klikk på tannhjulikonet for å åpne innstillinger.", settingsTitle: "Innstillinger", openSettings: "Åpne Innstillinger", closeSettings: "Lukk Innstillinger", appearance: "Utseende", darkMode: "Mørk modus", textSize: "Tekststørrelse", font: "Skrifttype", language: "Språk", languageLabel: "Språk", preferences: "Preferanser", notifications: "Varsler", autoSave: "Autolagring", soundEffects: "Lydeffekter", saveSettings: "Lagre", typingTest: "Test av skrivelyde", typeToTest: "Skriv her for å teste...", savedMessage: "Innstillinger lagret!", clickSound: "Klikkelyd", typingSound: "Skrivelyde" },
      he: { welcome: "ברוך הבא!", description: "לחץ על סמל גלגל השיניים כדי לפתוח את ההגדרות.", settingsTitle: "הגדרות", openSettings: "פתח הגדרות", closeSettings: "סגור הגדרות", appearance: "מראה", darkMode: "מצב כהה", textSize: "גודל טקסט", font: "גופן", language: "שפה", languageLabel: "שפה", preferences: "העדפות", notifications: "התראות", autoSave: "שמירה אוטומטית", soundEffects: "אפקטים קוליים", saveSettings: "שמור", typingTest: "בדיקת צליל הקלדה", typeToTest: "הקלד כאן לבדיקה...", savedMessage: "ההגדרות נשמרו!", clickSound: "צליל לחיצה", typingSound: "צליל הקלדה" },
      uk: { welcome: "Ласкаво просимо!", description: "Натисніть на іконку шестірні, щоб відкрити налаштування.", settingsTitle: "Налаштування", openSettings: "Відкрити Налаштування", closeSettings: "Закрити Налаштування", appearance: "Зовнішній вигляд", darkMode: "Темний режим", textSize: "Розмір тексту", font: "Шрифт", language: "Мова", languageLabel: "Мова", preferences: "Уподобання", notifications: "Сповіщення", autoSave: "Автозбереження", soundEffects: "Звукові ефекти", saveSettings: "Зберегти", typingTest: "Тест звуку друку", typeToTest: "Друкуйте тут для тестування...", savedMessage: "Налаштування збережено!", clickSound: "Звук кліку", typingSound: "Звук друку" },
      ms: { welcome: "Selamat Datang!", description: "Klik ikon gear untuk membuka tetapan.", settingsTitle: "Tetapan", openSettings: "Buka Tetapan", closeSettings: "Tutup Tetapan", appearance: "Penampilan", darkMode: "Mod Gelap", textSize: "Saiz Teks", font: "Fon", language: "Bahasa", languageLabel: "Bahasa", preferences: "Keutamaan", notifications: "Pemberitahuan", autoSave: "Simpan Auto", soundEffects: "Kesan Bunyi", saveSettings: "Simpan", typingTest: "Ujian Bunyi Menaip", typeToTest: "Taip di sini untuk menguji...", savedMessage: "Tetapan disimpan!", clickSound: "Bunyi Klik", typingSound: "Bunyi Menaip" },
      sk: { welcome: "Vitajte!", description: "Kliknutím na ikonu ozubeného kolesa otvorte nastavenia.", settingsTitle: "Nastavenia", openSettings: "Otvoriť Nastavenia", closeSettings: "Zavrieť Nastavenia", appearance: "Vzhľad", darkMode: "Tmavý režim", textSize: "Veľkosť textu", font: "Písmo", language: "Jazyk", languageLabel: "Jazyk", preferences: "Predvoľby", notifications: "Upozornenia", autoSave: "Automatické ukladanie", soundEffects: "Zvukové efekty", saveSettings: "Uložiť", typingTest: "Test zvuku písania", typeToTest: "Píšte sem pre test...", savedMessage: "Nastavenia uložené!", clickSound: "Zvuk kliknutia", typingSound: "Zvuk písania" },
      bg: { welcome: "Добре дошли!", description: "Кликнете върху иконата със зъбно колело, за да отворите настройките.", settingsTitle: "Настройки", openSettings: "Отвори Настройки", closeSettings: "Затвори Настройки", appearance: "Външен вид", darkMode: "Тъмен режим", textSize: "Размер на текста", font: "Шрифт", language: "Език", languageLabel: "Език", preferences: "Предпочитания", notifications: "Известия", autoSave: "Автоматично запазване", soundEffects: "Звукови ефекти", saveSettings: "Запази", typingTest: "Тест на звук при писане", typeToTest: "Пишете тук за тест...", savedMessage: "Настройките са запазени!", clickSound: "Звук при клик", typingSound: "Звук при писане" },
      lt: { welcome: "Sveiki atvykę!", description: "Spustelėkite krumpliaračio piktogramą, kad atidarytumėte nustatymus.", settingsTitle: "Nustatymai", openSettings: "Atidaryti Nustatymus", closeSettings: "Uždaryti Nustatymus", appearance: "Išvaizda", darkMode: "Tamsus režimas", textSize: "Teksto dydis", font: "Šriftas", language: "Kalba", languageLabel: "Kalba", preferences: "Nuostatos", notifications: "Pranešimai", autoSave: "Automatinis išsaugojimas", soundEffects: "Garso efektai", saveSettings: "Išsaugoti", typingTest: "Spausdinimo garso testas", typeToTest: "Rašykite čia, kad išbandytumėte...", savedMessage: "Nustatymai išsaugoti!", clickSound: "Paspaudimo garsas", typingSound: "Spausdinimo garsas" },
      sl: { welcome: "Dobrodošli!", description: "Kliknite na ikono zobnika, da odprete nastavitve.", settingsTitle: "Nastavitve", openSettings: "Odpri Nastavitve", closeSettings: "Zapri Nastavitve", appearance: "Videz", darkMode: "Temni način", textSize: "Velikost besedila", font: "Pisava", language: "Jezik", languageLabel: "Jezik", preferences: "Preference", notifications: "Obvestila", autoSave: "Samodejno shranjevanje", soundEffects: "Zvočni učinki", saveSettings: "Shrani", typingTest: "Test zvoka tipkanja", typeToTest: "Tipkajte tukaj za test...", savedMessage: "Nastavitve shranjene!", clickSound: "Zvok klika", typingSound: "Zvok tipkanja" },
      et: { welcome: "Tere tulemast!", description: "Seadete avamiseks klõpsake hammasrattaikoonil.", settingsTitle: "Seaded", openSettings: "Ava Seaded", closeSettings: "Sule Seaded", appearance: "Välimus", darkMode: "Tume režiim", textSize: "Teksti suurus", font: "Font", language: "Keel", languageLabel: "Keel", preferences: "Eelistused", notifications: "Märguanded", autoSave: "Automaatne salvestamine", soundEffects: "Heliefektid", saveSettings: "Salvesta", typingTest: "Trükkimisheli test", typeToTest: "Testimiseks trükkige siia...", savedMessage: "Seaded salvestatud!", clickSound: "Klikiheli", typingSound: "Trükkimisheli" },
      lv: { welcome: "Laipni lūdzam!", description: "Noklikšķiniet uz zobrata ikonas, lai atvērtu iestatījumus.", settingsTitle: "Iestatījumi", openSettings: "Atvērt Iestatījumus", closeSettings: "Aizvērt Iestatījumus", appearance: "Izskats", darkMode: "Tumšais režīms", textSize: "Teksta lielums", font: "Fonts", language: "Valoda", languageLabel: "Valoda", preferences: "Preferences", notifications: "Paziņojumi", autoSave: "Automātiska saglabāšana", soundEffects: "Skaņas efekti", saveSettings: "Saglabāt", typingTest: "Rakstīšanas skaņas tests", typeToTest: "Rakstiet šeit, lai testētu...", savedMessage: "Iestatījumi saglabāti!", clickSound: "Klikšķa skaņa", typingSound: "Rakstīšanas skaņa" },
      fa: { welcome: "خوش آمدید!", description: "برای باز کردن تنظیمات، روی نماد چرخ دنده کلیک کنید.", settingsTitle: "تنظیمات", openSettings: "باز کردن تنظیمات", closeSettings: "بستن تنظیمات", appearance: "ظاهر", darkMode: "حالت تاریک", textSize: "اندازه متن", font: "فونت", language: "زبان", languageLabel: "زبان", preferences: "ترجیحات", notifications: "اعلان‌ها", autoSave: "ذخیره خودکار", soundEffects: "جلوه‌های صوتی", saveSettings: "ذخیره", typingTest: "تست صدای تایپ", typeToTest: "برای تست اینجا تایپ کنید...", savedMessage: "تنظیمات ذخیره شد!", clickSound: "صدای کلیک", typingSound: "صدای تایپ" },
      bn: { welcome: "স্বাগতম!", description: "সেটিংস খুলতে গিয়ার আইকনে ক্লিক করুন।", settingsTitle: "সেটিংস", openSettings: "সেটিংস খুলুন", closeSettings: "সেটিংস বন্ধ করুন", appearance: "চেহারা", darkMode: "ডার্ক মোড", textSize: "লেখার আকার", font: "ফন্ট", language: "ভাষা", languageLabel: "ভাষা", preferences: "পছন্দসমূহ", notifications: "বিজ্ঞপ্তি", autoSave: "স্বয়ংক্রিয় সংরক্ষণ", soundEffects: "শব্দ প্রভাব", saveSettings: "সংরক্ষণ", typingTest: "টাইপিং শব্দ পরীক্ষা", typeToTest: "পরীক্ষার জন্য এখানে টাইপ করুন...", savedMessage: "সেটিংস সংরক্ষিত!", clickSound: "ক্লিক শব্দ", typingSound: "টাইপিং শব্দ" },
      gu: { welcome: "સ્વાગત છે!", description: "સેટિંગ્સ ખોલવા માટે ગિયર આઇકોન પર ક્લિક કરો.", settingsTitle: "સેટિંગ્સ", openSettings: "સેટિંગ્સ ખોલો", closeSettings: "સેટિંગ્સ બંધ કરો", appearance: "દેખાવ", darkMode: "ડાર્ક મોડ", textSize: "ટેક્સ્ટનું કદ", font: "ફોન્ટ", language: "ભાષા", languageLabel: "ભાષા", preferences: "પસંદગીઓ", notifications: "સૂચનાઓ", autoSave: "આપોઆપ સાચવો", soundEffects: "ધ્વનિ અસરો", saveSettings: "સાચવો", typingTest: "ટાઇપિંગ અવાજ પરીક્ષણ", typeToTest: "પરીક્ષણ માટે અહીં ટાઇપ કરો...", savedMessage: "સેટિંગ્સ સાચવવામાં આવી!", clickSound: "ક્લિક અવાજ", typingSound: "ટાઇપિંગ અવાજ" },
      ta: { welcome: "வருக!", description: "அமைப்புகளைத் திறக்க கியர் ஐகானைக் கிளிக் செய்க.", settingsTitle: "அமைப்புகள்", openSettings: "அமைப்புகளைத் திற", closeSettings: "அமைப்புகளை மூடு", appearance: "தோற்றம்", darkMode: "இருண்ட பயன்முறை", textSize: "உரை அளவு", font: "எழுத்துரு", language: "மொழி", languageLabel: "மொழி", preferences: "விருப்பத்தேர்வுகள்", notifications: "அறிவிப்புகள்", autoSave: "தானியங்கு சேமிப்பு", soundEffects: "ஒலி விளைவுகள்", saveSettings: "சேமி", typingTest: "தட்டச்சு ஒலி சோதனை", typeToTest: "சோதனை செய்ய இங்கே தட்டச்சு செய்க...", savedMessage: "அமைப்புகள் சேமிக்கப்பட்டன!", clickSound: "கிளிக் ஒலி", typingSound: "தட்டச்சு ஒலி" },
      te: { welcome: "స్వాగతం!", description: "సెట్టింగ్‌లను తెరవడానికి గేర్ చిహ్నంపై క్లిక్ చేయండి.", settingsTitle: "సెట్టింగ్‌లు", openSettings: "సెట్టింగ్‌లను తెరవండి", closeSettings: "సెట్టింగ్‌లను మూసివేయండి", appearance: "స్వరూపం", darkMode: "డార్క్ మోడ్", textSize: "వచన పరిమాణం", font: "ఫాంట్", language: "భాష", languageLabel: "భాష", preferences: "ప్రాధాన్యతలు", notifications: "ప్రకటనలు", autoSave: "ఆటో-సేవ్", soundEffects: "ధ్వని ప్రభావాలు", saveSettings: "సేవ్ చేయి", typingTest: "టైపింగ్ సౌండ్ టెస్ట్", typeToTest: "పరీక్షించడానికి ఇక్కడ టైప్ చేయండి...", savedMessage: "సెట్టింగ్‌లు సేవ్ చేయబడ్డాయి!", clickSound: "క్లిక్ సౌండ్", typingSound: "టైపింగ్ సౌండ్" },
      kn: { welcome: "ಸ್ವಾಗತ!", description: "ಸೆಟ್ಟಿಂಗ್‌ಗಳನ್ನು ತೆರೆಯಲು ಗೇರ್ ಐಕಾನ್ ಮೇಲೆ ಕ್ಲಿಕ್ ಮಾಡಿ.", settingsTitle: "ಸೆಟ್ಟಿಂಗ್‌ಗಳು", openSettings: "ಸೆಟ್ಟಿಂಗ್‌ಗಳನ್ನು ತೆರೆಯಿರಿ", closeSettings: "ಸೆಟ್ಟಿಂಗ್‌ಗಳನ್ನು ಮುಚ್ಚಿ", appearance: "தோற்றம்", darkMode: "ಡಾರ್ಕ್ ಮೋಡ್", textSize: "ಪಠ್ಯದ ಗಾತ್ರ", font: "ಫಾಂಟ್", language: "ಭಾಷೆ", languageLabel: "ಭಾಷೆ", preferences: "ಆದ್ಯತೆಗಳು", notifications: "ಅಧಿಸೂಚನೆಗಳು", autoSave: "ಸ್ವಯಂ ಉಳಿಸು", soundEffects: "ಧ್ವನಿ ಪರಿಣಾಮಗಳು", saveSettings: "ಉಳಿಸು", typingTest: "ಟೈಪಿಂಗ್ ಧ್ವನಿ ಪರೀಕ್ಷೆ", typeToTest: "ಪರೀಕ್ಷಿಸಲು ಇಲ್ಲಿ ಟೈಪ್ ಮಾಡಿ...", savedMessage: "ಸೆಟ್ಟಿಂಗ್‌ಗಳನ್ನು ಉಳಿಸಲಾಗಿದೆ!", clickSound: "ಕ್ಲಿಕ್ ಧ್ವನಿ", typingSound: "ಟೈಪಿಂಗ್ ಧ್ವನಿ" },
      mr: { welcome: "स्वागत आहे!", description: "सेटिंग्ज उघडण्यासाठी गीअर आयकॉनवर क्लिक करा.", settingsTitle: "सेटिंग्ज", openSettings: "सेटिंग्ज उघडा", closeSettings: "सेटिंग्ज बंद करा", appearance: "स्वरूप", darkMode: "डार्क मोड", textSize: "मजकूर आकार", font: "फॉन्ट", language: "भाषा", languageLabel: "भाषा", preferences: "प्राधान्ये", notifications: "सूचना", autoSave: "स्वयं-जतन", soundEffects: "ध्वनी प्रभाव", saveSettings: "जतन करा", typingTest: "टायपिंग ध्वनी चाचणी", typeToTest: "चाचणीसाठी येथे टाइप करा...", savedMessage: "सेटिंग्ज जतन केल्या!", clickSound: "क्लिक ध्वनी", typingSound: "टायपिंग ध्वनी" },
      ur: { welcome: "خوش آمدید!", description: "ترتیبات کھولنے کے لیے گیئر آئیکن پر کلک کریں۔", settingsTitle: "ترتیبات", openSettings: "ترتیبات کھولیں", closeSettings: "ترتیبات بند کریں", appearance: "ظاہری شکل", darkMode: "ڈارک موڈ", textSize: "متن کا سائز", font: "فونٹ", language: "زبان", languageLabel: "زبان", preferences: "ترجیحات", notifications: "اطلاعات", autoSave: "خودکار محفوظ کریں", soundEffects: "صوتی اثرات", saveSettings: "محفوظ کریں", typingTest: "ٹائپنگ ساؤنڈ ٹیسٹ", typeToTest: "جانچ کے لیے یہاں ٹائپ کریں...", savedMessage: "ترتیبات محفوظ ہو گئیں!", clickSound: "کلک ساؤنڈ", typingSound: "ٹائپنگ ساؤنڈ" },
      af: { welcome: "Welkom!", description: "Klik op die rat-ikoon om instellings oop te maak.", settingsTitle: "Instellings", openSettings: "Maak Instellings oop", closeSettings: "Maak Instellings toe", appearance: "Voorkoms", darkMode: "Donker modus", textSize: "Teksgrootte", font: "Font", language: "Taal", languageLabel: "Taal", preferences: "Voorkeure", notifications: "Kennisgewings", autoSave: "Stoor outomaties", soundEffects: "Klankeffekte", saveSettings: "Stoor", typingTest: "Tikklanktoets", typeToTest: "Tik hier om te toets...", savedMessage: "Instellings gestoor!", clickSound: "Klikklank", typingSound: "Tikklank" },
      sq: { welcome: "Mirë se vini!", description: "Klikoni ikonën e ingranazhit për të hapur cilësimet.", settingsTitle: "Cilësimet", openSettings: "Hap Cilësimet", closeSettings: "Mbyll Cilësimet", appearance: "Pamja", darkMode: "Modaliteti i errët", textSize: "Madhësia e tekstit", font: "Shkrimi", language: "Gjuha", languageLabel: "Gjuha", preferences: "Preferencat", notifications: "Njoftimet", autoSave: "Ruajtje automatike", soundEffects: "Efektet zanore", saveSettings: "Ruaj", typingTest: "Testi i zërit të shtypjes", typeToTest: "Shtypni këtu për të testuar...", savedMessage: "Cilësimet u ruajtën!", clickSound: "Zëri i klikimit", typingSound: "Zëri i shtypjes" },
      hy: { welcome: "Բարի գալուստ:", description: "Կտտացրեք փոխանցման պատկերակին՝ կարգավորումները բացելու համար:", settingsTitle: "Կարգավորումներ", openSettings: "Բացել Կարգավորումները", closeSettings: "Փակել Կարգավորումները", appearance: "Արտաքին տեսք", darkMode: "Մութ ռեժիմ", textSize: "Տեքստի չափը", font: "Տառատեսակ", language: "Լեզու", languageLabel: "Լեզու", preferences: "Նախապատվություններ", notifications: "Ծանուցումներ", autoSave: "Ավտոմատ պահպանում", soundEffects: "Ձայնային էֆեկտներ", saveSettings: "Պահպանել", typingTest: "Մուտքագրման ձայնի թեստ", typeToTest: "Թեստավորման համար մուտքագրեք այստեղ...", savedMessage: "Կարգավորումները պահպանված են:", clickSound: "Կտտոցի ձայն", typingSound: "Մուտքագրման ձայն" },
      az: { welcome: "Xoş gəlmisiniz!", description: "Parametrləri açmaq üçün dişli çarx işarəsinə klikləyin.", settingsTitle: "Parametrlər", openSettings: "Parametrləri Aç", closeSettings: "Parametrləri Bağla", appearance: "Görünüş", darkMode: "Qaranlıq rejim", textSize: "Mətn ölçüsü", font: "Şrift", language: "Dil", languageLabel: "Dil", preferences: "Üstünlüklər", notifications: "Bildirişlər", autoSave: "Avtomatik yadda saxla", soundEffects: "Səs effektləri", saveSettings: "Yadda saxla", typingTest: "Yazı səsi testi", typeToTest: "Test etmək üçün buraya yazın...", savedMessage: "Parametrlər yadda saxlandı!", clickSound: "Klik səsi", typingSound: "Yazı səsi" },
      eu: { welcome: "Ongi etorri!", description: "Egin klik engranajearen ikonoan ezarpenak irekitzeko.", settingsTitle: "Ezarpenak", openSettings: "Ireki Ezarpenak", closeSettings: "Itxi Ezarpenak", appearance: "Itxura", darkMode: "Modu iluna", textSize: "Testuaren tamaina", font: "Letra-tipoa", language: "Hizkuntza", languageLabel: "Hizkuntza", preferences: "Lehentasunak", notifications: "Jakinarazpenak", autoSave: "Automatikoki gorde", soundEffects: "Soinu-efektuak", saveSettings: "Gorde", typingTest: "Idazketa-soinuaren proba", typeToTest: "Idatzi hemen probatzeko...", savedMessage: "Ezarpenak gordeta!", clickSound: "Klik-soinua", typingSound: "Idazketa-soinua" },
      be: { welcome: "Сардэчна запрашаем!", description: "Націсніце на значок шасцярэнькі, каб адкрыць налады.", settingsTitle: "Налады", openSettings: "Адкрыць Налады", closeSettings: "Закрыць Налады", appearance: "Знешні выгляд", darkMode: "Цёмны рэжым", textSize: "Памер тэксту", font: "Шрыфт", language: "Мова", languageLabel: "Мова", preferences: "Параметры", notifications: "Апавяшчэнні", autoSave: "Аўтазахаванне", soundEffects: "Гукавыя эфекты", saveSettings: "Захаваць", typingTest: "Тэст гуку набору тэксту", typeToTest: "Друкуйце тут для тэставання...", savedMessage: "Налады захаваны!", clickSound: "Гук пстрычкі", typingSound: "Гук набору" },
      bs: { welcome: "Dobrodošli!", description: "Kliknite na ikonu zupčanika da otvorite postavke.", settingsTitle: "Postavke", openSettings: "Otvori Postavke", closeSettings: "Zatvori Postavke", appearance: "Izgled", darkMode: "Tamni način", textSize: "Veličina teksta", font: "Font", language: "Jezik", languageLabel: "Jezik", preferences: "Preference", notifications: "Obavijesti", autoSave: "Automatsko spremanje", soundEffects: "Zvučni efekti", saveSettings: "Spremi", typingTest: "Test zvuka kucanja", typeToTest: "Kucajte ovdje za test...", savedMessage: "Postavke spremljene!", clickSound: "Zvuk klika", typingSound: "Zvuk kucanja" },
      ca: { welcome: "Benvingut!", description: "Feu clic a la icona de l'engranatge per obrir la configuració.", settingsTitle: "Configuració", openSettings: "Obre la Configuració", closeSettings: "Tanca la Configuració", appearance: "Aparença", darkMode: "Mode fosc", textSize: "Mida del text", font: "Font", language: "Idioma", languageLabel: "Idioma", preferences: "Preferències", notifications: "Notificacions", autoSave: "Desa automàticament", soundEffects: "Efectes de so", saveSettings: "Desa", typingTest: "Prova de so de mecanografia", typeToTest: "Escriviu aquí per provar...", savedMessage: "Configuració desada!", clickSound: "So de clic", typingSound: "So de mecanografia" },
      hr: { welcome: "Dobrodošli!", description: "Kliknite na ikonu zupčanika za otvaranje postavki.", settingsTitle: "Postavke", openSettings: "Otvori Postavke", closeSettings: "Zatvori Postavke", appearance: "Izgled", darkMode: "Tamni način", textSize: "Veličina teksta", font: "Font", language: "Jezik", languageLabel: "Jezik", preferences: "Preferencije", notifications: "Obavijesti", autoSave: "Automatsko spremanje", soundEffects: "Zvučni efekti", saveSettings: "Spremi", typingTest: "Test zvuka tipkanja", typeToTest: "Tipkajte ovdje za test...", savedMessage: "Postavke spremljene!", clickSound: "Zvuk klika", typingSound: "Zvuk tipkanja" },
      is: { welcome: "Velkomin!", description: "Smelltu á gír-táknið til að opna stillingar.", settingsTitle: "Stillingar", openSettings: "Opna Stillingar", closeSettings: "Loka Stillingum", appearance: "Útlit", darkMode: "Dökk stilling", textSize: "Leturstærð", font: "Leturgerð", language: "Tungumál", languageLabel: "Tungumál", preferences: "Valmöguleikar", notifications: "Tilkynningar", autoSave: "Vista sjálfkrafa", soundEffects: "Hljóðbrellur", saveSettings: "Vista", typingTest: "Próf á innsláttarhljóði", typeToTest: "Sláðu inn hér til að prófa...", savedMessage: "Stillingar vistaðar!", clickSound: "Smellihljóð", typingSound: "Innsláttarhljóð" },
      ka: { welcome: "კეთილი იყოს თქვენი მობრძანება!", description: "დააჭირეთ გადაცემათა კოლოფის ხატულას პარამეტრების გასახსნელად.", settingsTitle: "პარამეტრები", openSettings: "პარამეტრების გახსნა", closeSettings: "პარამეტრების დახურვა", appearance: "გარეგნობა", darkMode: "ბნელი რეჟიმი", textSize: "ტექსტის ზომა", font: "შრიფტი", language: "ენა", languageLabel: "ენა", preferences: "უპირატესობები", notifications: "შეტყობინებები", autoSave: "ავტომატური შენახვა", soundEffects: "ხმოვანი ეფექტები", saveSettings: "შენახვა", typingTest: "აკრეფის ხმის ტესტი", typeToTest: "ტესტირებისთვის აკრიფეთ აქ...", savedMessage: "პარამეტრები შენახულია!", clickSound: "დაწკაპუნების ხმა", typingSound: "აკრეფის ხმა" },
      km: { welcome: "សូម​ស្វាគមន៍!", description: "ចុច​រូប​ស្ពឺ​để​បើក​ការ​កំណត់។", settingsTitle: "ការ​កំណត់", openSettings: "បើក​ការ​កំណត់", closeSettings: "បិទ​ការ​កំណត់", appearance: "រូបរាង", darkMode: "មុខងារ​ងងឹត", textSize: "ទំហំ​អក្សរ", font: "ពុម្ព​អਕ្សរ", language: "ភាសា", languageLabel: "ភាសា", preferences: "ចំណូល​ចិត្ត", notifications: "ការ​ជូន​ដំណឹង", autoSave: "រក្សា​ទុក​ដោយ​ស្វ័យប្រវត្តិ", soundEffects: "បែបផែន​សំឡេង", saveSettings: "រក្សាទុក", typingTest: "តេស្ត​សំឡេង​វាយ​អក្សរ", typeToTest: "វាយ​នៅ​ទីនេះ​để​តេស្ត...", savedMessage: "ការ​កំណត់​ត្រូវ​បាន​រក្សា​ទុក!", clickSound: "សំឡេង​ចុច", typingSound: "សំឡេង​វាយ​អក្សរ" },
      lo: { welcome: "ຍິນດີຕ້ອນຮັບ!", description: "ຄລິກທີ່ໄອຄອນເກຍເພື່ອເປີດການຕັ້ງຄ່າ.", settingsTitle: "ການຕັ້ງຄ່າ", openSettings: "ເປີດການຕັ້ງຄ່າ", closeSettings: "ປິດການຕັ້ງຄ່າ", appearance: "ຮູບລັກ", darkMode: "ໂໝດມືດ", textSize: "ຂະໜາດຕົວໜັງສື", font: "ຟອນ", language: "ພາສາ", languageLabel: "ພາສາ", preferences: "ຄວາມມັກ", notifications: "ການແຈ້ງເຕືອນ", autoSave: "ບັນທຶກອັດຕະໂນມັດ", soundEffects: "ເອັບເຟັກສຽງ", saveSettings: "ບັນທຶກ", typingTest: "ທົດສອບສຽງພິມ", typeToTest: "ພິມທີ່ນີ້ເພື່ອທົດສອບ...", savedMessage: "ບັນທຶກການຕັ້ງຄ່າແລ້ວ!", clickSound: "ສຽງຄລິກ", typingSound: "ສຽງພິມ" },
      mk: { welcome: "Добредојдовте!", description: "Кликнете на иконата за менувач за да ги отворите поставките.", settingsTitle: "Поставки", openSettings: "Отвори Поставки", closeSettings: "Затвори Поставки", appearance: "Изглед", darkMode: "Темен режим", textSize: "Големина на текст", font: "Фонт", language: "Јазик", languageLabel: "Јазик", preferences: "Преференции", notifications: "Известувања", autoSave: "Автоматско зачувување", soundEffects: "Звучни ефекти", saveSettings: "Зачувај", typingTest: "Тест на звук на пишување", typeToTest: "Пишувајте тука за тест...", savedMessage: "Поставките се зачувани!", clickSound: "Звук на клик", typingSound: "Звук на пишување" },
      mn: { welcome: "Тавтай морилно уу!", description: "Тохиргоог нээхийн тулд араа дүрс дээр дарна уу.", settingsTitle: "Тохиргоо", openSettings: "Тохиргоог нээх", closeSettings: "Тохиргоог хаах", appearance: "Гадаад байдал", darkMode: "Харанхуй горим", textSize: "Текстийн хэмжээ", font: "Фонт", language: "Хэл", languageLabel: "Хэл", preferences: "Тохируулга", notifications: "Мэдэгдэл", autoSave: "Автомат хадгалалт", soundEffects: "Дууны эффект", saveSettings: "Хадгалах", typingTest: "Бичих дууны тест", typeToTest: "Туршихын тулд энд бичнэ үү...", savedMessage: "Тохиргоо хадгалагдлаа!", clickSound: "Товших чимээ", typingSound: "Бичих чимээ" },
      ne: { welcome: "स्वागत छ!", description: "सेटिङहरू खोल्न गियर आइकनमा क्लिक गर्नुहोस्।", settingsTitle: "सेटिङहरू", openSettings: "सेटिङहरू खोल्नुहोस्", closeSettings: "सेटिङहरू बन्द गर्नुहोस्", appearance: "रूप", darkMode: "डार्क मोड", textSize: "पाठ आकार", font: "फन्ट", language: "भाषा", languageLabel: "भाषा", preferences: "प्राथमिकताहरू", notifications: "सूचनाहरू", autoSave: "स्वत: बचत", soundEffects: "ध्वनि प्रभावहरू", saveSettings: "बचत गर्नुहोस्", typingTest: "टाइपिङ ध्वनि परीक्षण", typeToTest: "परीक्षण गर्न यहाँ टाइप गर्नुहोस्...", savedMessage: "सेटिङहरू बचत गरियो!", clickSound: "क्लिक ध्वनि", typingSound: "टाइपिంగ్ ध्वनि" },
      sr: { welcome: "Добродошли!", description: "Кликните на икону зупчаника да бисте отворили подешавања.", settingsTitle: "Подешавања", openSettings: "Отвори Подешавања", closeSettings: "Затвори Подешавања", appearance: "Изглед", darkMode: "Тамни режим", textSize: "Величина текста", font: "Фонт", language: "Језик", languageLabel: "Језик", preferences: "Преференце", notifications: "Обавештења", autoSave: "Аутоматско чување", soundEffects: "Звучни ефекти", saveSettings: "Сачувај", typingTest: "Тест звука куцања", typeToTest: "Куцајте овде за тест...", savedMessage: "Подешавања сачувана!", clickSound: "Звук клика", typingSound: "Звук куцања" },
      si: { welcome: "සාදරයෙන් පිළිගනිමු!", description: "සැකසුම් විවෘත කිරීමට ගියර් නිරූපකය ක්ලික් කරන්න.", settingsTitle: "සැකසුම්", openSettings: "සැකසුම් විවෘת කරන්න", closeSettings: "සැකසුම් වසන්න", appearance: "පෙනුම", darkMode: "අඳුරු ප්‍රකාරය", textSize: "පෙළ ප්‍රමාණය", font: "අකුරු", language: "භାෂාව", languageLabel: "භାෂාව", preferences: "подобання", notifications: "දැනුම්දීම්", autoSave: "ස්වයංක්‍රීයව සුරකින්න", soundEffects: "ශබ්ද ප්‍රයෝග", saveSettings: "සුරකින්න", typingTest: "ටයිප් කිරීමේ ශබ්ද පරීක්ෂණය", typeToTest: "පරීක්ෂා කිරීමට මෙතැන ටයිප් කරන්න...", savedMessage: "සැකසුම් සුරකින ලදි!", clickSound: "ක්ලික් ශබ්දය", typingSound: "ਟਾਈಪ್ කිරීමේ ශබ්දය" },
      sw: { welcome: "Karibu!", description: "Bofya ikoni ya gia ili kufungua mipangilio.", settingsTitle: "Mipangilio", openSettings: "Fungua Mipangilio", closeSettings: "Funga Mipangilio", appearance: "Mwonekano", darkMode: "Hali ya Giza", textSize: "Ukubwa wa Maandishi", font: "Fonti", language: "Lugha", languageLabel: "Lugha", preferences: "Mapendeleo", notifications: "Arifa", autoSave: "Hifadhi Kiotomatiki", soundEffects: "Athari za Sauti", saveSettings: "Hifadhi", typingTest: "Jaribio la Sauti ya Kuandika", typeToTest: "Andika hapa ili ujaribu...", savedMessage: "Mipangilio imehifadhiwa!", clickSound: "Sauti ya Kubofya", typingSound: "Sauti ya Kuandika" },
      uz: { welcome: "Xush kelibsiz!", description: "Sozlamalarni ochish uchun tishli g'ildirak belgisini bosing.", settingsTitle: "Sozlamalar", openSettings: "Sozlamalarni Ochish", closeSettings: "Sozlamalarni Yopish", appearance: "Ko'rinish", darkMode: "Qorong'u rejim", textSize: "Matn hajmi", font: "Shrift", language: "Til", languageLabel: "Til", preferences: "Afzalliklar", notifications: "Bildirishnomalar", autoSave: "Avtomatik saqlash", soundEffects: "Ovoz effektlari", saveSettings: "Saqlash", typingTest: "Yozish ovozi sinovi", typeToTest: "Sinov uchun shu yerga yozing...", savedMessage: "Sozlamalar saqlandi!", clickSound: "Chertish ovozi", typingSound: "Yozish ovozi" },
      zu: { welcome: "Siyakwamukela!", description: "Chofoza isithonjana segiya ukuze uvule izilungiselelo.", settingsTitle: "Izilungiselelo", openSettings: "Vula Izilungiselelo", closeSettings: "Vala Izilungiselelo", appearance: "Ukubukeka", darkMode: "Imodi emnyama", textSize: "Usayizi wombhalo", font: "Ifonti", language: "Ulimi", languageLabel: "Ulimi", preferences: "Okuthandwayo", notifications: "Izaziso", autoSave: "Londoloza ngokuzenzakalela", soundEffects: "Imisindo", saveSettings: "Londoloza", typingTest: "Ukuhlolwa komsindo wokuthayipha", typeToTest: "Thayipha lapha ukuze uhlole...", savedMessage: "Izilungiselelo zilondoloziwe!", clickSound: "Umsindo wokuchofoza", typingSound: "Umsindo wokuthayipha" }
  };
  // Expose translations globally so Global.js can apply language changes across pages
  try { window.TRANSLATIONS = TRANSLATIONS; } catch (e) { /* ignore if not allowed */ }

  
  // ---------- DOM population ----------
  function populateDropdown(selectElement, options) {
    if (!selectElement) return;
    selectElement.innerHTML = "";
    options.forEach(option => {
      const opt = document.createElement("option");
      opt.value = Array.isArray(option) ? option[0] : option.value;
      opt.textContent = Array.isArray(option) ? option[1] : option.label;
      selectElement.appendChild(opt);
    });
  }

  // Populate sound dropdowns
  // (now handled in initialize() function below)

  // ---------- Persistence ----------
  const LOCAL_KEY = "user_settings_v3";

  function saveLocal(settingsObj) {
    try {
      localStorage.setItem(LOCAL_KEY, JSON.stringify(settingsObj));
      // Dispatch a same-tab event so other scripts in this tab (e.g. Global.js)
      // can react immediately without waiting for storage events (which
      // only fire in other tabs).
      try {
        window.dispatchEvent(new CustomEvent('user_settings_v3_changed', { detail: settingsObj }));
      } catch (e) {
        // ignore
      }
    } catch (e) {
      console.warn("Failed to save settings locally", e);
    }
  }

  function loadLocal() {
    try {
      const raw = localStorage.getItem(LOCAL_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }
  
  // ---------- Settings Logic ----------
  function collectSettingsFromUI() {
    return {
      theme: themeSwitchCheckbox?.checked ? "dark" : "light",
      textSize: textSize?.value || "16",
      fontFamily: fontFamily?.value || FONT_LIST[0].value,
      language: langSelect?.value || "en",
      notifications: notifToggle?.checked ?? true,
      autoSave: autoSaveToggle?.checked ?? true,
      soundEffects: soundEffectsToggle?.checked ?? true,
      clickSound: clickSoundSelect?.value || SOUND_OPTIONS.click[0].value,
      typingSound: typingSoundSelect?.value || SOUND_OPTIONS.typing[0].value,
    };
  }
  
  function applySettingsToUI(settings) {
    if (!settings) return;
    
    // Theme
    document.documentElement.classList.toggle("dark-theme", settings.theme === "dark");
    if(themeSwitchCheckbox) themeSwitchCheckbox.checked = settings.theme === "dark";

    // Text size
    if(textSize && settings.textSize) {
      textSize.value = settings.textSize;
      // Apply to root element so rem-based sizing updates everywhere
      document.documentElement.style.fontSize = `${settings.textSize}px`;
    }
    
    // Font family
    const fontVal = settings.fontFamily || FONT_LIST[0].value;
    if(fontFamily) fontFamily.value = fontVal;
    document.body.style.fontFamily = fontVal;

    // Language
    if(langSelect) langSelect.value = settings.language || 'en';
    translatePage(settings.language || 'en');

    // Toggles
    if(notifToggle) notifToggle.checked = !!settings.notifications;
    if(autoSaveToggle) autoSaveToggle.checked = !!settings.autoSave;
    if(soundEffectsToggle) soundEffectsToggle.checked = !!settings.soundEffects;

    // Sound selectors
    const clickVal = settings.clickSound || SOUND_OPTIONS.click[0].value;
    if(clickSoundSelect) clickSoundSelect.value = clickVal;
    if (activeSounds.click.src !== clickVal) activeSounds.click.src = clickVal;

    const typingVal = settings.typingSound || SOUND_OPTIONS.typing[0].value;
    if(typingSoundSelect) typingSoundSelect.value = typingVal;
    if (activeSounds.typing.src !== typingVal) activeSounds.typing.src = typingVal;

    if(actionBtn) actionBtn.style.display = settings.autoSave ? "none" : "flex";
  }


  function translatePage(langCode = "en") {
    const dict = TRANSLATIONS[langCode] || TRANSLATIONS.en;
    qa("[data-i18n]").forEach(el => {
      const key = el.getAttribute("data-i18n");
      if (dict[key]) el.textContent = dict[key];
    });
    qa("[data-i18n-title]").forEach(el => {
      const key = el.getAttribute("data-i18n-title");
      if(dict[key]) {
        el.setAttribute('aria-label', dict[key]);
        el.setAttribute('title', dict[key]);
      }
    });
    if (typingBox) {
        typingBox.placeholder = dict.typeToTest || TRANSLATIONS.en.typeToTest;
    }
  }

  // ---------- Event Handlers ----------
  function handleSettingsChange() {
    const settings = collectSettingsFromUI();
    applySettingsToUI(settings);
    if (settings.autoSave) {
      saveLocal(settings);
    }
  }

  function handleSaveClick() {
    const settings = collectSettingsFromUI();
    saveLocal(settings);
    maybePlay(UI_SOUNDS.save);
    const lang = settings.language || 'en';
    const savedMessage = TRANSLATIONS[lang]?.savedMessage || TRANSLATIONS.en.savedMessage;
    
    // Create a temporary toast message
    const toast = document.createElement('div');
    toast.textContent = savedMessage;
    toast.style.cssText = `
      position: fixed;
      bottom: -100px;
      left: 50%;
      transform: translateX(-50%);
      padding: 12px 25px;
      border-radius: 8px;
      background-color: var(--c-accent, #D00000);
      color: white;
      font-weight: 500;
      box-shadow: 0 5px 15px rgba(0,0,0,0.2);
      transition: bottom 0.5s ease-in-out;
      z-index: 3000;
    `;
    document.body.appendChild(toast);

    setTimeout(() => { toast.style.bottom = '30px'; }, 10);
    setTimeout(() => {
        toast.style.bottom = '-100px';
        setTimeout(() => toast.remove(), 500);
    }, 3000);

    if(island) island.classList.add("hidden");
  }

  function wireUIEvents() {
    if (settingsBtn) {
      settingsBtn.addEventListener("click", () => {
        if (island) {
          island.classList.toggle("hidden");
          maybePlay(UI_SOUNDS.settings);
        }
      });
    }

    if (closeBtn) {
      closeBtn.addEventListener("click", () => {
        if(island) island.classList.add("hidden");
        maybePlay(UI_SOUNDS.settings);
      });
    }

    if(actionBtn) {
      actionBtn.addEventListener("click", handleSaveClick);
    }

    // Universal click handler
    document.body.addEventListener('click', (e) => {
        const customSoundElements = [
            '#settingsButton', 
            '#closeIsland', 
            '#actionBtn',
            'input[type="checkbox"]'
        ].join(',');

        if (!e.target.closest(customSoundElements)) {
            maybePlay('click');
        }
    });
    
  // Change handlers for inputs
  const inputs = [themeSwitchCheckbox, textSize, langSelect, notifToggle, autoSaveToggle, soundEffectsToggle, fontFamily, clickSoundSelect, typingSoundSelect];
    inputs.forEach(el => {
        if(el) {
            el.addEventListener("change", () => {
                if (el.type === 'checkbox') {
                  maybePlay(UI_SOUNDS.toggle);
                }
                handleSettingsChange();
            });
        }
    });

    // Keydown for typing test and escape key
    document.addEventListener("keydown", (ev) => {
      if (ev.target.matches('input[type="text"], textarea')) {
        const skipKeys = new Set(["Shift", "Control", "Alt", "Meta", "CapsLock", "Tab", "Escape"]);
        if (skipKeys.has(ev.key)) return;
        maybePlay('typing');
      } else if (ev.key === "Escape" && island && !island.classList.contains("hidden")) {
        island.classList.add("hidden");
        maybePlay(UI_SOUNDS.settings);
      }
    });
  }

  // ---------- Initialization ----------
  function initialize() {
  populateDropdown(langSelect, LANG_LIST);
  populateDropdown(textSize, FONT_SIZES);
  populateDropdown(fontFamily, FONT_LIST);
    populateDropdown(clickSoundSelect, SOUND_OPTIONS.click);
    populateDropdown(typingSoundSelect, SOUND_OPTIONS.typing);

    const defaultSettings = {
      theme: "light",
      textSize: "16",
      fontFamily: FONT_LIST[0].value,
      language: "en",
      notifications: true,
      autoSave: true,
      soundEffects: true,
      clickSound: SOUND_OPTIONS.click[0].value,
      typingSound: SOUND_OPTIONS.typing[0].value,
    };
    
    const loadedSettings = loadLocal();
    const settings = { ...defaultSettings, ...loadedSettings };

    applySettingsToUI(settings);
    wireUIEvents();

    setTimeout(() => {
        if (document.documentElement) {
          document.documentElement.classList.remove('no-transition');
        }
    }, 100);
  }

  initialize();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", setupSettingsPanel);
} else {
  setupSettingsPanel();
}

        document.addEventListener('DOMContentLoaded', function() {
            const bubbles = document.querySelectorAll('.bubble');
            const pages = document.querySelectorAll('.page');

            // Add styles for the ripple effect once
            const style = document.createElement('style');
            style.textContent = `
                .bubble .ripple {
                    position: absolute;
                    border-radius: 50%;
                    background: rgba(255, 255, 255, 0.6);
                    transform: scale(0);
                    animation: ripple-animation 0.6s linear;
                    pointer-events: none;
                }
                @keyframes ripple-animation { to { transform: scale(2.5); opacity: 0; } }
            `;
            document.head.appendChild(style);

            // Add a single, smarter event listener to each bubble
            bubbles.forEach(bubble => {
                bubble.addEventListener('click', function(e) {
                    
                    // --- Smart Navigation Logic ---
                    const pageId = this.getAttribute('data-page');
                    const targetPage = document.getElementById(pageId);

                    // Check if a content section with the target ID exists on this page
                    if (targetPage) {
                        // If it exists, prevent the link from navigating and switch the view
                        e.preventDefault();
                        
                        bubbles.forEach(b => b.classList.remove('active'));
                        this.classList.add('active');
                        
                        pages.forEach(page => page.classList.remove('active'));
                        targetPage.classList.add('active');
                    }
                    // If targetPage is null, the 'e.preventDefault()' is skipped,
                    // and the browser will navigate to the link's 'href' as normal.


                    // --- Ripple Effect Logic ---
                    const ripple = document.createElement('span');
                    const rect = this.getBoundingClientRect();
                    const size = Math.max(rect.width, rect.height);
                    const x = e.clientX - rect.left - size / 2;
                    const y = e.clientY - rect.top - size / 2;
                    
                    ripple.style.width = ripple.style.height = size + 'px';
                    ripple.style.left = x + 'px';
                    ripple.style.top = y + 'px';
                    ripple.classList.add('ripple');
                    
                    const existingRipple = this.querySelector('.ripple');
                    if (existingRipple) existingRipple.remove();
                    
                    this.appendChild(ripple);
                    setTimeout(() => { ripple.remove(); }, 600);
                });
            });
        });