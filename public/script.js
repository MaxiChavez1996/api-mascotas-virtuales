const API_BASE = '';

const el = {
  form: document.getElementById('pet-form'),
  filterForm: document.getElementById('filter-form'),
  filterSearch: document.getElementById('filter-search'),
  filterMood: document.getElementById('filter-mood'),
  filterSpecies: document.getElementById('filter-species'),
  filterClear: document.getElementById('filter-clear'),
  list: document.getElementById('pet-list'),
  loading: document.getElementById('loading'),
  empty: document.getElementById('empty'),
  toast: document.getElementById('toast'),
};

const MOOD_CYCLE = ['Feliz', 'Tranquilo', 'Juguetón', 'Cansado', 'Curioso'];

function showToast(message, isError = false) {
  el.toast.textContent = message;
  el.toast.hidden = false;
  el.toast.classList.toggle('toast--error', isError);
  el.toast.classList.add('toast--visible');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => {
    el.toast.classList.remove('toast--visible');
    setTimeout(() => {
      el.toast.hidden = true;
    }, 280);
  }, 3200);
}

async function fetchJson(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    ...options,
  });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { message: text || 'Respuesta no válida' };
  }
  if (!res.ok) {
    const msg = data && data.message ? data.message : `Error ${res.status}`;
    throw new Error(msg);
  }
  return data;
}

function renderCard(pet) {
  const li = document.createElement('li');
  li.className = 'card';
  li.dataset.id = pet._id;
  li.innerHTML = `
    <h3 class="card__title"></h3>
    <p class="card__meta"></p>
    <span class="card__mood"></span>
    <p class="card__notes" hidden></p>
    <div class="card__actions">
      <button type="button" class="btn btn--ghost btn-mood">Cambiar estado</button>
      <button type="button" class="btn btn--danger btn-delete">Eliminar</button>
    </div>
  `;
  li.querySelector('.card__title').textContent = pet.name;
  li.querySelector('.card__meta').textContent = `${pet.species} · ${pet.age} año(s)`;
  li.querySelector('.card__mood').textContent = pet.mood;
  const notesEl = li.querySelector('.card__notes');
  const notesText = pet.notes && String(pet.notes).trim();
  if (notesText) {
    notesEl.textContent = notesText;
    notesEl.hidden = false;
  }

  li.querySelector('.btn-delete').addEventListener('click', () => deletePet(pet._id, li));
  li.querySelector('.btn-mood').addEventListener('click', () => rotateMood(pet, li));

  return li;
}

function nextMood(current) {
  const i = MOOD_CYCLE.indexOf(current);
  if (i === -1) return MOOD_CYCLE[0];
  return MOOD_CYCLE[(i + 1) % MOOD_CYCLE.length];
}

async function rotateMood(pet, li) {
  const newMood = nextMood(pet.mood);
  try {
    const updated = await fetchJson(`${API_BASE}/pets/${pet._id}`, {
      method: 'PUT',
      body: JSON.stringify({ mood: newMood }),
    });
    pet.mood = updated.mood;
    li.querySelector('.card__mood').textContent = updated.mood;
    showToast(`Estado actualizado: ${updated.mood}`);
  } catch (e) {
    showToast(e.message, true);
  }
}

async function deletePet(id, li) {
  if (!confirm('¿Eliminar esta mascota?')) return;
  try {
    await fetchJson(`${API_BASE}/pets/${id}`, { method: 'DELETE' });
    li.remove();
    showToast('Mascota eliminada correctamente.');
    toggleEmpty();
  } catch (e) {
    showToast(e.message, true);
  }
}

function hasActiveFilters() {
  const s = el.filterSearch.value.trim();
  const m = el.filterMood.value.trim();
  const sp = el.filterSpecies.value.trim();
  return Boolean(s || m || sp);
}

function getFilterQuery() {
  const params = new URLSearchParams();
  const s = el.filterSearch.value.trim();
  const m = el.filterMood.value.trim();
  const sp = el.filterSpecies.value.trim();
  if (s) params.set('search', s);
  if (m) params.set('mood', m);
  if (sp) params.set('species', sp);
  const q = params.toString();
  return q ? `?${q}` : '';
}

function toggleEmpty() {
  const hasItems = el.list.children.length > 0;
  el.empty.hidden = hasItems;
  if (!hasItems) {
    el.empty.textContent = hasActiveFilters()
      ? 'No hay resultados con esos filtros. Prueba a limpiar o ajustar la búsqueda.'
      : 'No hay mascotas todavía. ¡Registra la primera!';
  }
}

async function loadPets() {
  el.loading.hidden = false;
  el.list.innerHTML = '';
  try {
    const pets = await fetchJson(`${API_BASE}/pets${getFilterQuery()}`);
    el.loading.hidden = true;
    if (!pets.length) {
      toggleEmpty();
      return;
    }
    el.empty.hidden = true;
    pets.forEach((p) => el.list.appendChild(renderCard(p)));
  } catch (e) {
    el.loading.hidden = true;
    el.empty.hidden = false;
    el.empty.textContent =
      'No se pudo cargar la lista. ¿Está el servidor y MongoDB en ejecución?';
    showToast(e.message, true);
  }
}

el.form.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const fd = new FormData(el.form);
  const notesVal = fd.get('notes');
  const payload = {
    name: fd.get('name'),
    species: fd.get('species'),
    mood: fd.get('mood'),
    age: fd.get('age'),
    notes: notesVal != null && String(notesVal).trim() ? String(notesVal).trim() : '',
  };
  try {
    await fetchJson(`${API_BASE}/pets`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    el.form.reset();
    showToast('Mascota creada correctamente.');
    await loadPets();
  } catch (e) {
    showToast(e.message, true);
  }
});

el.filterForm.addEventListener('submit', (ev) => {
  ev.preventDefault();
  loadPets();
});

el.filterClear.addEventListener('click', () => {
  el.filterSearch.value = '';
  el.filterMood.value = '';
  el.filterSpecies.value = '';
  loadPets();
});

loadPets();
