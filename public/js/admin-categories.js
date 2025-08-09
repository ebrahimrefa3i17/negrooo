// Negroo Store/public/js/admin-categories.js

document.addEventListener('DOMContentLoaded', () => {
    // Check if we are on the category form page (new or edit)
    const categoryForm = document.getElementById('categoryForm');
    if (categoryForm) {
        initializeCategoryForm();
    }

    // Check if we are on the categories list page
    const categoriesTableBody = document.getElementById('categories-table-body');
    if (categoriesTableBody) {
        loadCategoriesTable();
    }
});


// --- Functions for Category Form (Add/Edit) ---
async function initializeCategoryForm() {
    const categoryForm = document.getElementById('categoryForm');
    const nameInput = document.getElementById('name');
    const nameArInput = document.getElementById('name_ar');
    const descriptionInput = document.getElementById('description');
    const descriptionArInput = document.getElementById('description_ar');
    const parentCategorySelect = document.getElementById('parentCategory');
    const categoryImageInput = document.getElementById('categoryImage');
    const categoryImagePreview = document.getElementById('categoryImagePreview');
    const categoryMediaPlaceholder = document.getElementById('categoryMediaPlaceholder');
    const submitButton = categoryForm.querySelector('button[type="submit"]');
    const isFeaturedCheckbox = document.getElementById('isFeatured');

    const isEditMode = window.location.pathname.includes('/edit/');
    let categoryId = null;

    // Load existing category data if in edit mode
    if (isEditMode) {
        categoryId = window.location.pathname.split('/').pop();
        document.title = `Edit Category`;
        try {
            const response = await window.fetchWithAuth(`/api/admin/categories/${categoryId}`);
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to fetch category data.');
            }
            const categoryData = await response.json();
            
            if (nameInput) nameInput.value = categoryData.name;
            if (nameArInput) nameArInput.value = categoryData.name_ar || '';
            if (descriptionInput) descriptionInput.value = categoryData.description || '';
            if (descriptionArInput) descriptionArInput.value = categoryData.description_ar || '';
            
            if (isFeaturedCheckbox) {
                isFeaturedCheckbox.checked = categoryData.isFeatured;
            } else {
                console.warn("isFeaturedCheckbox element not found in category form.");
            }
            
            if (categoryData.imageUrl && categoryImagePreview) {
                categoryImagePreview.src = categoryData.imageUrl;
                categoryImagePreview.style.display = 'block';
                if (categoryMediaPlaceholder) {
                    categoryMediaPlaceholder.style.display = 'none';
                }
            } else if (categoryImagePreview && categoryMediaPlaceholder) {
                categoryImagePreview.style.display = 'none';
                categoryMediaPlaceholder.style.display = 'block';
            }

            if (categoryData.parentCategory && categoryData.parentCategory._id) {
                parentCategorySelect.value = categoryData.parentCategory._id;
            } else {
                if (parentCategorySelect) parentCategorySelect.value = '';
            }

            document.title = `Edit Category: ${categoryData.name}`;

        } catch (error) {
            console.error('Error loading category for edit:', error);
            window.showToast('Error loading category data. ' + error.message, 'danger');
        }
    } else {
        if (categoryImagePreview && categoryMediaPlaceholder) {
            categoryImagePreview.style.display = 'none';
            categoryMediaPlaceholder.style.display = 'block';
        }
    }

    await populateParentCategoryDropdown(parentCategorySelect, categoryId);

    const displayCategoryImagePreview = (file, previewElement, placeholderElement) => {
        if (file) {
            if (previewElement) {
                previewElement.src = URL.createObjectURL(file);
                previewElement.style.display = 'block';
            }
            if (placeholderElement) placeholderElement.style.display = 'none';
        } else {
            if (previewElement) {
                previewElement.src = '#';
                previewElement.style.display = 'none';
            }
            if (placeholderElement) placeholderElement.style.display = 'block';
        }
    };

    if (categoryImageInput) {
        categoryImageInput.addEventListener('change', function() {
            displayCategoryImagePreview(this.files[0], categoryImagePreview, categoryMediaPlaceholder);
        });
    }

    categoryForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (submitButton) {
            submitButton.disabled = true;
            submitButton.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Saving...';
        }

        const formData = new FormData();
        if (nameInput) formData.append('name', nameInput.value);
        if (nameArInput) formData.append('name_ar', nameArInput.value);
        if (descriptionInput) formData.append('description', descriptionInput.value);
        if (descriptionArInput) formData.append('description_ar', descriptionArInput.value);
        if (parentCategorySelect && parentCategorySelect.value) {
            formData.append('parentCategory', parentCategorySelect.value);
        }
        if (categoryImageInput && categoryImageInput.files.length > 0) {
            formData.append('categoryImage', categoryImageInput.files[0]);
        }
        if (isFeaturedCheckbox) {
            formData.append('isFeatured', isFeaturedCheckbox.checked ? 'true' : 'false');
        } else {
            console.warn("isFeaturedCheckbox element not found during form submission.");
        }

        if (nameInput && !nameInput.value.trim()) {
            window.showToast('Category name cannot be empty.', 'warning');
            if (submitButton) {
                submitButton.disabled = false;
                submitButton.innerHTML = '<i class="fas fa-save me-2"></i>Save Category';
            }
            return;
        }
        // ✅ NEW: Validation for Arabic name
        if (nameArInput && !nameArInput.value.trim()) {
            window.showToast('Arabic category name cannot be empty.', 'warning');
            if (submitButton) {
                submitButton.disabled = false;
                submitButton.innerHTML = '<i class="fas fa-save me-2"></i>Save Category';
            }
            return;
        }

        try {
            let response;
            let url;
            let method;

            if (isEditMode) {
                url = `/api/admin/categories/${categoryId}`;
                method = 'PUT';
            } else {
                url = '/api/admin/categories';
                method = 'POST';
            }

            const headers = {};
            if (window.currentAuthToken) { 
                headers['Authorization'] = `Bearer ${window.currentAuthToken}`;
            }

            response = await window.fetchWithAuth(url, {
                method: method,
                body: formData
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Category operation failed.');
            }

            window.showToast(isEditMode ? 'Category updated successfully!' : 'Category added successfully!', 'success');
            setTimeout(() => {
                window.location.href = '/admin/categories';
            }, 1500);

        } catch (error) {
            console.error('Category form submission error:', error);
            window.showToast(`Category operation failed: ${error.message}`, 'danger');
        } finally {
            if (submitButton) {
                submitButton.disabled = false;
                submitButton.innerHTML = '<i class="fas fa-save me-2"></i>Save Category';
            }
        }
    });
}

