const STORAGE_KEY = 'restaurante-menu';

const menu = {
  comida: {
    title: 'Comida',
    description: 'Platos principales y especialidades de la casa',
  },
  bebidas: {
    title: 'Bebidas',
    description: 'Refrescos, vinos y cócteles de autor',
  },
  postres: {
    title: 'Postres',
    description: 'Dulces caseros para cerrar con broche de oro',
  },
};
const defaultItems = {
  comida: [
    {
      id: '1',
      title: 'Paella valenciana',
      description: 'Arroz bomba con azafrán, pollo, conejo y judías verdes. Receta tradicional.',
      image: 'https://images.unsplash.com/photo-1534080564583-6be093bae5d4?w=600&q=80',
    },
    {
      id: '2',
      title: 'Solomillo al vino tinto',
      description: 'Solomillo de ternera en salsa de vino tinto con patatas confitadas.',
      image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600&q=80',
    },
    {
      id: '3',
      title: 'Ensalada mediterránea',
      description: 'Lechuga, tomate, aceitunas, queso feta y aderezo de limón.',
      image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&q=80',
    },
  ],
  bebidas: [
    {
      id: '4',
      title: 'Sangría de la casa',
      description: 'Vino tinto con frutas de temporada, un toque de brandy y canela.',
      image: 'https://images.unsplash.com/photo-1560512823-829485b8bf22?w=600&q=80',
    },
    {
      id: '5',
      title: 'Limonada artesanal',
      description: 'Limones frescos, menta y un poco de miel. Refrescante y natural.',
      image: 'https://images.unsplash.com/photo-1523677011786-c91a1a7a1f59?w=600&q=80',
    },
  ],
  postres: [
    {
      id: '6',
      title: 'Tarta de queso',
      description: 'Cremosa tarta de queso al estilo vasco, con coulis de frutos rojos.',
      image: 'https://images.unsplash.com/photo-1533134242443-8774f2a2d0c6?w=600&q=80',
    },
    {
      id: '7',
      title: 'Churros con chocolate',
      description: 'Churros crujientes recién hechos con chocolate caliente espeso.',
      image: 'https://images.unsplash.com/photo-1582716401301-b2407a7560e8?w=600&q=80',
    },
  ],
};

let state = {
  currentCategory: 'comida',
  items: loadItems(),
  editingId: null,
  deletingId: null,
};

function loadItems() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      return structuredClone(defaultItems);
    }
  }
  return structuredClone(defaultItems);
}

function saveItems() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.items));
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

const gallery = document.getElementById('gallery');
const emptyState = document.getElementById('empty-state');
const categoryTitle = document.getElementById('category-title');
const categoryDescription = document.getElementById('category-description');
const navItems = document.querySelectorAll('.nav-item');

const modalOverlay = document.getElementById('modal-overlay');
const deleteOverlay = document.getElementById('delete-overlay');
const itemForm = document.getElementById('item-form');
const modalTitle = document.getElementById('modal-title');
const itemIdInput = document.getElementById('item-id');
const itemTitleInput = document.getElementById('item-title');
const itemDescriptionInput = document.getElementById('item-description');
const itemImageInput = document.getElementById('item-image');
const imagePreview = document.getElementById('image-preview');
const previewImg = document.getElementById('preview-img');

