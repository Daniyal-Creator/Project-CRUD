// ini kuncinya buat nyimpen data di localStorage
const STORAGE_KEY = 'UR_RECIPES_DATA';

// ambil semua elemen penting dari halaman
const formContainer = document.getElementById('form-container');
const recipeForm = document.getElementById('recipe-form');
const recipeListContainer = document.getElementById('recipe-list');
const formTitle = document.getElementById('form-title');
const submitBtn = document.getElementById('submit-btn');
const cancelBtn = document.getElementById('cancel-btn');

// input-input di dalam formulir
const idInput = document.getElementById('recipe-id');
const nameInput = document.getElementById('recipe-name');
const ingredientsInput = document.getElementById('recipe-ingredients');
const stepsInput = document.getElementById('recipe-steps');
const searchInput = document.getElementById('search-input');

// jalanin app-nya pas halaman selesai dimuat
document.addEventListener('DOMContentLoaded', () => {
    // cek dulu, ini halaman resep atau bukan
    if (recipeForm && recipeListContainer) {
        recipeForm.addEventListener('submit', handleSubmit);
        if (searchInput) {
            searchInput.addEventListener('input', handleSearch);
        }
        renderRecipes();
    }
});

// fungsi buat nyari resep secara real-time
function handleSearch(e) {
    const query = e.target.value.toLowerCase();
    const recipes = getRecipes();
    
    if (!query) {
        renderRecipes(recipes);
        return;
    }
    
    const filtered = recipes.filter(r => 
        r.name.toLowerCase().includes(query) || 
        r.ingredients.toLowerCase().includes(query)
    );
    renderRecipes(filtered);
}

function scrollToForm() {
    if (formContainer) {
        window.scrollTo({
            top: formContainer.offsetTop - 100,
            behavior: 'smooth'
        });
    }
}

// 1. BACA — ambil semua data resep dari localStorage
function getRecipes() {
    const rawData = localStorage.getItem(STORAGE_KEY);
    return rawData ? JSON.parse(rawData) : [];
}

// helper buat nyimpen data balik ke localStorage
function saveRecipes(recipes) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(recipes));
}

// 2. SIMPAN — handle submit formulir, bisa buat baru atau edit yang lama
function handleSubmit(e) {
    e.preventDefault();

    const id = idInput.value;
    const newName = nameInput.value.trim();
    const newIngredients = ingredientsInput.value.trim();
    const newSteps = stepsInput.value.trim();

    if (!newName || !newIngredients || !newSteps) {
        alert("Harap isi semua kolom.");
        return;
    }

    const recipes = getRecipes();

    if (id) {
        // kalau ada ID-nya, berarti lagi edit resep yang sudah ada
        const index = recipes.findIndex(r => r.id === id);
        if (index !== -1) {
            recipes[index] = {
                id: id,
                name: newName,
                ingredients: newIngredients,
                steps: newSteps
            };
        }
    } else {
        // kalau nggak ada ID-nya, bikin resep baru aja
        const newRecipe = {
            id: Date.now().toString(36) + Math.random().toString(36).substring(2, 7),
            name: newName,
            ingredients: newIngredients,
            steps: newSteps
        };
        recipes.push(newRecipe);
    }

    saveRecipes(recipes);
    resetForm();
    renderRecipes();
}

