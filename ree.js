// mobile nav toggle
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  navToggle.addEventListener('click', () => navLinks.classList.toggle('open'));
  navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => navLinks.classList.remove('open')));

  // dark mode toggle
  const themeToggle = document.getElementById('themeToggle');
  const rootEl = document.documentElement;

  function applyTheme(isDark){
    rootEl.classList.toggle('dark', isDark);
    themeToggle.textContent = isDark ? '☀️' : '🌙';
  }

  const savedTheme = localStorage.getItem('theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(savedTheme ? savedTheme === 'dark' : prefersDark);

  themeToggle.addEventListener('click', () => {
    const isDark = !rootEl.classList.contains('dark');
    applyTheme(isDark);
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  });

  // ---------- background blobs react to cursor movement ----------
  const bgAnim = document.getElementById('bgAnim');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (bgAnim && !reducedMotion) {
    // parallax moves the whole layer, so it never fights the shapes' own drift keyframes
    let rafId = null;
    window.addEventListener('mousemove', (e) => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        const xPct = e.clientX / window.innerWidth - 0.5;
        const yPct = e.clientY / window.innerHeight - 0.5;
        bgAnim.style.transform = `translate(${xPct * 26}px, ${yPct * 26}px)`;
        rafId = null;
      });
    });
  }

  // scroll reveal
  const revealEls = document.querySelectorAll('.reveal');
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if(e.isIntersecting){ e.target.classList.add('show'); io.unobserve(e.target); } });
  }, { threshold: 0.15 });
  revealEls.forEach(el => io.observe(el));

  // ---------- avatar refs (used by the full profile modal below) ----------
  const avatarImg = document.getElementById('avatarImg');
  const avatarInitials = document.getElementById('avatarInitials');

  // ---------- full profile modal (homepage only) ----------
  const viewProfileBtn = document.getElementById('viewProfileBtn');
  const profileModal = document.getElementById('profileModal');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const modalAvatarImg = document.getElementById('modalAvatarImg');
  const modalAvatarInitials = document.getElementById('modalAvatarInitials');

  if (viewProfileBtn) {
    function openModal(){
      // mirror whatever photo is currently shown on the main avatar
      if (avatarImg && avatarImg.style.display !== 'none' && avatarImg.src) {
        modalAvatarImg.src = avatarImg.src;
        modalAvatarImg.style.display = 'block';
        modalAvatarInitials.style.display = 'none';
      } else {
        modalAvatarImg.style.display = 'none';
        modalAvatarInitials.style.display = 'block';
      }
      profileModal.classList.add('open');
      document.body.style.overflow = 'hidden';
    }

    function closeModal(){
      profileModal.classList.remove('open');
      document.body.style.overflow = '';
    }

    viewProfileBtn.addEventListener('click', openModal);
    modalCloseBtn.addEventListener('click', closeModal);
    profileModal.addEventListener('click', (e) => { if (e.target === profileModal) closeModal(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
  }


  // ---------- shared helper: escape text before injecting into HTML ----------
  function escapeHtml(str){
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // ---------- visibility toggle (Public / Private) ----------
  const visibilityToggle = document.getElementById('visibilityToggle');
  if (visibilityToggle) {
    const visBtns = visibilityToggle.querySelectorAll('.vis-btn');
    visBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        visBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        visibilityToggle.dataset.mode = btn.dataset.mode;
      });
    });
  }

  // ---------- open Gmail's own compose window (more reliable than mailto:,
  // which does nothing if the visitor has no desktop mail app configured) ----------
  function openGmailCompose(subject, body){
    const url = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent('abdalrahmankhaled.me4@gmail.com')}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(url, '_blank');
  }

  // ---------- feedback form: review + optional email + public/private ----------
  const feedbackForm = document.getElementById('feedbackForm');
  const reviewList = document.getElementById('reviewList');

  if (reviewList) {
    function getReviews(){
      try { return JSON.parse(localStorage.getItem('siteReviews')) || []; }
      catch (err) { return []; }
    }
    function saveReviews(list){ localStorage.setItem('siteReviews', JSON.stringify(list)); }

    function getMyReviewIds(){
      try { return JSON.parse(localStorage.getItem('myReviewIds')) || []; }
      catch (err) { return []; }
    }
    function saveMyReviewIds(list){ localStorage.setItem('myReviewIds', JSON.stringify(list)); }

    function renderReviews(){
      reviewList.innerHTML = '';
      const reviews = getReviews();
      const mine = getMyReviewIds();

      if (reviews.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'no-reviews-msg';
        empty.textContent = 'No public reviews yet — be the first to leave one!';
        reviewList.appendChild(empty);
        return;
      }

      reviews.slice().reverse().forEach(r => {
        const canDelete = mine.includes(r.id);
        const card = document.createElement('div');
        card.className = 'review-card';
        card.innerHTML = `
          <p class="review-text">${escapeHtml(r.text)}</p>
          <div class="review-top">
            <span class="review-date">${r.date}</span>
            ${canDelete ? `<button class="review-delete" data-id="${r.id}">Delete</button>` : ''}
          </div>
        `;
        reviewList.appendChild(card);
      });

      reviewList.querySelectorAll('.review-delete').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.id;
          saveReviews(getReviews().filter(r => r.id !== id));
          saveMyReviewIds(getMyReviewIds().filter(i => i !== id));
          renderReviews();
        });
      });
    }

    renderReviews();

    if (feedbackForm) {
      feedbackForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const text = document.getElementById('feedbackMsg').value.trim();
        const email = document.getElementById('feedbackEmail').value.trim();
        const mode = visibilityToggle ? visibilityToggle.dataset.mode : 'public';

        if (!text) return;

        if (mode === 'private') {
          // private: send straight to my Gmail, nothing posted on the site
          const subject = 'Portfolio Feedback (Private)';
          const body = `Reply to: ${email || 'not provided'}\n\nMessage:\n${text}`;
          openGmailCompose(subject, body);
          feedbackForm.reset();
        } else {
          // public: post it on the site AND send a copy to my Gmail
          const subject = 'Portfolio Feedback (Public)';
          const body = `Reply to: ${email || 'not provided'}\n\nMessage:\n${text}`;
          openGmailCompose(subject, body);

          const newReview = {
            id: 'r' + Date.now(),
            text,
            email: email || null,
            date: new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
          };

          const list = getReviews();
          list.push(newReview);
          try {
            saveReviews(list);
          } catch (err) {
            alert('Could not save the review — storage is full.');
            return;
          }

          const mine = getMyReviewIds();
          mine.push(newReview.id);
          saveMyReviewIds(mine);

          feedbackForm.reset();
          renderReviews();
        }
      });
    }
  }