function render() {
  const category = state.currentCategory;
  const items = state.items[category] || [];
  const meta = menu[category];

  categoryTitle.textContent = meta.title;
  categoryDescription.textContent = meta.description;

  navItems.forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.category === category);
  });

  if (items.length === 0) {
    gallery.innerHTML = '';
    gallery.classList.add('hidden');
    emptyState.classList.remove('hidden');
    return;
  }

  gallery.classList.remove('hidden');
  emptyState.classList.add('hidden');

  gallery.innerHTML = items
    .map(
      (item) => `
    <article class="card" data-id="${item.id}">
      <div class="card__image-wrap">
        <img class="card__image" src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" loading="lazy">
      </div>
      <div class="card__body">
        <h3 class="card__title">${escapeHtml(item.title)}</h3>
        <p class="card__description">${escapeHtml(item.description)}</p>
        <div class="card__actions">
          <button class="btn btn--small btn--edit" data-action="edit" data-id="${item.id}">Editar</button>
          <button class="btn btn--small btn--delete" data-action="delete" data-id="${item.id}">Eliminar</button>
        </div>
      </div>
    </article>
  `
    )
    .join('');
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function openAddModal() {
  state.editingId = null;
  modalTitle.textContent = 'Agregar imagen';
  itemForm.reset();
  itemIdInput.value = '';
  imagePreview.classList.add('hidden');
  modalOverlay.classList.remove('hidden');
  itemTitleInput.focus();
}

function openEditModal(id) {
  const item = state.items[state.currentCategory].find((i) => i.id === id);
  if (!item) return;

  state.editingId = id;
  modalTitle.textContent = 'Editar imagen';
  itemIdInput.value = id;
  itemTitleInput.value = item.title;
  itemDescriptionInput.value = item.description;
  itemImageInput.value = item.image;
  updatePreview(item.image);
  modalOverlay.classList.remove('hidden');
  itemTitleInput.focus();
}

function closeModal() {
  modalOverlay.classList.add('hidden');
  state.editingId = null;
}

function openDeleteModal(id) {
  state.deletingId = id;
  deleteOverlay.classList.remove('hidden');
}

function closeDeleteModal() {
  deleteOverlay.classList.add('hidden');
  state.deletingId = null;
}

function updatePreview(url) {
  if (url && isValidUrl(url)) {
    previewImg.src = url;
    previewImg.onerror = () => imagePreview.classList.add('hidden');
    previewImg.onload = () => imagePreview.classList.remove('hidden');
  } else {
    imagePreview.classList.add('hidden');
  }
}

function isValidUrl(string) {
  try {
    new URL(string);
    return true;
  } catch {
    return false;
  }
}

function handleSubmit(e) {
  e.preventDefault();

  const title = itemTitleInput.value.trim();
  const description = itemDescriptionInput.value.trim();
  const image = itemImageInput.value.trim();

  if (!title || !description || !image) return;

  const category = state.currentCategory;

  if (state.editingId) {
    const index = state.items[category].findIndex((i) => i.id === state.editingId);
    if (index !== -1) {
      state.items[category][index] = { id: state.editingId, title, description, image };
    }
  } else {
    state.items[category].push({
      id: generateId(),
      title,
      description,
      image,
    });
  }

  saveItems();
  closeModal();
  render();
}

function confirmDelete() {
  if (!state.deletingId) return;

  const category = state.currentCategory;
  state.items[category] = state.items[category].filter((i) => i.id !== state.deletingId);

  saveItems();
  closeDeleteModal();
  render();
}

navItems.forEach((btn) => {
  btn.addEventListener('click', () => {
    state.currentCategory = btn.dataset.category;
    render();
  });
});

document.getElementById('btn-add').addEventListener('click', openAddModal);
document.getElementById('modal-close').addEventListener('click', closeModal);
document.getElementById('btn-cancel').addEventListener('click', closeModal);
document.getElementById('btn-delete-cancel').addEventListener('click', closeDeleteModal);
document.getElementById('btn-delete-confirm').addEventListener('click', confirmDelete);

itemForm.addEventListener('submit', handleSubmit);

itemImageInput.addEventListener('input', () => updatePreview(itemImageInput.value.trim()));

gallery.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;

  const { action, id } = btn.dataset;
  if (action === 'edit') openEditModal(id);
  if (action === 'delete') openDeleteModal(id);
});

modalOverlay.addEventListener('click', (e) => {
  if (e.target === modalOverlay) closeModal();
});

deleteOverlay.addEventListener('click', (e) => {
  if (e.target === deleteOverlay) closeDeleteModal();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeModal();
    closeDeleteModal();
  }
});

render();
