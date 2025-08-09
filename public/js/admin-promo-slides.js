document.addEventListener('DOMContentLoaded', async () => {
    console.log('admin-promo-slides.js loaded.');

    const promoSlidesContainer = document.getElementById('promoSlidesContainer');
    const promoSlideModal = new bootstrap.Modal(document.getElementById('promoSlideModal'));
    const promoSlideForm = document.getElementById('promoSlideForm');
    const slideIdInput = document.getElementById('slideId');
    const saveSlideBtn = document.getElementById('saveSlideBtn');
    const addNewSlideBtn = document.getElementById('addNewSlideBtn');

    // Image previews
    const imagePreview = document.getElementById('imagePreview');
    const imagePreviewAr = document.getElementById('imagePreviewAr');
    const imagePlaceholder = document.getElementById('imagePlaceholder');
    const imagePlaceholderAr = document.getElementById('imagePlaceholderAr');
    const promoSlideImageInput = document.getElementById('promoSlideImage');
    const promoSlideImageArInput = document.getElementById('promoSlideImageAr');

    let currentSlideId = null;

    // Helper to render slides
    const renderSlides = (slides) => {
        promoSlidesContainer.innerHTML = '';
        if (!slides || slides.length === 0) {
            promoSlidesContainer.innerHTML = '<div class="col-12 text-center text-muted">No promo slides found.</div>';
            return;
        }

        slides.forEach(slide => {
            const slideCard = document.createElement('div');
            slideCard.className = 'col-md-6 col-lg-4';
            slideCard.innerHTML = `
                <div class="promo-slide-card card">
                    <div class="row g-0">
                        <div class="col-6">
                            <img src="${slide.imageUrl}" class="card-img-top" alt="${slide.title}">
                        </div>
                        <div class="col-6">
                            <img src="${slide.imageUrl_ar}" class="card-img-top" alt="${slide.title_ar}">
                        </div>
                    </div>
                    <div class="card-body">
                        <div class="d-flex justify-content-between align-items-start">
                            <h5 class="card-title">${slide.title} / ${slide.title_ar}</h5>
                            <div>
                                <span class="badge bg-${slide.isActive ? 'success' : 'danger'}">${slide.isActive ? 'Active' : 'Inactive'}</span>
                            </div>
                        </div>
                        <p class="card-text text-muted">${slide.description}</p>
                        <p class="card-text"><strong>Order:</strong> <span class="slide-order">${slide.order}</span></p>
                        <div class="d-flex justify-content-end gap-2 mt-3">
                            <button class="btn btn-sm btn-info edit-slide-btn" data-id="${slide._id}"><i class="fas fa-edit"></i></button>
                            <button class="btn btn-sm btn-danger delete-slide-btn" data-id="${slide._id}"><i class="fas fa-trash"></i></button>
                        </div>
                    </div>
                </div>
            `;
            promoSlidesContainer.appendChild(slideCard);
        });
        
        // Add event listeners for edit/delete buttons
        document.querySelectorAll('.edit-slide-btn').forEach(button => {
            button.addEventListener('click', async (e) => {
                const id = e.currentTarget.dataset.id;
                await fetchSlideForEdit(id);
            });
        });

        document.querySelectorAll('.delete-slide-btn').forEach(button => {
            button.addEventListener('click', async (e) => {
                const id = e.currentTarget.dataset.id;
                if (confirm('Are you sure you want to delete this slide?')) {
                    await deleteSlide(id);
                }
            });
        });
    };

    // Fetch all slides from the API
    const fetchSlides = async () => {
        try {
            promoSlidesContainer.innerHTML = '<div class="col-12 text-center text-muted">Loading promo slides...</div>';
            const response = await fetch('/api/admin/promo-slides', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });
            const slides = await response.json();
            if (response.ok) {
                renderSlides(slides);
            } else {
                promoSlidesContainer.innerHTML = `<div class="col-12 text-center text-danger">Failed to load slides: ${slides.message}</div>`;
                window.showToast(slides.message, 'danger');
            }
        } catch (error) {
            console.error('Error fetching promo slides:', error);
            promoSlidesContainer.innerHTML = '<div class="col-12 text-center text-danger">An error occurred while fetching slides.</div>';
            window.showToast('An error occurred while fetching slides.', 'danger');
        }
    };

    // Fetch a single slide for editing
    const fetchSlideForEdit = async (id) => {
        try {
            const response = await fetch(`/api/admin/promo-slides/${id}`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });
            const slide = await response.json();
            if (response.ok) {
                currentSlideId = id;
                document.getElementById('promoSlideModalLabel').textContent = 'Edit Promo Slide';
                slideIdInput.value = slide._id;

                // Populate form fields with English and Arabic data
                document.getElementById('slideTitle').value = slide.title;
                document.getElementById('slideTitleAr').value = slide.title_ar;
                document.getElementById('slideDescription').value = slide.description;
                document.getElementById('slideDescriptionAr').value = slide.description_ar;
                document.getElementById('slideButtonText').value = slide.buttonText;
                document.getElementById('slideButtonTextAr').value = slide.buttonText_ar;
                document.getElementById('slideButtonLink').value = slide.buttonLink;
                document.getElementById('slideOrder').value = slide.order;
                document.getElementById('slideIsActive').checked = slide.isActive;

                // Set image previews
                if (slide.imageUrl) {
                    imagePreview.src = slide.imageUrl;
                    imagePreview.style.display = 'block';
                    imagePlaceholder.style.display = 'none';
                } else {
                    imagePreview.src = '#';
                    imagePreview.style.display = 'none';
                    imagePlaceholder.style.display = 'block';
                }
                if (slide.imageUrl_ar) {
                    imagePreviewAr.src = slide.imageUrl_ar;
                    imagePreviewAr.style.display = 'block';
                    imagePlaceholderAr.style.display = 'none';
                } else {
                    imagePreviewAr.src = '#';
                    imagePreviewAr.style.display = 'none';
                    imagePlaceholderAr.style.display = 'block';
                }

                promoSlideModal.show();
            } else {
                window.showToast(slide.message, 'danger');
            }
        } catch (error) {
            console.error('Error fetching slide for edit:', error);
            window.showToast('An error occurred while fetching slide details.', 'danger');
        }
    };

    // Handle form submission (add/edit)
    promoSlideForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const formData = new FormData();
        
        // Manually append all form fields to handle correct data types
        formData.append('title', document.getElementById('slideTitle').value);
        formData.append('title_ar', document.getElementById('slideTitleAr').value);
        formData.append('description', document.getElementById('slideDescription').value);
        formData.append('description_ar', document.getElementById('slideDescriptionAr').value);
        formData.append('buttonText', document.getElementById('slideButtonText').value);
        formData.append('buttonText_ar', document.getElementById('slideButtonTextAr').value);
        formData.append('buttonLink', document.getElementById('slideButtonLink').value);
        formData.append('order', document.getElementById('slideOrder').value);
        formData.append('isActive', document.getElementById('slideIsActive').checked);
        
        // Handle image files, only append if a file is selected
        if (promoSlideImageInput.files[0]) {
            formData.append('promoSlideImage', promoSlideImageInput.files[0]);
        }
        if (promoSlideImageArInput.files[0]) {
            formData.append('promoSlideImage_ar', promoSlideImageArInput.files[0]);
        }

        const id = slideIdInput.value;
        const method = id ? 'PUT' : 'POST';
        const url = id ? `/api/admin/promo-slides/${id}` : '/api/admin/promo-slides';

        saveSlideBtn.disabled = true;
        try {
            const response = await fetch(url, {
                method: method,
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                },
                body: formData
            });

            const data = await response.json();
            if (response.ok) {
                window.showToast(data.message, 'success');
                promoSlideModal.hide();
                fetchSlides(); // Refresh the list
            } else {
                window.showToast(data.message, 'danger');
            }
        } catch (error) {
            console.error('Error saving slide:', error);
            window.showToast('An error occurred while saving the slide.', 'danger');
        } finally {
            saveSlideBtn.disabled = false;
        }
    });

    // Delete a slide
    const deleteSlide = async (id) => {
        try {
            const response = await fetch(`/api/admin/promo-slides/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('token')}`
                }
            });
            const data = await response.json();
            if (response.ok) {
                window.showToast(data.message, 'success');
                fetchSlides(); // Refresh the list
            } else {
                window.showToast(data.message, 'danger');
            }
        } catch (error) {
            console.error('Error deleting slide:', error);
            window.showToast('An error occurred while deleting the slide.', 'danger');
        }
    };

    // Reset form on modal hide
    document.getElementById('promoSlideModal').addEventListener('hidden.bs.modal', () => {
        promoSlideForm.reset();
        slideIdInput.value = '';
        currentSlideId = null;
        document.getElementById('promoSlideModalLabel').textContent = 'Add New Promo Slide';

        imagePreview.src = '#';
        imagePreview.style.display = 'none';
        imagePlaceholder.style.display = 'block';

        imagePreviewAr.src = '#';
        imagePreviewAr.style.display = 'none';
        imagePlaceholderAr.style.display = 'block';
    });
    
    // Initial fetch
    fetchSlides();

    // Image preview logic
    promoSlideImageInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                imagePreview.src = e.target.result;
                imagePreview.style.display = 'block';
                imagePlaceholder.style.display = 'none';
            };
            reader.readAsDataURL(file);
        } else {
            imagePreview.src = '#';
            imagePreview.style.display = 'none';
            imagePlaceholder.style.display = 'block';
        }
    });

    promoSlideImageArInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                imagePreviewAr.src = e.target.result;
                imagePreviewAr.style.display = 'block';
                imagePlaceholderAr.style.display = 'none';
            };
            reader.readAsDataURL(file);
        } else {
            imagePreviewAr.src = '#';
            imagePreviewAr.style.display = 'none';
            imagePlaceholderAr.style.display = 'block';
        }
    });
});
