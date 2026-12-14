// Coşkun İnşaat - Web Tasarımı ve Programlama I Dönem Projesi
// Mobil menü, Fetch API ile JSON veri yükleme, LocalStorage favoriler ve form doğrulama

// 1. Mobil Menü Etkileşimi
const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.nav');

if (menuButton && navigation) {
  menuButton.addEventListener('click', () => {
    const isOpen = navigation.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(isOpen));
  });
}

// 2. Projeler Sayfası: Fetch API, JSON Veri İşleme, Filtreleme ve LocalStorage Favoriler
const projectGrid = document.querySelector('#projectGrid');
const filterButtons = document.querySelectorAll('.filter');
const favCountSpan = document.querySelector('#favCount');
const statusMessage = document.querySelector('#statusMessage');

const FAVORITES_KEY = 'coskun_insaat_favorites';
const LAST_FILTER_KEY = 'coskun_insaat_last_filter';

// Yerel sunucu olmadan file:// üzerinden açılırsa devreye girecek yedek veri
const fallbackProjects = [
  {
    id: 1,
    title: 'Doğayla İç İçe Villa',
    category: 'villa',
    categoryLabel: 'VİLLA · ÖRNEK ÇALIŞMA',
    image: 'images/villa-proje-1.jpg',
    alt: 'Doğayla iç içe modern villa',
    description: 'Geniş cam yüzeyler ve doğal çevreyle uyumlu mimari.',
    area: '420 m²',
    duration: '14 Ay'
  },
  {
    id: 2,
    title: 'Modern Yaşam Evi',
    category: 'villa',
    categoryLabel: 'VİLLA · ÖRNEK ÇALIŞMA',
    image: 'images/villa-proje-2.jpg',
    alt: 'Modern yaşam evi dış cephe',
    description: 'Açık planlı yaşam alanları ve sade dış cephe.',
    area: '360 m²',
    duration: '12 Ay'
  },
  {
    id: 3,
    title: 'Zarif İç Mekân',
    category: 'interior',
    categoryLabel: 'İÇ MEKÂN · ÖRNEK ÇALIŞMA',
    image: 'images/villa-proje-3.jpg',
    alt: 'Zarif iç mekân salon tasarımı',
    description: 'Doğal tonlar ve dengeli malzeme kullanımı.',
    area: '240 m²',
    duration: '4 Ay'
  }
];

let allProjects = [];

function getFavorites() {
  try {
    const saved = localStorage.getItem(FAVORITES_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (error) {
    return [];
  }
}

function saveFavorites(favIds) {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(favIds));
  updateFavoriteBadge();
}

function updateFavoriteBadge() {
  if (favCountSpan) {
    favCountSpan.textContent = getFavorites().length;
  }
}

function toggleFavorite(projectId) {
  let favorites = getFavorites();
  if (favorites.includes(projectId)) {
    favorites = favorites.filter((id) => id !== projectId);
  } else {
    favorites.push(projectId);
  }
  saveFavorites(favorites);
  const currentFilter = localStorage.getItem(LAST_FILTER_KEY) || 'all';
  renderProjects(currentFilter);
}

function renderProjects(filterType = 'all') {
  if (!projectGrid) return;

  const favorites = getFavorites();
  let filteredList = allProjects;

  if (filterType === 'favorites') {
    filteredList = allProjects.filter((item) => favorites.includes(item.id));
  } else if (filterType !== 'all') {
    filteredList = allProjects.filter((item) => item.category === filterType);
  }

  projectGrid.innerHTML = '';

  if (filteredList.length === 0) {
    projectGrid.innerHTML = '<p>Seçilen filtreye uygun proje bulunamadı.</p>';
    return;
  }

  for (let i = 0; i < filteredList.length; i++) {
    const project = filteredList[i];
    const isFav = favorites.includes(project.id);

    const card = document.createElement('article');
    card.className = 'project-card';
    card.dataset.category = project.category;

    card.innerHTML = `
      <img src="${project.image}" alt="${project.alt}">
      <div>
        <span>${project.categoryLabel}</span>
        <h3>${project.title}</h3>
        <p>${project.description}</p>
        <div class="card-meta">
          <span>${project.area} · ${project.duration}</span>
          <button type="button" class="fav-btn ${isFav ? 'is-fav' : ''}" data-id="${project.id}">
            ${isFav ? '★ Favorilerde' : '☆ Favoriye Ekle'}
          </button>
        </div>
      </div>
    `;

    projectGrid.appendChild(card);
  }

  const favButtons = projectGrid.querySelectorAll('.fav-btn');
  favButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = Number(btn.dataset.id);
      toggleFavorite(id);
    });
  });
}

