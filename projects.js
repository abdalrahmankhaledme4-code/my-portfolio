const projGrid = document.getElementById('projGrid');
const addProjectModal = document.getElementById('addProjectModal');
const addModalCloseBtn = document.getElementById('addModalCloseBtn');
const cancelAddProject = document.getElementById('cancelAddProject');
const addProjectForm = document.getElementById('addProjectForm');

const thumbEmojis = ['🚀', '💡', '🛠️', '🎨', '📊', '🧩', '🌐', '⚡'];

// permanent projects — baked into the page so every visitor sees them,
// unlike the "extra" projects below which only live in each visitor's own browser
const defaultProjects = [
  {
    emoji: '🪐',
    image: null,
    title: 'Cosmic Explorer',
    desc: 'An educational website about space, planets, and stars — built as an interactive learning site for anyone curious about our solar system.',
    tags: ['Canva', 'Education', 'Design'],
    live: 'https://be55a.my.canva.site/',
    github: ''
  },
  {
    emoji: '🛋️',
    image: null,
    title: 'HomeStyle Furniture',
    desc: 'A furniture e-commerce storefront with browsable products, a shopping cart, and login/signup — Living Room, Bedroom, and Office categories.',
    tags: ['HTML', 'CSS', 'JavaScript'],
    live: 'https://abdalrahmankhaledme4-code.github.io/furniture/',
    github: ''
  },
  {
    emoji: '🚀',
    image: null,
    title: 'Space Explore',
    desc: 'An interactive space exploration website for browsing and learning about planets, stars, and other cosmic wonders.',
    tags: ['HTML', 'CSS', 'JavaScript'],
    live: 'https://abdalrahmankhaledme4-code.github.io/E.M/',
    github: ''
  }
];

function escapeHtml(str){
  const div = document.createElement('div');
  div.textContent = str == null ? '' : str;
  return div.innerHTML;
}

function safeUrl(url){
  if (!url) return '';
  const trimmed = url.trim();
  // only allow http(s) links — blocks javascript: and other injectable schemes
  return /^https?:\/\//i.test(trimmed) ? escapeHtml(trimmed) : '';
}

function getExtraProjects(){
  try { return JSON.parse(localStorage.getItem('extraProjects')) || []; }
  catch (err) { return []; }
}

function saveExtraProjects(list){
  localStorage.setItem('extraProjects', JSON.stringify(list));
}

function makeProjectCard(project, isCustom, index){
  const card = document.createElement('div');
  card.className = 'proj-card';

  const liveUrl = safeUrl(project.live);
  const githubUrl = safeUrl(project.github);
  const linksHtml = [
    liveUrl ? `<a href="${liveUrl}" target="_blank" rel="noopener">Live Site</a>` : '',
    githubUrl ? `<a href="${githubUrl}" target="_blank" rel="noopener">GitHub</a>` : ''
  ].filter(Boolean).join('');

  const tagsHtml = (project.tags || []).map(t => `<span class="tag">${escapeHtml(t)}</span>`).join('');

  const safeTitle = escapeHtml(project.title);
  const thumbHtml = project.image
    ? `<img src="${project.image}" alt="${safeTitle}" style="width:100%;height:100%;object-fit:cover;">`
    : (project.emoji || '🗂️');

  card.innerHTML = `
    <div class="proj-thumb">${thumbHtml}</div>
    <div class="proj-body">
      <h3>${safeTitle}</h3>
      <p>${escapeHtml(project.desc)}</p>
      <div class="tag-row">${tagsHtml}</div>
      <div class="proj-links">
        ${linksHtml}
        ${isCustom ? `<button class="proj-delete" data-index="${index}">Remove</button>` : ''}
      </div>
    </div>
  `;
  return card;
}

function makeAddCard(){
  const card = document.createElement('div');
  card.className = 'add-proj-card';
  card.id = 'addProjectCard';
  card.innerHTML = `<div class="plus">+</div><span class="label">Add a Project</span>`;
  card.addEventListener('click', openAddModal);
  return card;
}

function renderProjects(){
  projGrid.innerHTML = '';

  const extras = getExtraProjects();

  defaultProjects.forEach(p => projGrid.appendChild(makeProjectCard(p, false)));

  if (extras.length === 0 && defaultProjects.length === 0){
    const empty = document.createElement('div');
    empty.className = 'no-projects-msg';
    empty.textContent = 'There are no projects yet.';
    projGrid.appendChild(empty);
  } else {
    extras.forEach((p, i) => projGrid.appendChild(makeProjectCard(p, true, i)));
  }

  projGrid.appendChild(makeAddCard());

  // wire up delete buttons for custom projects
  projGrid.querySelectorAll('.proj-delete').forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.dataset.index, 10);
      const list = getExtraProjects();
      list.splice(idx, 1);
      saveExtraProjects(list);
      renderProjects();
    });
  });
}

function openAddModal(){
  addProjectModal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeAddModal(){
  addProjectModal.classList.remove('open');
  document.body.style.overflow = '';
  addProjectForm.reset();
}

addModalCloseBtn.addEventListener('click', closeAddModal);
cancelAddProject.addEventListener('click', closeAddModal);
addProjectModal.addEventListener('click', (e) => { if (e.target === addProjectModal) closeAddModal(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && addProjectModal.classList.contains('open')) closeAddModal(); });

function saveProject(image){
  const title = document.getElementById('projTitle').value.trim();
  const desc = document.getElementById('projDesc').value.trim();
  const tagsRaw = document.getElementById('projTags').value.trim();
  const live = document.getElementById('projLive').value.trim();
  const github = document.getElementById('projGithub').value.trim();

  const tags = tagsRaw ? tagsRaw.split(',').map(t => t.trim()).filter(Boolean) : [];
  const emoji = thumbEmojis[Math.floor(Math.random() * thumbEmojis.length)];

  const safeImage = (image && /^data:image\//.test(image)) ? image : null;
  const newProject = { emoji, image: safeImage, title, desc, tags, live, github };

  const list = getExtraProjects();
  list.push(newProject);
  try {
    saveExtraProjects(list);
  } catch (err) {
    alert('That image is too large to save. Try a smaller one.');
    return;
  }

  closeAddModal();
  renderProjects();
}

addProjectForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const title = document.getElementById('projTitle').value.trim();
  const desc = document.getElementById('projDesc').value.trim();
  if (!title || !desc) return;

  const imageInput = document.getElementById('projImage');
  const file = imageInput.files[0];

  if (file){
    const reader = new FileReader();
    reader.onload = (ev) => saveProject(ev.target.result);
    reader.readAsDataURL(file);
  } else {
    saveProject(null);
  }
});

renderProjects();