// ✅ UPDATED: Function to populate parent category dropdown with both English and Arabic names
async function populateParentCategoryDropdown(selectElement, currentCategoryId = null) {
    if (!selectElement) return;

    try {
        const response = await window.fetchWithAuth('/api/admin/categories');
        if (!response.ok) {
            throw new Error('Failed to fetch categories for dropdown.');
        }
        const data = await response.json();
        const categories = data.categories;

        selectElement.innerHTML = '<option value="">No Parent (Top-level Category)</option>';

        categories.forEach(category => {
            if (category._id !== currentCategoryId) {
                const option = document.createElement('option');
                option.value = category._id;
                // Show both names for better clarity in the admin panel
                option.textContent = `${category.name} (${category.name_ar || 'N/A'})`; 
                
                selectElement.appendChild(option);
            }
        });
    } catch (error) {
        console.error('Error populating parent category dropdown:', error);
        window.showToast('Error loading parent categories.', 'danger');
    }
}


// --- Functions for Categories List Page ---
async function loadCategoriesTable() {
    const categoriesTableBody = document.getElementById('categories-table-body');
    const paginationContainer = document.getElementById('categories-pagination');
    
    if (!categoriesTableBody) {
        console.warn('Categories table body not found on this page. Skipping table rendering.');
        return;
    }
    
    if (!paginationContainer) {
        console.warn('Pagination container not found on this page. Skipping pagination rendering.');
    }

    let currentPage = 1;
    let currentLimit = 10;
    let currentSortBy = 'createdAt';
    let currentSortOrder = 'desc';

    async function fetchAndRenderCategories() {
        categoriesTableBody.innerHTML = '<tr><td colspan="6" class="text-center text-muted">Loading categories...</td></tr>';
        try {
            const url = `/api/admin/categories?page=${currentPage}&limit=${currentLimit}&sortBy=${currentSortBy}&sortOrder=${currentSortOrder}`;
            const response = await window.fetchWithAuth(url);
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to fetch categories.');
            }
            const data = await response.json();
            const categories = data.categories;
            const totalPages = data.totalPages;

            categoriesTableBody.innerHTML = '';

            if (categories.length === 0) {
                categoriesTableBody.innerHTML = '<tr><td colspan="6" class="text-center text-muted">No categories found.</td></tr>';
            } else {
                categories.forEach(category => {
                    const row = document.createElement('tr');
                    // ✅ UPDATED: Display both English and Arabic names in the table
                    const categoryNameDisplay = category.name_ar ? `${category.name} (${category.name_ar})` : category.name;
                    const parentNameDisplay = category.parentCategory && category.parentCategory.name 
                                        ? (category.parentCategory.name_ar ? `${category.parentCategory.name} (${category.parentCategory.name_ar})` : category.parentCategory.name)
                                        : '';
                    const displayName = parentNameDisplay ? `${parentNameDisplay} &gt; ${categoryNameDisplay}` : categoryNameDisplay;

                    row.innerHTML = `
                        <td>${category._id}</td>
                        <td>
                            <img src="${category.imageUrl}" alt="${category.name}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 5px;">
                        </td>
                        <td>${displayName}</td>
                        <td>${category.description || category.description_ar || ''}</td>
                        <td>
                            <div class="form-check form-switch d-inline-block me-3">
                                <input class="form-check-input is-featured-checkbox" type="checkbox" id="featuredSwitch-${category._id}" data-id="${category._id}" ${category.isFeatured ? 'checked' : ''}>
                                <label class="form-check-label" for="featuredSwitch-${category._id}">Featured</label>
                            </div>
                        </td>
                        <td>
                            <a href="/admin/categories/edit/${category._id}" class="btn btn-sm btn-info me-2"><i class="fas fa-edit"></i> Edit</a>
                            <button class="btn btn-sm btn-danger delete-category-btn" data-id="${category._id}"><i class="fas fa-trash-alt"></i> Delete</button>
                        </td>
                    `;
                    categoriesTableBody.appendChild(row);
                });

                categoriesTableBody.querySelectorAll('.delete-category-btn').forEach(button => {
                    button.addEventListener('click', async () => {
                        const categoryId = button.dataset.id;
                        if (confirm('Are you sure you want to delete this category?')) {
                            try {
                                const response = await window.fetchWithAuth(`/api/admin/categories/${categoryId}`, {
                                    method: 'DELETE'
                                });
                                if (!response.ok) {
                                    const errorData = await response.json();
                                    throw new Error(errorData.message || 'Failed to delete category.');
                                }
                                window.showToast('Category deleted successfully!', 'success');
                                fetchAndRenderCategories();
                            } catch (error) {
                                console.error('Error deleting category:', error);
                                window.showToast('Error: ' + error.message, 'danger');
                            }
                        }
                    });
                });

                categoriesTableBody.querySelectorAll('.is-featured-checkbox').forEach(checkbox => {
                    checkbox.addEventListener('change', async (event) => {
                        const categoryId = event.target.dataset.id;
                        const isFeatured = event.target.checked;
                        
                        try {
                            const response = await window.fetchWithAuth(`/api/admin/categories/${categoryId}`, {
                                method: 'PUT',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ isFeatured: isFeatured })
                            });
                            const data = await response.json();
                            if (response.ok) {
                                window.showToast(`Category '${data.category.name}' featured status updated to ${isFeatured}.`, 'success');
                            } else {
                                throw new Error(data.message || 'Failed to update featured status.');
                            }
                        } catch (error) {
                            console.error('Error updating featured status:', error);
                            window.showToast(`Error updating featured status: ${error.message}`, 'danger');
                            event.target.checked = !isFeatured;
                        }
                    });
                });
            }
            if (paginationContainer) {
                window.renderPagination(paginationContainer, currentPage, totalPages, (page) => {
                    currentPage = page;
                    fetchAndRenderCategories();
                });
            }


            document.querySelectorAll('.sortable-header').forEach(header => {
                header.removeEventListener('click', handleSortClick);
                header.addEventListener('click', handleSortClick);
            });
            window.updateSortIcons(currentSortBy, currentSortOrder);

        } catch (error) {
            console.error('Error loading categories table:', error);
            categoriesTableBody.innerHTML = `<tr><td colspan="6" class="text-center text-danger">Error loading categories: ${error.message}</td></tr>`;
            window.showToast('Error loading categories: ' + error.message, 'danger');
        }
    }

    function handleSortClick(event) {
        const header = event.currentTarget;
        const sortBy = header.dataset.sortBy;
        let sortOrder = header.dataset.sortOrder;

        if (currentSortBy === sortBy) {
            currentSortOrder = sortOrder === 'asc' ? 'desc' : 'asc';
        } else {
            currentSortBy = sortBy;
            currentSortOrder = 'asc';
        }
        header.dataset.sortOrder = currentSortOrder;
        fetchAndRenderCategories();
    }

    fetchAndRenderCategories();
}
