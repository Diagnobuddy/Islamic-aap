// ============ QURAN MODULE ============

let quranData = {
  arabic: null,
  english: null,
  hindi: null,
  urdu: null
};

let currentSurah = 1;
let currentTranslation = 'hindi';

// Surah names (114)
const SURAH_NAMES = [
  "Al-Fatihah","Al-Baqarah","Aal-Imran","An-Nisa","Al-Maidah","Al-Anam",
  "Al-Araf","Al-Anfal","At-Taubah","Yunus","Hud","Yusuf","Ar-Rad","Ibrahim",
  "Al-Hijr","An-Nahl","Al-Isra","Al-Kahf","Maryam","Ta-Ha","Al-Anbiya",
  "Al-Hajj","Al-Muminun","An-Nur","Al-Furqan","Ash-Shuara","An-Naml",
  "Al-Qasas","Al-Ankabut","Ar-Rum","Luqman","As-Sajdah","Al-Ahzab","Saba",
  "Fatir","Ya-Sin","As-Saffat","Sad","Az-Zumar","Ghafir","Fussilat",
  "Ash-Shura","Az-Zukhruf","Ad-Dukhan","Al-Jathiyah","Al-Ahqaf","Muhammad",
  "Al-Fath","Al-Hujurat","Qaf","Adh-Dhariyat","At-Tur","An-Najm","Al-Qamar",
  "Ar-Rahman","Al-Waqiah","Al-Hadid","Al-Mujadilah","Al-Hashr","Al-Mumtahanah",
  "As-Saff","Al-Jumuah","Al-Munafiqun","At-Taghabun","At-Talaq","At-Tahrim",
  "Al-Mulk","Al-Qalam","Al-Haqqah","Al-Maarij","Nuh","Al-Jinn","Al-Muzzammil",
  "Al-Muddaththir","Al-Qiyamah","Al-Insan","Al-Mursalat","An-Naba","An-Naziat",
  "Abasa","At-Takwir","Al-Infitar","Al-Mutaffifin","Al-Inshiqaq","Al-Buruj",
  "At-Tariq","Al-Ala","Al-Ghashiyah","Al-Fajr","Al-Balad","Ash-Shams",
  "Al-Lail","Ad-Duha","Ash-Sharh","At-Tin","Al-Alaq","Al-Qadr","Al-Bayyinah",
  "Az-Zalzalah","Al-Adiyat","Al-Qariah","At-Takathur","Al-Asr","Al-Humazah",
  "Al-Fil","Quraish","Al-Maun","Al-Kauthar","Al-Kafirun","An-Nasr",
  "Al-Lahab","Al-Ikhlas","Al-Falaq","An-Nas"
];

// Load all Quran translations
async function loadQuranData() {
  try {
    if (!quranData.arabic) {
      const [arabic, english, hindi, urdu] = await Promise.all([
        fetch('data/quran/quran-arabic.json').then(r => r.json()),
        fetch('data/quran/quran-english.json').then(r => r.json()),
        fetch('data/quran/quran-hindi.json').then(r => r.json()),
        fetch('data/quran/quran-urdu.json').then(r => r.json())
      ]);
      quranData = { arabic, english, hindi, urdu };
    }
    return quranData;
  } catch (e) {
    console.error('Quran load error:', e);
    return null;
  }
}

// Get ayahs for a surah
function getSurahAyahs(surahNum) {
  if (!quranData.arabic) return [];
  
  const result = [];
  const arabicData = quranData.arabic.quran || quranData.arabic;
  const englishData = quranData.english.quran || quranData.english;
  const hindiData = quranData.hindi.quran || quranData.hindi;
  const urduData = quranData.urdu.quran || quranData.urdu;
  
  for (let i = 0; i < arabicData.length; i++) {
    const a = arabicData[i];
    if (a.chapter === surahNum) {
      result.push({
        chapter: a.chapter,
        verse: a.verse,
        arabic: a.text,
        english: englishData[i]?.text || '',
        hindi: hindiData[i]?.text || '',
        urdu: urduData[i]?.text || ''
      });
    }
  }
  return result;
}

// Render Quran module
async function renderQuran() {
  document.getElementById('quran').innerHTML = `
    <div class="card">
      <div class="loading"><div class="spinner"></div><p>Loading Quran...</p></div>
    </div>
  `;

  const data = await loadQuranData();
  if (!data) {
    document.getElementById('quran').innerHTML = `
      <div class="card">
        <div class="loading">Failed to load Quran. Please refresh.</div>
      </div>
    `;
    return;
  }

  const surahOptions = SURAH_NAMES.map((name, i) =>
    `<option value="${i + 1}">${i + 1}. ${name}</option>`).join('');
  const langs = [['hindi', 'हिंदी'], ['english', 'English'], ['urdu', 'اردو']].map(l =>
    `<button class="maslak-btn ${currentTranslation === l[0] ? 'active' : ''}" onclick="setTranslation('${l[0]}')">${l[1]}</button>`).join('');

  document.getElementById('quran').innerHTML = `
    <div class="card">
      <select id="surah-select" class="select" aria-label="Surah" onchange="changeSurah(this.value)">${surahOptions}</select>
      <div class="chips">${langs}</div>
    </div>
    <div id="ayahs-container"></div>`;

  document.getElementById('surah-select').value = currentSurah;
  displaySurah(currentSurah);
}

function setTranslation(lang) {
  currentTranslation = lang;
  renderQuran();
}

function changeSurah(num) {
  currentSurah = parseInt(num);
  displaySurah(currentSurah);
}

function displaySurah(num) {
  const ayahs = getSurahAyahs(num);
  const container = document.getElementById('ayahs-container');
  
  if (ayahs.length === 0) {
    container.innerHTML = `<div class="card"><div class="loading">No ayahs found</div></div>`;
    return;
  }

  const bismillah = num !== 9 && num !== 1 ? '<div class="bismillah" lang="ar">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div>' : '';
  container.innerHTML = `
    <div class="surah-head"><h2>${SURAH_NAMES[num - 1]}</h2><p>Surah ${num}, ${ayahs.length} ayahs</p>${bismillah}</div>
    <div class="card">
      ${ayahs.map(a => `
        <div class="ayah">
          <div class="ayah-ar" lang="ar">${a.arabic} <span class="ayah-no">${a.verse}</span></div>
          <div class="ayah-tr ${currentTranslation}">${a[currentTranslation] || ''}</div>
        </div>`).join('')}
    </div>`;
}

// The Quran files are large, so they load when the tab is first opened
function initQuran() {}