// 3. TAMPILKAN — render semua kartu resep ke layar
function renderRecipes(filteredRecipes = null) {
    const recipes = filteredRecipes !== null ? filteredRecipes : getRecipes();
    recipeListContainer.innerHTML = '';

    if (recipes.length === 0) {
        recipeListContainer.innerHTML = `
            <div class="col-span-full py-12 text-center text-on-surface-variant bg-surface-container-low rounded-xl border-2 border-dashed border-outline-variant/30">
                <span class="material-symbols-outlined text-4xl mb-3 text-secondary">menu_book</span>
                <h3 class="text-xl font-bold font-headline mb-2 text-on-surface">Belum ada resep</h3>
                <p>Tambahkan resep pertama Anda menggunakan formulir di atas.</p>
            </div>
        `;
        return;
    }

    recipes.forEach(recipe => {
        const cardHTML = `
            <div class="recipe-card-enter bg-surface-container-lowest rounded-xl group hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-outline-variant/10 flex flex-col p-6">
                <!-- bagian judul dan badge -->
                <div class="flex justify-between items-start mb-4 gap-4">
                    <h3 class="text-xl font-bold text-[#1b1c1b] dark:text-stone-100 font-headline line-clamp-2">${escapeHTML(recipe.name)}</h3>
                    <div class="shrink-0 text-[10px] font-bold text-[#9d4300] dark:text-[#f97316] bg-[#fceee6] dark:bg-stone-800 px-3 py-1 rounded-full uppercase tracking-widest border border-[#fbdacd] dark:border-stone-700">
                        Resep
                    </div>
                </div>
                    
                    <div class="space-y-4 mb-6">
                        <div>
                            <p class="text-[10px] font-label font-bold uppercase tracking-widest text-secondary/80 mb-1">Bahan-bahan</p>
                            <p class="text-sm text-on-surface-variant font-body line-clamp-2 whitespace-pre-wrap">${escapeHTML(recipe.ingredients)}</p>
                        </div>
                        <div>
                            <p class="text-[10px] font-label font-bold uppercase tracking-widest text-tertiary/80 mb-1">Cara Memasak</p>
                            <p class="text-sm text-on-surface-variant font-body line-clamp-2 whitespace-pre-wrap">${escapeHTML(recipe.steps)}</p>
                        </div>
                    </div>

                    <div class="flex items-center justify-between pt-4 border-t border-outline-variant/10">
                        <button class="text-[#9d4300] dark:text-[#f97316] font-medium text-sm hover:underline flex items-center gap-1" onclick="viewRecipe('${recipe.id}')"><span class="material-symbols-outlined text-sm">visibility</span> Lihat Resep</button>
                        <div class="flex gap-4">
                            <button onclick="editRecipe('${recipe.id}')" class="text-tertiary hover:opacity-80 transition-opacity hover:scale-110" aria-label="Edit">
                                <span class="material-symbols-outlined">edit</span>
                            </button>
                            <button onclick="deleteRecipe('${recipe.id}')" class="text-error hover:opacity-80 transition-opacity hover:scale-110" aria-label="Delete">
                                <span class="material-symbols-outlined">delete</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        // masukin kartu ke kontainer, pakai insertAdjacentHTML biar aman dari XSS
        recipeListContainer.insertAdjacentHTML('beforeend', cardHTML);
    });
}

// 4. EDIT — isi formulir dengan data resep yang mau diedit
function editRecipe(id) {
    const recipes = getRecipes();
    const recipe = recipes.find(r => r.id === id);

    if (recipe) {
        idInput.value = recipe.id;
        nameInput.value = recipe.name;
        ingredientsInput.value = recipe.ingredients;
        stepsInput.value = recipe.steps;

        // ubah tampilan formulir jadi mode edit
        formTitle.innerText = "Edit Resep";
        submitBtn.innerText = "Perbarui Resep";
        cancelBtn.classList.remove('hidden');

        // langsung scroll ke formulir biar user nggak bingung
        scrollToForm();
    }
}

// 5. HAPUS — minta konfirmasi dulu sebelum hapus resep
function deleteRecipe(id) {
    if (confirm("Apakah Anda yakin ingin menghapus resep ini?")) {
        const recipes = getRecipes();
        const updatedRecipes = recipes.filter(r => r.id !== id);
        saveRecipes(updatedRecipes);
        
        // kalau yang dihapus lagi diedit, reset formulirnya sekalian
        if (idInput.value === id) {
            resetForm();
        }
        
        renderRecipes();
    }
}

// helper buat beresin formulir balik ke kondisi awal
function resetForm() {
    recipeForm.reset();
    idInput.value = '';

    // kembaliin formulir ke mode 'tambah resep baru'
    formTitle.innerText = "Tambah Resep Baru";
    submitBtn.innerText = "Simpan Resep";
    cancelBtn.classList.add('hidden');
}

// helper keamanan — biar input user nggak bisa nge-inject HTML berbahaya
function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag));
}

// 6. DETAIL — tampilin modal dengan isi lengkap resep yang dipilih
function viewRecipe(id) {
    const recipes = getRecipes();
    const recipe = recipes.find(r => r.id === id);
    if(recipe) {
        const modalHtml = `
            <div id="recipe-modal" class="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8 bg-stone-900/60 dark:bg-black/80 backdrop-blur-sm opacity-0 transition-opacity duration-300" onclick="closeRecipeModal()">
                <div class="bg-[#fbf9f7] dark:bg-stone-900 border border-[#fbdacd] dark:border-stone-800 p-8 md:p-10 rounded-3xl shadow-2xl max-w-3xl w-full max-h-[85vh] overflow-y-auto transform scale-95 transition-transform duration-300" onclick="event.stopPropagation()">
                    <div class="flex justify-between items-start mb-8">
                        <h2 class="text-3xl md:text-4xl font-bold font-headline text-[#1b1c1b] dark:text-stone-100">${escapeHTML(recipe.name)}</h2>
                        <button onclick="closeRecipeModal()" class="text-stone-500 hover:text-[#9d4300] dark:hover:text-[#f97316] bg-white dark:bg-stone-800 hover:bg-[#fceee6] dark:hover:bg-stone-800 border border-[#e5e5e5] dark:border-stone-700 p-2 rounded-full transition-colors shrink-0 shadow-sm ml-4">
                            <span class="material-symbols-outlined">close</span>
                        </button>
                    </div>
                    <div class="space-y-8">
                        <div class="bg-white dark:bg-stone-950 p-6 rounded-2xl border border-[#e5e5e5] dark:border-stone-800">
                            <h3 class="text-xl font-bold text-[#9d4300] dark:text-[#f97316] mb-4 flex items-center gap-3"><span class="material-symbols-outlined">kitchen</span> Bahan-bahan</h3>
                            <div class="text-[#7d7d7d] dark:text-stone-300 whitespace-pre-wrap leading-relaxed">${escapeHTML(recipe.ingredients)}</div>
                        </div>
                        <div class="bg-white dark:bg-stone-950 p-6 rounded-2xl border border-[#e5e5e5] dark:border-stone-800">
                            <h3 class="text-xl font-bold text-[#1b1c1b] dark:text-stone-100 mb-4 flex items-center gap-3"><span class="material-symbols-outlined">format_list_numbered</span> Cara Memasak</h3>
                            <div class="text-[#7d7d7d] dark:text-stone-300 whitespace-pre-wrap leading-relaxed">${escapeHTML(recipe.steps)}</div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHtml);
        
        // kasih sedikit delay biar animasi masuk modal kelihatan mulus
        setTimeout(() => {
            const modal = document.getElementById('recipe-modal');
            const modalInner = modal.querySelector('div');
            modal.classList.remove('opacity-0');
            modalInner.classList.remove('scale-95');
            modalInner.classList.add('scale-100');
        }, 10);
    }
}

function closeRecipeModal() {
    const modal = document.getElementById('recipe-modal');
    if(modal) {
        modal.classList.add('opacity-0');
        modal.querySelector('div').classList.remove('scale-100');
        modal.querySelector('div').classList.add('scale-95');
        setTimeout(() => modal.remove(), 300);
    }
}
