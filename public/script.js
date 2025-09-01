// Estado global da aplicação
let currentPage = 1;
let currentPageSize = 10;
let currentSearch = '';
let currentCategoryFilter = '';
let categories = [];
let products = [];
let totalPages = 1;

// Inicialização da aplicação
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

async function initializeApp() {
    await loadCategories();
    await loadProducts();
    setupEventListeners();
}

function setupEventListeners() {
    // Navegação entre abas
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const tab = this.dataset.tab;
            switchTab(tab);
        });
    });

    // Formulário de produto
    document.getElementById('productForm').addEventListener('submit', handleProductSubmit);
    
    // Formulário de categoria
    document.getElementById('categoryForm').addEventListener('submit', handleCategorySubmit);
}

function switchTab(tab) {
    // Atualizar botões de navegação
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tab}"]`).classList.add('active');

    // Mostrar/ocultar seções
    document.querySelectorAll('.tab-content').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(`${tab}-section`).classList.add('active');

    // Carregar dados se necessário
    if (tab === 'products') {
        loadProducts();
    } else if (tab === 'categories') {
        loadCategories();
    }
}

// ===== FUNÇÕES DE CATEGORIA =====

async function loadCategories() {
    try {
        const response = await fetch('/api/categories');
        if (!response.ok) throw new Error('Erro ao carregar categorias');
        
        categories = await response.json();
        renderCategories();
        updateCategorySelects();
    } catch (error) {
        showError('Erro ao carregar categorias: ' + error.message);
    }
}

function renderCategories() {
    const container = document.getElementById('categoriesList');
    
    if (categories.length === 0) {
        container.innerHTML = '<div class="loading">Nenhuma categoria encontrada</div>';
        return;
    }

    container.innerHTML = categories.map(category => `
        <div class="category-card">
            <h3>${category.name}</h3>
            <div class="category-actions">
                <button class="btn btn-primary btn-small" onclick="editCategory(${category.id})">Editar</button>
                <button class="btn btn-danger btn-small" onclick="deleteCategory(${category.id})">Excluir</button>
            </div>
        </div>
    `).join('');
}

function openCategoryModal(categoryId = null) {
    const modal = document.getElementById('categoryModal');
    const title = document.getElementById('categoryModalTitle');
    const form = document.getElementById('categoryForm');
    const nameInput = document.getElementById('categoryName');
    const idInput = document.getElementById('categoryId');

    if (categoryId) {
        const category = categories.find(c => c.id === categoryId);
        title.textContent = 'Editar Categoria';
        nameInput.value = category.name;
        idInput.value = category.id;
    } else {
        title.textContent = 'Nova Categoria';
        form.reset();
        idInput.value = '';
    }

    modal.style.display = 'block';
}

function closeCategoryModal() {
    document.getElementById('categoryModal').style.display = 'none';
}

async function handleCategorySubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const categoryId = document.getElementById('categoryId').value;
    const name = document.getElementById('categoryName').value;

    try {
        const url = categoryId ? `/api/categories/${categoryId}` : '/api/categories';
        const method = categoryId ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Erro ao salvar categoria');
        }

        showSuccess(categoryId ? 'Categoria atualizada com sucesso!' : 'Categoria criada com sucesso!');
        closeCategoryModal();
        await loadCategories();
    } catch (error) {
        showError('Erro ao salvar categoria: ' + error.message);
    }
}

async function editCategory(categoryId) {
    openCategoryModal(categoryId);
}

