// Negroo Store/public/js/admin-collections.js

document.addEventListener('DOMContentLoaded', async () => {

    // ✅ MODIFIED: Define a function to fetch and display collections (made global)
    window.fetchAndDisplayAdminCollections = async function() {
        const collectionsTableBody = document.getElementById('collections-table-body');
        const paginationContainer = document.getElementById('collections-pagination');

        console.log('[AdminCollectionsJS] fetchAndDisplayAdminCollections called.');
        if (!collectionsTableBody) {
            console.error('[AdminCollectionsJS] collectionsTableBody is null. Cannot proceed.');
            return;
        }

        collectionsTableBody.innerHTML = '<tr><td colspan="6" class="text-center text-muted">Loading collections...</td></tr>';

        try {
            // Using window.fetchWithAuth for consistent authentication handling
            const response = await window.fetchWithAuth('http://localhost:3000/api/admin/product-collections'); // ✅ FIX: Corrected API endpoint to use admin prefix
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to fetch collections.');
            }

            // ✅ FIX: Access the collections array from the data object
            const collections = data.collections;

            collectionsTableBody.innerHTML = ''; // Clear loading message
            if (collections.length === 0) {
                collectionsTableBody.innerHTML = '<tr><td colspan="6" class="text-center text-muted">No collections found.</td></tr>';
                return;
            }

            // ✅ MODIFIED: Corrected loop to use the 'collections' array and display Arabic name if available
            collections.forEach(collection => {
                const row = document.createElement('tr');
                const collectionImageUrl = collection.imageUrl || '/images/placeholder-collection.jpg';
                const collectionName = collection.name_ar || collection.name; // ✅ NEW: Use Arabic name if available
                const collectionDescription = collection.description_ar || collection.description; // ✅ NEW: Use Arabic description if available
                row.innerHTML = `
                    <td>${collection._id}</td>
                    <td>
                        <img src="${collectionImageUrl}" alt="${collectionName}" style="width: 50px; height: 50px; object-fit: cover; border-radius: 5px;">
                    </td>
                    <td>${collectionName}</td>
                    <td>${(collectionDescription || '').substring(0, 50)}${collectionDescription && collectionDescription.length > 50 ? '...' : ''}</td>
                    <td>${collection.products ? collection.products.length : 0}</td>
                    <td>
                        <a href="/admin/collections/edit/${collection._id}" class="btn btn-sm btn-info me-2"><i class="fas fa-edit"></i> Edit</a>
                        <button class="btn btn-sm btn-danger delete-collection-btn" data-id="${collection._id}"><i class="fas fa-trash"></i> Delete</button>
                    </td>
                `;
                collectionsTableBody.appendChild(row);
            });

            // Attach delete event listeners
            collectionsTableBody.querySelectorAll('.delete-collection-btn').forEach(button => {
                button.addEventListener('click', handleDeleteCollection);
            });

            // ✅ NEW: Add pagination logic
            window.renderPagination(paginationContainer, data.currentPage, data.totalPages, (newPage) => {
                window.currentCollectionPage = newPage;
                window.fetchAndDisplayAdminCollections();
            });

        } catch (error) {
            console.error('Error fetching collections:', error);
            collectionsTableBody.innerHTML = `<tr><td colspan="6" class="text-center text-danger">Failed to load collections: ${error.message}</td></tr>`;
            window.showToast(`Failed to load collections: ${error.message}`, 'danger');
        }
    }


    const collectionForm = document.getElementById('collectionForm');
    const collectionIdInput = document.getElementById('collectionId');
    const nameInput = document.getElementById('name');
    const nameArInput = document.getElementById('name_ar'); // ✅ NEW: Arabic name input
    const descriptionInput = document.getElementById('description');
    const descriptionArInput = document.getElementById('description_ar'); // ✅ NEW: Arabic description input
    const imageUrlInput = document.getElementById('imageUrl');
    // ✅ REMOVED: imageUrlArInput as we are now using a single image for both languages
    const collectionImagePreview = document.getElementById('collectionImagePreview');
    // ✅ REMOVED: collectionImageArPreview
    const imagePlaceholder = document.getElementById('imagePlaceholder');
    // ✅ REMOVED: imagePlaceholderAr
    const productsSelect = document.getElementById('products');
    const suggestedOnProductsSelect = document.getElementById('suggestedOnProducts');
    const suggestedOnCategoriesSelect = document.getElementById('suggestedOnCategories');
    const tagsInput = document.getElementById('tags');


    async function handleDeleteCollection(event) {
        const collectionId = event.currentTarget.dataset.id;
        if (!window.showConfirmation('هل أنت متأكد أنك تريد حذف هذه المجموعة؟ لا يمكن التراجع عن هذا الإجراء.')) { // ✅ MODIFIED: Use the custom confirmation modal
            return;
        }

        try {
            const response = await window.fetchWithAuth(`http://localhost:3000/api/product-collections/${collectionId}`, {
                method: 'DELETE'
            });
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'فشل حذف المجموعة.');
            }

            window.showToast(data.message || 'تم حذف المجموعة بنجاح!', 'success');
            window.fetchAndDisplayAdminCollections(); // Refresh the table
        } catch (error) {
            console.error('Error deleting collection:', error);
            window.showToast(`فشل حذف المجموعة: ${error.message}`, 'danger');
        }
    }

    async function populateFormSelects() {
        console.log('[AdminCollectionsJS] populateFormSelects called.');
        try {
            const productsResponse = await window.fetchWithAuth('http://localhost:3000/api/products?limit=9999');
            const productsData = await productsResponse.json();
            const allProducts = productsData.products;

            // ✅ FIX: The API endpoint for categories returns an object with a 'categories' key.
            const categoriesResponse = await window.fetchWithAuth('http://localhost:3000/api/categories?limit=9999');
            const categoriesData = await categoriesResponse.json();
            const allCategories = categoriesData.categories;

            if (productsSelect) {
                productsSelect.innerHTML = '';
                allProducts.forEach(product => {
                    const option = document.createElement('option');
                    option.value = product._id;
                    option.textContent = product.name;
                    productsSelect.appendChild(option);
                });
            }

            if (suggestedOnProductsSelect) {
                suggestedOnProductsSelect.innerHTML = '';
                allProducts.forEach(product => {
                    const option = document.createElement('option');
                    option.value = product._id;
                    option.textContent = product.name;
                    suggestedOnProductsSelect.appendChild(option);
                });
            }

            if (suggestedOnCategoriesSelect) {
                suggestedOnCategoriesSelect.innerHTML = '';
                allCategories.forEach(category => {
                    const option = document.createElement('option');
                    option.value = category._id;
                    option.textContent = category.name;
                    suggestedOnCategoriesSelect.appendChild(option);
                });
            }

            if (collectionIdInput && collectionIdInput.value) {
                const collectionId = collectionIdInput.value;
                const response = await window.fetchWithAuth(`http://localhost:3000/api/admin/product-collections/${collectionId}`); // ✅ FIX: Corrected API endpoint to use admin prefix
                const collectionData = await response.json();

                if (!response.ok) {
                    throw new Error(collectionData.message || 'فشل جلب المجموعة للتعديل.');
                }

                if (nameInput) nameInput.value = collectionData.name || '';
                if (nameArInput) nameArInput.value = collectionData.name_ar || '';
                if (descriptionInput) descriptionInput.value = collectionData.description || '';
                if (descriptionArInput) descriptionArInput.value = collectionData.description_ar || '';

                if (collectionData.imageUrl && collectionImagePreview) {
                    collectionImagePreview.src = collectionData.imageUrl;
                    collectionImagePreview.classList.remove('hidden');
                    if (imagePlaceholder) imagePlaceholder.classList.add('hidden');
                } else {
                    if (collectionImagePreview) collectionImagePreview.classList.add('hidden');
                    if (imagePlaceholder) imagePlaceholder.classList.remove('hidden');
                }

                // ✅ REMOVED: Logic for imageUrl_ar as we are now using a single image

                if (tagsInput) tagsInput.value = collectionData.tags ? collectionData.tags.join(', ') : '';

                if (productsSelect && collectionData.products) {
                    const selectedProducts = collectionData.products.map(p => p._id ? p._id.toString() : p.toString());
                    $(productsSelect).val(selectedProducts).trigger('change');
                }

                if (suggestedOnProductsSelect && collectionData.suggestedOnProducts) {
                    const selectedSuggestedProducts = collectionData.suggestedOnProducts.map(p => p._id ? p._id.toString() : p.toString());
                    $(suggestedOnProductsSelect).val(selectedSuggestedProducts).trigger('change');
                }

                if (suggestedOnCategoriesSelect && collectionData.suggestedOnCategories) {
                    const selectedSuggestedCategories = collectionData.suggestedOnCategories.map(c => c._id ? c._id.toString() : c.toString());
                    $(suggestedOnCategoriesSelect).val(selectedSuggestedCategories).trigger('change');
                }
            }

        } catch (error) {
            console.error('Error populating form selects or fetching collection for edit:', error);
            window.showToast(`Error loading form data: ${error.message}`, 'danger');
        }
    }

    function setupImagePreview() {
        if (imageUrlInput) {
            imageUrlInput.addEventListener('change', function() {
                const file = this.files[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onload = function(e) {
                        if (collectionImagePreview) {
                            collectionImagePreview.src = e.target.result;
                            collectionImagePreview.classList.remove('hidden');
                        }
                        if (imagePlaceholder) imagePlaceholder.classList.add('hidden');
                    };
                    reader.readAsDataURL(file);
                } else {
                    if (collectionImagePreview && (!collectionImagePreview.src || collectionImagePreview.src.includes('placeholder'))) {
                        collectionImagePreview.classList.add('hidden');
                        if (imagePlaceholder) imagePlaceholder.classList.remove('hidden');
                    }
                }
            });
        }
    }

    async function handleCollectionFormSubmit(event) {
        event.preventDefault();

        const collectionId = collectionIdInput ? collectionIdInput.value : '';
        const isEditMode = !!collectionId;

        const formData = new FormData();
        formData.append('name', nameInput.value);
        formData.append('name_ar', nameArInput.value); // ✅ NEW: Append Arabic name
        formData.append('description', descriptionInput.value);
        formData.append('description_ar', descriptionArInput.value); // ✅ NEW: Append Arabic description
        formData.append('tags', tagsInput.value);

        const selectedProducts = $(productsSelect).val() || [];
        selectedProducts.forEach(id => formData.append('products[]', id));

        const selectedSuggestedOnProducts = $(suggestedOnProductsSelect).val() || [];
        selectedSuggestedOnProducts.forEach(id => formData.append('suggestedOnProducts[]', id));

        const selectedSuggestedOnCategories = $(suggestedOnCategoriesSelect).val() || [];
        selectedSuggestedOnCategories.forEach(id => formData.append('suggestedOnCategories[]', id));

        if (imageUrlInput && imageUrlInput.files && imageUrlInput.files.length > 0) {
            formData.append('imageUrl', imageUrlInput.files[0]);
        }

        try {
            const url = isEditMode
                ? `http://localhost:3000/api/admin/product-collections/${collectionId}` // ✅ FIX: Corrected API endpoint to use admin prefix
                : 'http://localhost:3000/api/admin/product-collections'; // ✅ FIX: Corrected API endpoint to use admin prefix
            const method = isEditMode ? 'PUT' : 'POST';

            // ✅ FIX: Using fetchWithAuth to handle headers automatically
            const response = await window.fetchWithAuth(url, {
                method: method,
                body: formData
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || `Failed to ${isEditMode ? 'update' : 'add'} collection.`);
            }

            window.showToast(data.message || `Collection ${isEditMode ? 'updated' : 'added'} successfully!`, 'success');
            setTimeout(() => {
                window.location.href = '/admin/collections';
            }, 500);

        } catch (error) {
            console.error(`Error ${isEditMode ? 'updating' : 'add'} collection:`, error);
            window.showToast(`Failed to ${isEditMode ? 'update' : 'add'} collection: ${error.message}`, 'danger');
        }
    }


    if (collectionForm) {
        await populateFormSelects();
        setupImagePreview();

        if (productsSelect) {
            $(productsSelect).select2({
                placeholder: "Select products for this collection",
                allowClear: true,
                width: '100%'
            });
        }

        if (suggestedOnProductsSelect) {
            $(suggestedOnProductsSelect).select2({
                placeholder: "Select suggested products to suggest this collection on",
                allowClear: true,
                width: '100%'
            });
        }

        if (suggestedOnCategoriesSelect) {
            $(suggestedOnCategoriesSelect).select2({
                placeholder: "Select suggested categories to suggest this collection on",
                allowClear: true,
                width: '100%'
            });
        }

        collectionForm.addEventListener('submit', handleCollectionFormSubmit);
    }
});
