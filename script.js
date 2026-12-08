
(() => {
  const data = window.DINK_DATA || { contestants: [], sponsors: [] };
  const grid = document.getElementById('contestantGrid');
  const search = document.getElementById('contestantSearch');
  const empty = document.getElementById('emptyState');
  const modal = document.getElementById('profileModal');
  const modalName = document.getElementById('modalName');
  const modalStudio = document.getElementById('modalStudio');
  const modalStyle = document.getElementById('modalStyle');
  const modalBio = document.getElementById('modalBio');
  const modalLinks = document.getElementById('modalLinks');
  const modalPortraitWrap = document.getElementById('modalPortraitWrap');
  const modalGallery = document.getElementById('modalGallery');
  const galleryCount = document.getElementById('galleryCount');
  const lightbox = document.getElementById('lightbox');
  const lightboxImage = document.getElementById('lightboxImage');
  const lightboxCounter = document.getElementById('lightboxCounter');
  const menuToggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');
  const videoModal = document.getElementById('videoModal');
  const promoModalVideo = document.getElementById('promoModalVideo');

  let currentGallery = [];
  let currentIndex = 0;

  const initials = name => name.split(/\s+/).filter(Boolean).slice(0,2).map(s => s[0]).join('').toUpperCase();

  function portraitMarkup(c) {
    if (!c.portrait) return `<div class="card-image no-photo"><span class="initials">${initials(c.name)}</span></div>`;
    return `<div class="card-image"><img src="${c.portrait}" alt="${c.name}" loading="lazy" onerror="this.parentElement.classList.add('no-photo');this.remove();this.parentElement.insertAdjacentHTML('beforeend','<span class=&quot;initials&quot;>${initials(c.name)}</span>')"><span class="photo-badge">${c.gallery.length} kép</span></div>`;
  }

  function cardMarkup(c, i) {
    const desc = c.bio || c.bioNote || '';
    return `
      <article class="contestant-card" tabindex="0" role="button" aria-label="${c.name} adatlapja" data-index="${i}" data-slug="${c.slug}">
        ${portraitMarkup(c)}
        <div class="card-body">
          <h3>${c.name}</h3>
          <div class="card-sub">${c.alias || c.studio || '&nbsp;'}</div>
          ${c.style ? `<span class="style-tag">${c.style}</span>` : ''}
          <p class="card-bio">${desc}</p>
          <div class="card-btn">Részletek és képek <span>→</span></div>
        </div>
      </article>`;
  }

  function renderContestants(list = data.contestants) {
    grid.innerHTML = list.map(c => cardMarkup(c, data.contestants.indexOf(c))).join('');
    empty.hidden = list.length !== 0;
    [...grid.querySelectorAll('.contestant-card')].forEach(card => {
      const open = () => openProfile(data.contestants[Number(card.dataset.index)]);
      card.addEventListener('click', open);
      card.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
      });
    });
  }

  function openProfile(c) {
    modalName.textContent = c.name;
    modalStudio.textContent = [c.alias, c.studio].filter(Boolean).join(' • ');
    modalStyle.textContent = c.style || 'D-INK TATTOO FEST 2026';
    modalBio.innerHTML = '';
    if (c.bio) {
      const p = document.createElement('div');
      p.textContent = c.bio;
      modalBio.appendChild(p);
    }
    if (c.bioNote) {
      const n = document.createElement('p');
      n.className = 'modal-note';
      n.textContent = c.bioNote;
      modalBio.appendChild(n);
    }

    modalLinks.innerHTML = '';
    if (c.instagram) {
      modalLinks.insertAdjacentHTML('beforeend', `<a class="modal-link-btn instagram" href="${c.instagram}" target="_blank" rel="noopener">Instagram <span>${c.instagramLabel || ''}</span></a>`);
    }

    if (c.portrait) {
      modalPortraitWrap.innerHTML = `<img src="${c.portrait}" alt="${c.name}" onerror="this.parentElement.innerHTML='<span class=&quot;initials&quot;>${initials(c.name)}</span>'">`;
    } else {
      modalPortraitWrap.innerHTML = `<span class="initials">${initials(c.name)}</span>`;
    }

    currentGallery = c.gallery || [];
    galleryCount.textContent = `${currentGallery.length} kép`;
    modalGallery.innerHTML = currentGallery.map((g, idx) => `
      <button class="gallery-item" type="button" data-gallery-index="${idx}">
        <img src="${g.thumb}" alt="${c.name} – beküldött kép ${idx + 1}" loading="lazy">
        ${g.external ? '<span class="external-mark">Drive</span>' : ''}
      </button>`).join('');

    [...modalGallery.querySelectorAll('.gallery-item')].forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.galleryIndex);
        const item = currentGallery[idx];
        if (item.external) {
          window.open(item.full, '_blank', 'noopener');
        } else {
          openLightbox(idx);
        }
      });
    });

    modal.hidden = false;
    document.body.classList.add('modal-open');
    setTimeout(() => modal.querySelector('.modal-close').focus(), 0);
  }

  function closeProfile() {
    modal.hidden = true;
    document.body.classList.remove('modal-open');
  }

  function openLightbox(index) {
    currentIndex = index;
    const item = currentGallery[currentIndex];
    if (!item || item.external) return;
    lightboxImage.src = item.full;
    lightboxImage.alt = `Beküldött kép ${currentIndex + 1}`;
    lightboxCounter.textContent = `${currentIndex + 1} / ${currentGallery.length}`;
    lightbox.hidden = false;
  }

  function closeLightbox() { lightbox.hidden = true; }

  function stepLightbox(dir) {
    if (!currentGallery.length) return;
    let attempts = 0;
    do {
      currentIndex = (currentIndex + dir + currentGallery.length) % currentGallery.length;
      attempts++;
    } while (currentGallery[currentIndex].external && attempts <= currentGallery.length);
    if (!currentGallery[currentIndex].external) openLightbox(currentIndex);
  }

  search.addEventListener('input', () => {
    const q = search.value.trim().toLocaleLowerCase('hu');
    const filtered = data.contestants.filter(c =>
      [c.name,c.alias,c.studio,c.style,c.bio].join(' ').toLocaleLowerCase('hu').includes(q)
    );
    renderContestants(filtered);
  });

  document.querySelectorAll('[data-close-modal]').forEach(el => el.addEventListener('click', closeProfile));
  document.querySelectorAll('[data-close-lightbox]').forEach(el => el.addEventListener('click', closeLightbox));
  document.querySelector('.lightbox-nav.prev').addEventListener('click', () => stepLightbox(-1));
  document.querySelector('.lightbox-nav.next').addEventListener('click', () => stepLightbox(1));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (videoModal && !videoModal.hidden) closePromoVideo();
      else if (!lightbox.hidden) closeLightbox();
      else if (!modal.hidden) closeProfile();
    }
    if (!lightbox.hidden && e.key === 'ArrowLeft') stepLightbox(-1);
    if (!lightbox.hidden && e.key === 'ArrowRight') stepLightbox(1);
  });

  menuToggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(isOpen));
  });
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => nav.classList.remove('open')));


  // Promóciós videók: kompakt kártyák, nagy lejátszó kattintásra.
  document.querySelectorAll('.promo-video-card').forEach(card => {
    card.addEventListener('click', () => {
      const src = card.dataset.video;
      if (!src) return;
      promoModalVideo.src = src;
      videoModal.hidden = false;
      document.body.classList.add('modal-open');
      promoModalVideo.play().catch(() => {});
    });
  });

  const closePromoVideo = () => {
    if (!videoModal || videoModal.hidden) return;
    promoModalVideo.pause();
    promoModalVideo.removeAttribute('src');
    promoModalVideo.load();
    videoModal.hidden = true;
    document.body.classList.remove('modal-open');
  };

  document.querySelectorAll('[data-close-video]').forEach(el => {
    el.addEventListener('click', closePromoVideo);
  });


  // Zsűritag munkáinak nagyobb megjelenítése
  document.querySelectorAll('.jury-work-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const panel = document.getElementById(btn.dataset.juryWork);
      if (!panel) return;
      panel.hidden = false;
      document.body.classList.add('modal-open');
    });
  });
  document.querySelectorAll('.jury-work-close').forEach(btn => {
    btn.addEventListener('click', () => {
      const panel = btn.closest('.jury-work-panel');
      if (panel) panel.hidden = true;
      document.body.classList.remove('modal-open');
    });
  });
  document.querySelectorAll('.jury-work-panel').forEach(panel => {
    panel.addEventListener('click', e => {
      if (e.target === panel) {
        panel.hidden = true;
        document.body.classList.remove('modal-open');
      }
    });
  });

  // Countdown
  const target = new Date('2026-10-10T09:00:00+02:00').getTime();
  const updateCountdown = () => {
    const diff = target - Date.now();
    if (diff <= 0) {
      document.getElementById('countdown').innerHTML = '<div style="grid-column:1/-1"><strong style="font-size:34px;color:var(--pink)">A RENDEZVÉNY ELKEZDŐDÖTT</strong></div>';
      return;
    }
    const d = Math.floor(diff / 86400000);
    const h = Math.floor(diff % 86400000 / 3600000);
    const m = Math.floor(diff % 3600000 / 60000);
    const s = Math.floor(diff % 60000 / 1000);
    document.getElementById('days').textContent = String(d).padStart(2,'0');
    document.getElementById('hours').textContent = String(h).padStart(2,'0');
    document.getElementById('minutes').textContent = String(m).padStart(2,'0');
    document.getElementById('seconds').textContent = String(s).padStart(2,'0');
  };
  updateCountdown();
  setInterval(updateCountdown, 1000);

  // Sponsors: edit only data.js later.
  const sponsorGrid = document.getElementById('sponsorGrid');
  const sponsorEmpty = document.getElementById('sponsorEmpty');
  if (data.sponsors && data.sponsors.length) {
    sponsorGrid.innerHTML = data.sponsors.map(s => `
      <a class="sponsor-card" data-sponsor="${s.name}" href="${s.url || '#'}" ${s.url ? 'target="_blank" rel="noopener"' : ''}>
        <div class="sponsor-card-media">
          ${s.logo ? `<img class="sponsor-main-image" src="${s.logo}" alt="${s.imageAlt || s.name}">` : ''}
          ${s.badgeLogo ? `<img class="sponsor-badge-logo" src="${s.badgeLogo}" alt="${s.name} logó">` : ''}
        </div>
        <strong>${s.name}</strong>
        ${s.subtitle ? `<small>${s.subtitle}</small>` : ''}
        ${s.description ? `<p>${s.description}</p>` : ''}
      </a>`).join('');
  }

  if (data.sponsorLogos && data.sponsorLogos.length) {
    sponsorEmpty.hidden = false;
    sponsorEmpty.classList.add('has-logos');
    sponsorEmpty.innerHTML = data.sponsorLogos.map(item => `
      <a class="sponsor-logo-link" href="${item.url || '#'}" ${item.url ? 'target="_blank" rel="noopener"' : ''} aria-label="${item.name}">
        <img src="${item.logo}" alt="${item.name} logó">
      </a>`).join('');
  }

  renderContestants();


  // ================================================================
  // Google Drive dinamikus galéria (JSONP – CORS nélkül)
  // ================================================================
  const galleryCfg = window.DINK_GALLERY || {};
  const driveGalleryGrid = document.getElementById('driveGalleryGrid');
  const driveGalleryStatus = document.getElementById('driveGalleryStatus');
  const driveGalleryMore = document.getElementById('driveGalleryMore');

  const driveGalleryModal = document.getElementById('driveGalleryModal');
  const driveGalleryModalImage = document.getElementById('driveGalleryModalImage');
  const driveGalleryModalCounter = document.getElementById('driveGalleryModalCounter');
  const driveGalleryModalLoading = document.getElementById('driveGalleryModalLoading');
  const driveGalleryView = document.getElementById('driveGalleryView');
  const driveGalleryDownload = document.getElementById('driveGalleryDownload');

  let driveGalleryItems = [];
  let driveGalleryPage = 1;
  let driveGalleryHasMore = false;
  let driveGalleryLoading = false;
  let driveGalleryIndex = 0;

  function driveGallerySetStatus(message, mode = 'loading') {
    if (!driveGalleryStatus) return;

    driveGalleryStatus.hidden = false;
    driveGalleryStatus.className = 'gallery-status ' + mode;

    if (mode === 'loading') {
      driveGalleryStatus.innerHTML = '<span class="gallery-loader"></span><span>' + message + '</span>';
    } else {
      driveGalleryStatus.innerHTML = '<span>' + message + '</span>';
    }
  }

  function driveGalleryJsonp(params) {
    return new Promise((resolve, reject) => {
      const api = String(galleryCfg.apiUrl || '').trim();

      if (!api || api.indexOf('/exec') === -1) {
        reject(new Error('A Google Drive galéria még nincs összekapcsolva.'));
        return;
      }

      const callback = '__dinkGallery_' + Date.now() + '_' + Math.floor(Math.random() * 100000);
      const script = document.createElement('script');
      const separator = api.indexOf('?') >= 0 ? '&' : '?';

      const cleanup = () => {
        try { delete window[callback]; } catch (_) {}
        if (script.parentNode) script.parentNode.removeChild(script);
      };

      const timeout = setTimeout(() => {
        cleanup();
        reject(new Error('A Google Drive galéria nem válaszolt időben.'));
      }, 20000);

      window[callback] = (data) => {
        clearTimeout(timeout);
        cleanup();
        resolve(data);
      };

      const query = new URLSearchParams({
        callback,
        page: String(params.page || 1),
        pageSize: String(params.pageSize || 24)
      });

      script.src = api + separator + query.toString();
      script.async = true;
      script.onerror = () => {
        clearTimeout(timeout);
        cleanup();
        reject(new Error('Nem sikerült betölteni a Drive galéria adatforrását.'));
      };

      document.head.appendChild(script);
    });
  }

  function driveGalleryCard(item, globalIndex) {
    const safeName = String(item.name || 'D-INK Tattoo Fest kép')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

    return `
      <button class="drive-gallery-card" type="button"
              data-drive-gallery-index="${globalIndex}"
              aria-label="${safeName} megnyitása">
        <img src="${item.thumb}"
             alt="${safeName}"
             loading="lazy"
             decoding="async">
        <span class="drive-gallery-card-overlay">
          <span class="drive-gallery-zoom">↗</span>
        </span>
      </button>`;
  }

  async function loadDriveGalleryPage() {
    if (!driveGalleryGrid || driveGalleryLoading) return;

    driveGalleryLoading = true;
    if (driveGalleryMore) driveGalleryMore.disabled = true;

    if (driveGalleryPage === 1) {
      driveGallerySetStatus('Galéria betöltése…', 'loading');
    } else {
      driveGallerySetStatus('További képek betöltése…', 'loading');
    }

    try {
      const result = await driveGalleryJsonp({
        page: driveGalleryPage,
        pageSize: galleryCfg.pageSize || 24
      });

      if (!result || result.success !== true) {
        throw new Error((result && result.error) || 'Ismeretlen galériahiba.');
      }

      const incoming = Array.isArray(result.files) ? result.files : [];
      const startIndex = driveGalleryItems.length;

      driveGalleryItems.push(...incoming);

      driveGalleryGrid.insertAdjacentHTML(
        'beforeend',
        incoming.map((item, i) => driveGalleryCard(item, startIndex + i)).join('')
      );

      driveGalleryHasMore = Boolean(result.hasMore);
      driveGalleryPage += 1;

      driveGalleryStatus.hidden = true;
      driveGalleryMore.hidden = !driveGalleryHasMore;
      driveGalleryMore.disabled = false;

      if (!driveGalleryItems.length) {
        driveGallerySetStatus('A Drive mappában még nincs megjeleníthető kép.', 'empty');
      }

    } catch (err) {
      const apiMissing = !String(galleryCfg.apiUrl || '').trim();

      if (apiMissing) {
        driveGallerySetStatus(
          'A galéria elő van készítve. A Google Apps Script /exec URL-t kell megadni a gallery-config.js fájlban.',
          'setup'
        );
      } else {
        driveGallerySetStatus(
          'A galéria most nem tölthető be. A teljes Drive mappa továbbra is megnyitható a fenti gombbal.',
          'error'
        );
      }

      if (driveGalleryMore) driveGalleryMore.hidden = true;
      console.error(err);

    } finally {
      driveGalleryLoading = false;
      if (driveGalleryMore) driveGalleryMore.disabled = false;
    }
  }

  function openDriveGalleryModal(index) {
    const item = driveGalleryItems[index];
    if (!item || !driveGalleryModal) return;

    driveGalleryIndex = index;
    driveGalleryModal.hidden = false;
    document.body.classList.add('modal-open');

    driveGalleryModalLoading.hidden = false;
    driveGalleryModalImage.style.opacity = '0';
    driveGalleryModalImage.src = item.large || item.thumb;
    driveGalleryModalImage.alt = item.name || 'D-INK Tattoo Fest galéria';

    driveGalleryView.href = item.view;
    driveGalleryDownload.href = item.download;
    driveGalleryDownload.setAttribute('download', item.name || 'dink-foto.jpg');

    driveGalleryModalCounter.textContent =
      (index + 1) + ' / ' + driveGalleryItems.length;
  }

  function closeDriveGalleryModal() {
    if (!driveGalleryModal) return;
    driveGalleryModal.hidden = true;
    driveGalleryModalImage.removeAttribute('src');
    document.body.classList.remove('modal-open');
  }

  function stepDriveGalleryModal(direction) {
    if (!driveGalleryItems.length) return;
    driveGalleryIndex =
      (driveGalleryIndex + direction + driveGalleryItems.length) % driveGalleryItems.length;
    openDriveGalleryModal(driveGalleryIndex);
  }

  if (driveGalleryGrid) {
    driveGalleryGrid.addEventListener('click', (e) => {
      const card = e.target.closest('.drive-gallery-card');
      if (!card) return;
      openDriveGalleryModal(Number(card.dataset.driveGalleryIndex));
    });
  }

  if (driveGalleryMore) {
    driveGalleryMore.addEventListener('click', loadDriveGalleryPage);
  }

  if (driveGalleryModalImage) {
    driveGalleryModalImage.addEventListener('load', () => {
      driveGalleryModalLoading.hidden = true;
      driveGalleryModalImage.style.opacity = '1';
    });
  }

  document.querySelectorAll('[data-drive-gallery-close]').forEach(el => {
    el.addEventListener('click', closeDriveGalleryModal);
  });

  const galleryPrev = document.querySelector('.drive-gallery-modal-nav.prev');
  const galleryNext = document.querySelector('.drive-gallery-modal-nav.next');

  if (galleryPrev) galleryPrev.addEventListener('click', () => stepDriveGalleryModal(-1));
  if (galleryNext) galleryNext.addEventListener('click', () => stepDriveGalleryModal(1));

  document.addEventListener('keydown', (e) => {
    if (!driveGalleryModal || driveGalleryModal.hidden) return;

    if (e.key === 'Escape') closeDriveGalleryModal();
    if (e.key === 'ArrowLeft') stepDriveGalleryModal(-1);
    if (e.key === 'ArrowRight') stepDriveGalleryModal(1);
  });

  if (driveGalleryGrid) {
    loadDriveGalleryPage();
  }


})();