async function loadProjects() {
  if (!projectGrid) return;
  updateFavoriteBadge();

  try {
    const response = await fetch('data.json');
    if (!response.ok) {
      throw new Error(`HTTP hata kodu: ${response.status}`);
    }
    const data = await response.json();
    allProjects = data;
    if (statusMessage) {
      statusMessage.textContent = '';
    }
  } catch (error) {
    // Doğrudan file:// protokolünden açıldığında tarayıcı CORS kısıtlaması olursa yedek veriyi kullan
    allProjects = fallbackProjects;
    if (statusMessage) {
      statusMessage.textContent = 'Projeler yerel veri kaynağından yüklendi.';
    }
  }

  const savedFilter = localStorage.getItem(LAST_FILTER_KEY) || 'all';
  filterButtons.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.filter === savedFilter);
  });
  renderProjects(savedFilter);
}

if (filterButtons.length > 0) {
  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      filterButtons.forEach((item) => item.classList.remove('active'));
      button.classList.add('active');
      const selectedFilter = button.dataset.filter;
      localStorage.setItem(LAST_FILTER_KEY, selectedFilter);
      renderProjects(selectedFilter);
    });
  });
}

loadProjects();

// 3. İletişim Formu: Doğrulama (Validation) ve LocalStorage Taslak Kaydı
const contactForm = document.querySelector('#contactForm');
const formMessage = document.querySelector('#formMessage');
const clearDraftBtn = document.querySelector('#clearDraftBtn');
const DRAFT_KEY = 'coskun_insaat_contact_draft';

if (contactForm) {
  const nameInput = contactForm.querySelector('#fullName');
  const emailInput = contactForm.querySelector('#emailInput');
  const serviceSelect = contactForm.querySelector('#serviceSelect');
  const messageInput = contactForm.querySelector('#messageInput');

  // Sayfa açıldığında kayıtlı taslak varsa doldur
  try {
    const savedDraft = JSON.parse(localStorage.getItem(DRAFT_KEY));
    if (savedDraft) {
      nameInput.value = savedDraft.name || '';
      emailInput.value = savedDraft.email || '';
      serviceSelect.value = savedDraft.service || '';
      messageInput.value = savedDraft.message || '';
    }
  } catch (error) {
    // Bozuk JSON verisini yoksay
  }

  // Kullanıcı yazdıkça taslağı LocalStorage'a kaydet
  contactForm.addEventListener('input', () => {
    const draft = {
      name: nameInput.value,
      email: emailInput.value,
      service: serviceSelect.value,
      message: messageInput.value
    };
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  });

  // Taslak temizleme butonu
  if (clearDraftBtn) {
    clearDraftBtn.addEventListener('click', () => {
      localStorage.removeItem(DRAFT_KEY);
      contactForm.reset();
      formMessage.className = '';
      formMessage.textContent = 'Kayıtlı form taslağı temizlendi.';
    });
  }

  // Form doğrulama ve gönderim kontrolü
  contactForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const service = serviceSelect.value;
    const message = messageInput.value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (name.length < 3) {
      formMessage.className = 'error';
      formMessage.textContent = 'Lütfen en az 3 karakterden oluşan geçerli bir ad soyad girin.';
      nameInput.focus();
      return;
    }

    if (!emailRegex.test(email)) {
      formMessage.className = 'error';
      formMessage.textContent = 'Lütfen geçerli bir e-posta adresi girin (örn: ad@alanadi.com).';
      emailInput.focus();
      return;
    }

    if (!service) {
      formMessage.className = 'error';
      formMessage.textContent = 'Lütfen ilgilendiğiniz hizmet türünü seçin.';
      serviceSelect.focus();
      return;
    }

    if (message.length < 15) {
      formMessage.className = 'error';
      formMessage.textContent = 'Lütfen projeniz hakkında en az 15 karakterlik kısa bir açıklama yazın.';
      messageInput.focus();
      return;
    }

    formMessage.className = '';
    formMessage.textContent = `Teşekkürler ${name}, "${service}" talebiniz doğrulandı. E-posta uygulamanız hazırlanıyor...`;
    localStorage.removeItem(DRAFT_KEY);

    const subject = encodeURIComponent(`Coşkun İnşaat - ${service} Talebi`);
    const body = encodeURIComponent(
      `Ad Soyad: ${name}
E-posta: ${email}
Hizmet: ${service}
Mesaj: ${message}`
    );
    window.location.href = `mailto:info@coskuninsaat.example?subject=${subject}&body=${body}`;
  });
}