async function deleteCategory(categoryId) {
    if (!confirm('Tem certeza que deseja excluir esta categoria?')) return;

    try {
        const response = await fetch(`/api/categories/${categoryId}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Erro ao excluir categoria');
        }

        showSuccess('Categoria excluída com sucesso!');
        await loadCategories();
    } catch (error) {
        showError('Erro ao excluir categoria: ' + error.message);
    }
}

// ===== FUNÇÕES DE PRODUTO =====

async function loadProducts() {
    try {
        const params = new URLSearchParams({
            page: currentPage,
            limit: currentPageSize
        });

        if (currentSearch) params.append('q', currentSearch);
        if (currentCategoryFilter) params.append('categoryId', currentCategoryFilter);

        const response = await fetch(`/api/products?${params}`);
        if (!response.ok) throw new Error('Erro ao carregar produtos');
        
        const data = await response.json();
        products = data.products;
        totalPages = data.pagination.totalPages;
        
        renderProducts();
        renderPagination();
    } catch (error) {
        showError('Erro ao carregar produtos: ' + error.message);
    }
}

function renderProducts() {
    const container = document.getElementById('productsList');
    
    if (products.length === 0) {
        container.innerHTML = '<div class="loading">Nenhum produto encontrado</div>';
        return;
    }

    container.innerHTML = products.map(product => `
        <div class="product-card">
            <h3>${product.name}</h3>
            <div class="price">R$ ${parseFloat(product.price).toFixed(2)}</div>
            <div class="category">${product.Category.name}</div>
            ${product.description ? `<div class="description">${product.description}</div>` : ''}
            <div class="product-actions">
                <button class="btn btn-primary btn-small" onclick="editProduct(${product.id})">Editar</button>
                <button class="btn btn-danger btn-small" onclick="deleteProduct(${product.id})">Excluir</button>
            </div>
        </div>
    `).join('');
}

function renderPagination() {
    const container = document.getElementById('pagination');
    
    if (totalPages <= 1) {
        container.innerHTML = '';
        return;
    }

    let paginationHTML = '';
    
    // Botão anterior
    paginationHTML += `
        <button ${currentPage === 1 ? 'disabled' : ''} onclick="changePage(${currentPage - 1})">
            Anterior
        </button>
    `;

    // Páginas
    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || (i >= currentPage - 2 && i <= currentPage + 2)) {
            paginationHTML += `
                <button class="${i === currentPage ? 'active' : ''}" onclick="changePage(${i})">
                    ${i}
                </button>
            `;
        } else if (i === currentPage - 3 || i === currentPage + 3) {
            paginationHTML += '<span>...</span>';
        }
    }

    // Botão próximo
    paginationHTML += `
        <button ${currentPage === totalPages ? 'disabled' : ''} onclick="changePage(${currentPage + 1})">
            Próximo
        </button>
    `;

    container.innerHTML = paginationHTML;
}

function changePage(page) {
    if (page < 1 || page > totalPages) return;
    currentPage = page;
    loadProducts();
}

function changePageSize() {
    currentPageSize = parseInt(document.getElementById('pageSize').value);
    currentPage = 1;
    loadProducts();
}

function searchProducts() {
    currentSearch = document.getElementById('searchInput').value;
    currentPage = 1;
    loadProducts();
}

function filterProducts() {
    currentCategoryFilter = document.getElementById('categoryFilter').value;
    currentPage = 1;
    loadProducts();
}

function updateCategorySelects() {
    const categorySelects = document.querySelectorAll('#productCategory, #categoryFilter');
    
    categorySelects.forEach(select => {
        const currentValue = select.value;
        select.innerHTML = '';
        
        if (select.id === 'categoryFilter') {
            select.innerHTML = '<option value="">Todas as categorias</option>';
        }
        
        categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category.id;
            option.textContent = category.name;
            select.appendChild(option);
        });
        
        if (currentValue) {
            select.value = currentValue;
        }
    });
}

function openProductModal(productId = null) {
    const modal = document.getElementById('productModal');
    const title = document.getElementById('productModalTitle');
    const form = document.getElementById('productForm');
    const idInput = document.getElementById('productId');

    if (productId) {
        const product = products.find(p => p.id === productId);
        title.textContent = 'Editar Produto';
        document.getElementById('productName').value = product.name;
        document.getElementById('productDescription').value = product.description || '';
        document.getElementById('productPrice').value = product.price;
        document.getElementById('productCategory').value = product.categoryId;
        idInput.value = product.id;
    } else {
        title.textContent = 'Novo Produto';
        form.reset();
        idInput.value = '';
    }

    modal.style.display = 'block';
}

function closeProductModal() {
    document.getElementById('productModal').style.display = 'none';
}

async function handleProductSubmit(e) {
    e.preventDefault();
    
    const productId = document.getElementById('productId').value;
    const formData = {
        name: document.getElementById('productName').value,
        description: document.getElementById('productDescription').value,
        price: parseFloat(document.getElementById('productPrice').value),
        categoryId: parseInt(document.getElementById('productCategory').value)
    };

    try {
        const url = productId ? `/api/products/${productId}` : '/api/products';
        const method = productId ? 'PUT' : 'POST';
        
        const response = await fetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Erro ao salvar produto');
        }

        showSuccess(productId ? 'Produto atualizado com sucesso!' : 'Produto criado com sucesso!');
        closeProductModal();
        await loadProducts();
    } catch (error) {
        showError('Erro ao salvar produto: ' + error.message);
    }
}

async function editProduct(productId) {
    openProductModal(productId);
}

async function deleteProduct(productId) {
    if (!confirm('Tem certeza que deseja excluir este produto?')) return;

    try {
        const response = await fetch(`/api/products/${productId}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Erro ao excluir produto');
        }

        showSuccess('Produto excluído com sucesso!');
        await loadProducts();
    } catch (error) {
        showError('Erro ao excluir produto: ' + error.message);
    }
}

// ===== FUNÇÕES UTILITÁRIAS =====

function showError(message) {
    showMessage(message, 'error');
}

function showSuccess(message) {
    showMessage(message, 'success');
}

function showMessage(message, type) {
    const messageDiv = document.createElement('div');
    messageDiv.className = type;
    messageDiv.textContent = message;
    
    const container = document.querySelector('.container');
    container.insertBefore(messageDiv, container.firstChild);
    
    setTimeout(() => {
        messageDiv.remove();
    }, 5000);
}

// Fechar modais ao clicar fora
window.onclick = function(event) {
    const productModal = document.getElementById('productModal');
    const categoryModal = document.getElementById('categoryModal');
    
    if (event.target === productModal) {
        closeProductModal();
    }
    if (event.target === categoryModal) {
        closeCategoryModal();
    }
}