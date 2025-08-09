/* Define global functions first (if they are used across multiple files or need to be globally accessible) */

/**
 * Helper function to generate loading spinner HTML.
 * @param {string} message - The text message to display alongside the spinner.
 * @returns {string} HTML string for a spinner.
 * NOTE: This function is now primarily for dynamic loading states *after* initial page load,
 * or for sections that don't have a static initial spinner.
 */
function createLoadingSpinnerHtml(message = 'Loading...') {
    const iconPath = '/loading.png'; 
    
    return `
        <div class="col-span-full flex flex-col justify-center items-center py-8">
            <img src="${iconPath}" alt="Loading Icon" class="loading-custom-icon mb-4">
            <p class="text-gray-500 text-lg">${message}</p>
        </div>
    `;
}

/**
 * Updates the cart item count displayed in the navbar and refreshes the mini-cart.
 * This function handles both logged-in users (fetching from API) and guests (loading from local storage).
 */
window.updateCartCount = async () => {
    const cartItemCountSpan = document.getElementById('cart-item-count');
    if (!cartItemCountSpan) return;

    const isArabic = window.location.pathname.startsWith('/ar/');
    
    if (typeof window.getCartItemCount === 'function') {
        if (window.isLoggedIn()) {
            try {
                // Fetch cart from backend for logged-in users
                const response = await fetch('http://localhost:3000/api/cart', {
                    headers: window.getAuthHeaders()
                });
                const data = await response.json();
                if (response.ok) {
                    window.cartItems = data.items; // Update global cart items
                    const totalItems = data.items.reduce((sum, item) => sum + item.quantity, 0);
                    cartItemCountSpan.textContent = totalItems;
                    window.updateMiniCart(data, isArabic);
                } else {
                    console.error('Failed to fetch cart for count:', data.message);
                    cartItemCountSpan.textContent = '0';
                    window.updateMiniCart(null); // Clear mini-cart on failure
                }
            } catch (error) {
                console.error('Error fetching cart count:', error);
                cartItemCountSpan.textContent = '0';
                window.updateMiniCart(null); // Clear mini-cart on error
            }
        } else {
            // For guest users, load cart from local storage
            if (typeof window.loadCart === 'function') {
                await window.loadCart(); // Load cart data into window.cartItems
            }
            cartItemCountSpan.textContent = window.getCartItemCount();
            if (typeof window.getCartItems === 'function' && typeof window.updateMiniCart === 'function') {
                window.updateMiniCart({ items: window.getCartItems() }, isArabic);
            } else {
                window.updateMiniCart(null);
            }
        }
    } else {
        console.warn('window.getCartItemCount is not defined. Cart count might not update.');
    }
};

/**
 * Updates the visibility of navigation links (login, register, profile, admin, etc.)
 * based on the user's authentication and admin status.
 */
window.updateNavbar = async () => {
    // Desktop elements
    const desktopUserIcons = document.getElementById('desktop-user-icons');
    const desktopAuthIcons = document.getElementById('desktop-auth-icons');
    const navProfileIcon = document.getElementById('nav-profile-icon');
    const navWishlistIcon = document.getElementById('nav-wishlist-icon');
    const navMyOrdersIcon = document.getElementById('nav-myorders-icon');
    const navNotificationsIcon = document.getElementById('nav-notifications-icon');
    const adminDashboardIcon = document.getElementById('admin-dashboard-icon');
    const logoutIconButton = document.getElementById('logout-icon-button');
    const navLoginIcon = document.getElementById('nav-login-icon');
    const navRegisterIcon = document.getElementById('nav-register-icon');

    // Mobile menu elements
    const mobileMenuButton = document.getElementById('mobile-menu-button');
    const closeMobileMenuButton = document.getElementById('close-mobile-menu');
    const mobileMenu = document.getElementById('mobile-menu');
    const mobileMenuOverlay = document.getElementById('mobile-menu-overlay');

    if (mobileMenuButton && closeMobileMenuButton && mobileMenu && mobileMenuOverlay) {
        mobileMenuButton.addEventListener('click', () => {
            mobileMenu.classList.remove('translate-x-full');
            mobileMenu.classList.add('translate-x-0');
            mobileMenuOverlay.classList.remove('hidden');
        });

        closeMobileMenuButton.addEventListener('click', () => {
            mobileMenu.classList.remove('translate-x-0');
            mobileMenu.classList.add('translate-x-full');
            mobileMenuOverlay.classList.add('hidden');
        });

        mobileMenuOverlay.addEventListener('click', () => {
            mobileMenu.classList.remove('translate-x-0');
            mobileMenu.classList.add('translate-x-full');
            mobileMenuOverlay.classList.add('hidden');
        });
    }

    const mobileNavProfileLink = document.getElementById('mobile-nav-profile-link');
    const mobileNavWishlistLink = document.getElementById('mobile-nav-wishlist-link');
    const mobileNavMyOrdersLink = document.getElementById('mobile-nav-myorders-link');
    const mobileNavNotificationsLink = document.getElementById('mobile-nav-notifications-link');
    const mobileAdminDashboardLink = document.getElementById('mobile-admin-dashboard-link');
    const mobileNavLoginLink = document.getElementById('mobile-nav-login-link');
    const mobileNavRegisterLink = document.getElementById('mobile-nav-register-link');
    const mobileNavLogoutLink = document.getElementById('mobile-nav-logout-link');


    if (window.isLoggedIn()) {
        try {
            let userFetched = null;
            // Fetch user profile to get the most up-to-date isAdmin status and shippingAddress
            const response = await fetch('http://localhost:3000/api/users/profile', {
                headers: window.getAuthHeaders()
            });

            if (response.ok) {
                userFetched = await response.json();
                // Ensure user data in localStorage is always up-to-date with fetched profile
                localStorage.setItem('user', JSON.stringify(userFetched)); 
            } else {
                console.error('Failed to fetch current user data from profile API. Logging out.', await response.json());
                window.logoutUser(); // Log out if user data cannot be fetched
                return;
            }

            // Desktop Icons: Show user-specific icons, hide auth icons
            if (desktopUserIcons) desktopUserIcons.classList.remove('hidden');
            if (desktopAuthIcons) desktopAuthIcons.classList.add('hidden');

            if (navProfileIcon) navProfileIcon.classList.remove('hidden');
            if (navWishlistIcon) navWishlistIcon.classList.remove('hidden');
            if (navNotificationsIcon) navNotificationsIcon.classList.remove('hidden');
            if (navMyOrdersIcon) navMyOrdersIcon.classList.remove('hidden');
            if (logoutIconButton) logoutIconButton.classList.remove('hidden');


            // Mobile menu links: Show user-specific links, hide auth links
            if (mobileNavLoginLink) mobileNavLoginLink.classList.add('hidden');
            if (mobileNavRegisterLink) mobileNavRegisterLink.classList.add('hidden');
            if (mobileNavProfileLink) mobileNavProfileLink.classList.remove('hidden');
            if (mobileNavWishlistLink) mobileNavWishlistLink.classList.remove('hidden');
            if (mobileNavMyOrdersLink) mobileNavMyOrdersLink.classList.remove('hidden');
            if (mobileNavNotificationsLink) mobileNavNotificationsLink.classList.remove('hidden');
            if (mobileNavLogoutLink) mobileNavLogoutLink.classList.remove('hidden');


            // Show admin dashboard link/icon only for admins
            if (adminDashboardIcon) {
                if (userFetched && userFetched.isAdmin) {
                    adminDashboardIcon.classList.remove('hidden');
                } else {
                    adminDashboardIcon.classList.add('hidden');
                }
            }
            if (mobileAdminDashboardLink) {
                if (userFetched && userFetched.isAdmin) {
                    mobileAdminDashboardLink.classList.remove('hidden');
                } else {
                    mobileAdminDashboardLink.classList.add('hidden');
                }
            }

            // Update cart and notification counts
            window.updateCartCount();
            window.updateNotificationCount();

        }catch (error) {
            console.error('Error fetching current user for navbar update. Logging out.', error);
            window.logoutUser(); // Log out if user data cannot be fetched
        }
    } else {
        // User is not logged in, show login/register icons/links and hide user-specific ones
        if (desktopUserIcons) desktopUserIcons.classList.add('hidden');
        if (desktopAuthIcons) desktopAuthIcons.classList.remove('hidden');

        if (navLoginIcon) navLoginIcon.classList.remove('hidden');
        if (navRegisterIcon) navRegisterIcon.classList.remove('hidden');

        // Hide all user-specific icons
        if (navProfileIcon) navProfileIcon.classList.add('hidden');
        if (navWishlistIcon) navWishlistIcon.classList.add('hidden');
        if (navNotificationsIcon) navNotificationsIcon.classList.add('hidden');
        if (adminDashboardIcon) adminDashboardIcon.classList.add('hidden');
        if (logoutIconButton) logoutIconButton.classList.add('hidden');
        if (navMyOrdersIcon) navMyOrdersIcon.classList.add('hidden');


        // Mobile menu links
        if (mobileNavLoginLink) mobileNavLoginLink.classList.remove('hidden');
        if (mobileNavRegisterLink) mobileNavRegisterLink.classList.remove('hidden');
        if (mobileNavProfileLink) mobileNavProfileLink.classList.add('hidden');
        if (mobileNavWishlistLink) mobileNavWishlistLink.classList.add('hidden');
        if (mobileNavMyOrdersLink) mobileNavMyOrdersLink.classList.add('hidden');
        if (mobileNavNotificationsLink) mobileNavNotificationsLink.classList.add('hidden');
        if (mobileAdminDashboardLink) mobileAdminDashboardLink.classList.add('hidden');
        if (mobileNavLogoutLink) mobileNavLogoutLink.classList.add('hidden');

        // Reset cart and notification counts
        if (document.getElementById('cart-item-count')) document.getElementById('cart-item-count').textContent = '0';
        if (window.updateMiniCart) window.updateMiniCart(null);
        if (document.getElementById('notification-count')) document.getElementById('notification-count').textContent = '0';
        if (document.getElementById('notification-count')) document.getElementById('notification-count').style.display = 'none';
        if (document.getElementById('mobile-notification-count')) document.getElementById('mobile-notification-count').textContent = '0';
    }

    // Attach logout event listener to the desktop logout button
    const logoutButtonFromNav = document.getElementById('logout-icon-button');
    if (logoutButtonFromNav) {
        logoutButtonFromNav.removeEventListener('click', window.logoutUser); // Remove existing to prevent duplicates
        logoutButtonFromNav.addEventListener('click', window.logoutUser);
    }
    // Attach logout event listener to the mobile logout button
    const mobileLogoutButton = document.getElementById('mobile-logout-button');
    if (mobileLogoutButton) {
        mobileLogoutButton.removeEventListener('click', window.logoutUser); // Remove existing to prevent duplicates
        mobileLogoutButton.addEventListener('click', window.logoutUser);
    }

    // Populate categories dropdown in desktop nav (and potentially filter on products page)
    if (typeof window.populateCategoriesDropdown === 'function') {
        window.populateCategoriesDropdown();
    } else {
        console.warn('window.populateCategoriesDropdown is not defined. Categories dropdown might not populate.');
    }
};

/**
 * Fetches products based on filters and displays them.
 * @param {Object} filters - An object containing search, category, price range, sort, and page filters.
 * @param {string} containerId - The ID of the HTML element where products should be displayed.
 */
window.fetchProducts = async (filters = {}, containerId = 'products-container') => {
    const currentProductsContainer = document.getElementById(containerId);
    const initialLoadingSpinner = document.getElementById('initial-loading-spinner-container');
    const isArabic = window.location.pathname.startsWith('/ar/');
    const localizedMessage = isArabic ? 'تحميل المنتجات...' : 'Loading products...';

    if (!currentProductsContainer) {
        console.log(`Product container element #${containerId} not found. Skipping product fetch.`);
        return;
    }

    currentProductsContainer.style.display = 'none';
    if (initialLoadingSpinner) {
        initialLoadingSpinner.innerHTML = createLoadingSpinnerHtml(localizedMessage);
        initialLoadingSpinner.style.display = 'flex';
    } else {
        currentProductsContainer.innerHTML = createLoadingSpinnerHtml(localizedMessage);
    }

    try {
        let url = new URL('http://localhost:3000/api/products');

        const urlParams = new URLSearchParams(window.location.search);
        const imageSearchIds = urlParams.get('imageSearchIds');
        if (imageSearchIds) {
            window.displayImageSearchResults(imageSearchIds);
            if (initialLoadingSpinner) initialLoadingSpinner.style.display = 'none';
            return;
        }

        const currentUrl = new URL(window.location.href);
        for (const key in filters) {
            if (key === 'targetContainerId') continue;

            if (filters[key] !== '' && filters[key] !== 'All' && filters[key] !== undefined && filters[key] !== null) {
                if (key === 'variants' && Array.isArray(filters[key])) {
                    url.searchParams.set(key, JSON.stringify(filters[key]));
                    currentUrl.searchParams.set(key, JSON.stringify(filters[key]));
                } else {
                    url.searchParams.set(key, filters[key]);
                    currentUrl.searchParams.set(key, filters[key]);
                }
            } else {
                url.searchParams.delete(key);
                currentUrl.searchParams.delete(key);
            }
        }
        url.searchParams.set('lang', isArabic ? 'ar' : 'en');
        
        if (window.location.pathname.includes('products.html') || (window.location.pathname === '/' && containerId === 'products-container')) {
            window.history.replaceState({}, '', currentUrl.toString());
        }

        const response = await fetch(url.toString(), {
            headers: window.getAuthHeaders()
        });
        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.message || `HTTP error! status: ${response.status}`);
        }
        const products = data.products;
        const totalPages = data.totalPages;
        const currentPage = data.currentPage;

        window.displayProducts(products, containerId, isArabic);
        window.populateVariantFilters(products);

        const productsPagination = document.getElementById('products-pagination');
        if (productsPagination) {
            if (typeof window.renderPagination === 'function') {
                window.renderPagination(data.totalPages, data.currentPage);
            } else {
                console.warn('window.renderPagination is not defined. Pagination will not be rendered.');
            }
        }

    }catch (error) {
        console.error('Error fetching products for frontend:', error);
        currentProductsContainer.innerHTML = `<div class="col-12 text-center"><p class="text-danger">${isArabic ? 'فشل تحميل المنتجات: ' : 'Failed to load products: '}${error.message}</p></div>`;
        window.showToast(`${isArabic ? 'فشل تحميل المنتجات: ' : 'Failed to load products: '}${error.message}`, 'danger');
    } finally {
        if (initialLoadingSpinner) initialLoadingSpinner.style.display = 'none';
        currentProductsContainer.style.display = 'grid';
    }
};

/**
 * Renders pagination controls for products.
 * @param {number} totalPages - Total number of pages.
 * @param {number} currentPage - Current active page.
*/
function renderPagination(totalPages, currentPage) {
    const productsPagination = document.getElementById('products-pagination');
    if (!productsPagination) return;
    productsPagination.innerHTML = '';

    if (totalPages <= 1) return;

    const isArabic = window.location.pathname.startsWith('/ar/');
    const prevText = isArabic ? 'السابق' : 'Previous';
    const nextText = isArabic ? 'التالي' : 'Next';

    const createPaginationItem = (pageNumber, text, isActive = false, isDisabled = false) => {
        const li = document.createElement('li');
        li.className = `page-item ${isActive ? 'active' : ''} ${isDisabled ? 'disabled' : ''}`;
        const a = document.createElement('a');
        a.className = 'page-link';
        a.href = '#';
        a.textContent = text;
        a.addEventListener('click', (e) => {
            e.preventDefault();
            if (!isDisabled && !isActive) {
                window.applyProductFilters(pageNumber);
            }
        });
        li.appendChild(a);
        return li;
    };

    productsPagination.appendChild(createPaginationItem(currentPage - 1, prevText, false, currentPage === 1));

    let startPage = Math.max(1, currentPage - 2);
    let endPage = Math.min(totalPages, currentPage + 2);

    if (endPage - startPage < 4) {
        if (startPage === 1) endPage = Math.min(totalPages, 5);
        else if (endPage === totalPages) startPage = Math.max(1, totalPages - 4);
    }

    for (let i = startPage; i <= endPage; i++) {
        productsPagination.appendChild(createPaginationItem(i, i.toString(), i === currentPage));
    }

    if (endPage < totalPages) {
        if (endPage < totalPages - 1) {
            productsPagination.appendChild(createPaginationItem(null, '...', false, true));
        }
        productsPagination.appendChild(createPaginationItem(totalPages, totalPages.toString()));
    }

    productsPagination.appendChild(createPaginationItem(currentPage + 1, nextText, false, currentPage === totalPages));
}

/**
 * Populates category dropdowns (navbar and filter).
 * @param {HTMLElement} targetDropdown - Optional: The specific dropdown element to populate (e.g., categoryFilter on products.html).
 */
window.populateCategoriesDropdown = async (targetDropdown = null) => {
    const categoriesDropdownNavbar = document.getElementById('categories-dropdown');
    const isArabic = window.location.pathname.startsWith('/ar/');

    if (!categoriesDropdownNavbar && !targetDropdown) {
        console.log("No category dropdown elements found. Skipping population.");
        return;
    }

    let categories = [];
    const cachedCategories = localStorage.getItem('categories_cache');
    if (cachedCategories) {
        const { data, timestamp } = JSON.parse(cachedCategories);
        const cacheDuration = 1000 * 60 * 60; // 1 hour in milliseconds
        if (Date.now() - timestamp < cacheDuration) {
            categories = data;
            console.log('Categories loaded from cache.');
        } else {
            console.log('Categories cache expired.');
        }
    }

    if (categories.length === 0) {
        try {
            const response = await fetch(`http://localhost:3000/api/categories?lang=${isArabic ? 'ar' : 'en'}`, {
                 headers: window.getAuthHeaders()
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            // ✅ FIX: Handle both cases where the API returns an array directly or an object with a 'categories' key.
            categories = data.categories || data;
            localStorage.setItem('categories_cache', JSON.stringify({ data: categories, timestamp: Date.now() }));
            console.log('Categories fetched from API and cached.');

        }catch (error) {
            console.error('Error fetching categories for dropdown:', error);
            const errorMessage = isArabic ? 'خطأ في تحميل الفئات' : 'Error loading categories';
            if (categoriesDropdownNavbar) {
                const listItem = document.createElement('li');
                listItem.innerHTML = `<a class="block px-4 py-2 text-gray-800 hover:bg-gray-100" href="#">${errorMessage}</a>`;
                categoriesDropdownNavbar.innerHTML = '';
                categoriesDropdownNavbar.appendChild(listItem);
            }
            if (targetDropdown) {
                targetDropdown.innerHTML = `<option value="All">${errorMessage}</option>`;
                targetDropdown.disabled = true;
            }
            window.showToast(`${isArabic ? 'فشل تحميل الفئات: ' : 'Failed to load categories: '}${error.message}`, 'danger');
            return;
        }
    }

    // Populate navbar dropdown
    if (categoriesDropdownNavbar) {
        categoriesDropdownNavbar.innerHTML = ''; // Clear existing items
        if (!categories || categories.length === 0) {
            const noCategoriesText = isArabic ? 'لا توجد فئات' : 'No Categories';
            const listItem = document.createElement('li');
            listItem.innerHTML = `<a class="block px-4 py-2 text-gray-800 hover:bg-gray-100" href="#">${noCategoriesText}</a>`;
            categoriesDropdownNavbar.appendChild(listItem);
        } else {
            categories.forEach(category => {
                const categoryName = isArabic && category.name_ar ? category.name_ar : category.name;
                const listItem = document.createElement('li');
                listItem.innerHTML = `<a class="block px-4 py-2 text-gray-800 hover:bg-gray-100" href="${isArabic ? '/ar' : ''}/products.html?category=${encodeURIComponent(category._id)}">${categoryName}</a>`;
                categoriesDropdownNavbar.appendChild(listItem);
            });
        }
        console.log(`Successfully populated categories navbar dropdown with ${categories.length} items.`);
    }

    // Populate filter dropdown (e.g., on products.html)
    if (targetDropdown) {
        const allCategoriesText = isArabic ? 'جميع الفئات' : 'All Categories';
        targetDropdown.innerHTML = `<option value="All">${allCategoriesText}</option>`;
        if (categories && categories.length > 0) {
             categories.forEach(category => {
                const categoryName = isArabic && category.name_ar ? category.name_ar : category.name;
                const option = document.createElement('option');
                option.value = category._id; // Use category ID for value
                option.textContent = categoryName;
                targetDropdown.appendChild(option);
            });
        }
        const urlParams = new URLSearchParams(window.location.search);
        const categoryFromUrl = urlParams.get('category');
        if (categoryFromUrl) {
            targetDropdown.value = categoryFromUrl;
        }
    }
};

/**
 * Helper function to display categories in the circular format (for homepage).
 * @param {Array} categories - Array of category objects.
 * @param {HTMLElement} container - The HTML element to append category cards to.
 */
window.displayFeaturedCategories = (categories, container) => {
    if (!container) return;
    container.innerHTML = ''; // Clear loading message
    const isArabic = window.location.pathname.startsWith('/ar/');

    if (!Array.isArray(categories) || categories.length === 0) {
        container.innerHTML = `<div class="col-span-full text-center"><p class="text-muted">${isArabic ? 'لا توجد فئات مميزة متاحة.' : 'No featured categories available.'}</p></div>`;
        return;
    }

    categories.forEach(category => {
        const categoryName = isArabic && category.name_ar ? category.name_ar : category.name;
        // Use the correct image URL based on language
        const imageUrl = isArabic && category.imageUrl_ar ? category.imageUrl_ar : category.imageUrl;
        const finalImageUrl = imageUrl || `https://placehold.co/120x120/e0f2f2/004d4d?text=${encodeURIComponent(categoryName)}`;

        const categoryCardHtml = `
            <a href="${isArabic ? '/ar' : ''}/products.html?category=${encodeURIComponent(category._id)}" class="block text-center group">
                <div class="w-32 h-32 md:w-40 md:h-40 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 overflow-hidden shadow-md group-hover:shadow-lg transition-all duration-300 transform group-hover:scale-105">
                    <img src="${finalImageUrl}" alt="${categoryName}" class="w-full h-full object-cover">
                </div>
                <h3 class="text-lg md:text-xl font-semibold text-gray-800 group-hover:text-[#008080] transition-colors duration-300">${categoryName}</h3>
            </a>
        `;
        const tempDiv = document.createElement('div');
        tempDiv.classList.add('p-2'); // Add padding for grid gap visuals
        tempDiv.innerHTML = categoryCardHtml;
        container.appendChild(tempDiv.firstElementChild);
    });
};

/**
 * Helper function to display categories as product-like cards (for all categories page).
 * @param {Array} categories - Array of category objects.
 * @param {HTMLElement} container - The HTML element to append category cards to.
 */
window.displayCategoriesAsDetailCards = (categories, container) => {
    if (!container) return;
    container.innerHTML = ''; // Clear loading message
    const isArabic = window.location.pathname.startsWith('/ar/');
    const viewCategoryText = isArabic ? 'عرض الفئة' : 'View Category';
    
    if (!Array.isArray(categories) || categories.length === 0) {
        container.innerHTML = `<div class="col-span-full text-center"><p class="text-muted">${isArabic ? 'لا توجد فئات متاحة.' : 'No categories available.'}</p></div>`;
        return;
    }

    categories.forEach(category => {
        const categoryName = isArabic && category.name_ar ? category.name_ar : category.name;
        const categoryDescription = isArabic && category.description_ar ? category.description_ar : category.description;
        // Use the correct image URL based on language
        const categoryImageUrl = isArabic && category.imageUrl_ar ? category.imageUrl_ar : category.imageUrl;
        const finalImageUrl = categoryImageUrl || 'https://placehold.co/400x300/008080/ffffff?text=Category+Image';
        const fallbackImageUrl = 'https://placehold.co/400x300/cbd5e0/4a5568?text=Image+Unavailable';

        const categoryCardHtml = `
            <a href="${isArabic ? '/ar' : ''}/products.html?category=${encodeURIComponent(category._id)}" class="block bg-white rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition duration-300 ease-in-out overflow-hidden group product-card">
                <div class="relative h-48 w-full overflow-hidden">
                    <img src="${finalImageUrl || fallbackImageUrl}" alt="${categoryName}" class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110" onerror="this.onerror=null;this.src='https://placehold.co/400x300/cbd5e0/4a5568?text=Image+Unavailable';">
                    <div class="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <span class="text-white text-xl font-bold">${viewCategoryText}</span>
                    </div>
                </div>
                <div class="p-4 flex flex-col items-center text-center">
                    <h3 class="text-xl font-semibold text-gray-800 mb-1">${categoryName}</h3>
                    <p class="text-gray-600 text-sm mb-2 line-clamp-3">${categoryDescription || (isArabic ? 'لا يوجد وصف متاح لهذه الفئة.' : 'No description available for this category.')}</p>
                    <button class="cta-button text-sm mt-4 py-2 px-4">${viewCategoryText}</button>
                </div>
            </a>
        `;
        const tempDiv = document.createElement('div');
        tempDiv.classList.add('p-2'); // Add padding for grid gap visuals
        tempDiv.innerHTML = categoryCardHtml;
        container.appendChild(tempDiv.firstElementChild);
    });
};

/**
 * Fetches and displays categories in a specified container.
 * @param {number|null} limit - Optional limit for the number of categories to display.
 * @param {string} targetContainerId - The ID of the HTML element where categories should be displayed.
 * @param {boolean} featuredOnly - If true, fetches only featured categories.
 */
window.fetchAndDisplayCategories = async (limit = null, targetContainerId = 'featured-categories-container', featuredOnly = false) => {
    const containerToUse = document.getElementById(targetContainerId);
    const initialLoadingSpinner = document.getElementById('initial-loading-spinner-container');
    const isArabic = window.location.pathname.startsWith('/ar/');

    if (!containerToUse) {
        console.log(`Categories container element #${targetContainerId} not found. Skipping category display.`);
        return;
    }

    // Hide the categories container initially
    containerToUse.style.display = 'none';
    // If it's the main categories container, use the initial spinner
    if (initialLoadingSpinner) {
        const message = isArabic ? `تحميل ${limit ? 'الفئات المميزة' : 'جميع الفئات'}...` : `Loading ${limit ? 'featured ' : 'all '}categories...`;
        initialLoadingSpinner.innerHTML = createLoadingSpinnerHtml(message);
        initialLoadingSpinner.style.display = 'flex';
    } else {
        const message = isArabic ? `تحميل ${limit ? 'الفئات المميزة' : 'جميع الفئات'}...` : `Loading ${limit ? 'featured ' : 'all '}categories...`;
        containerToUse.innerHTML = createLoadingSpinnerHtml(message);
    }

    let categories = [];
    const cachedCategories = localStorage.getItem('categories_cache');

    if (cachedCategories && !featuredOnly) {
        const { data, timestamp } = JSON.parse(cachedCategories);
        const cacheDuration = 1000 * 60 * 60; // 1 hour in milliseconds
        if (Date.now() - timestamp < cacheDuration) {
            categories = data;
            console.log('Categories loaded from cache.');
        } else {
            console.log('Categories cache expired.');
        }
    }

    // If not in cache or cache expired, fetch from API
    if (categories.length === 0 || featuredOnly) { // Re-fetch if featuredOnly is true (to ensure up-to-date status)
        try {
            let url = new URL('http://localhost:3000/api/categories');
            if (featuredOnly) {
                url.searchParams.set('isFeatured', 'true');
            }
            // Add language parameter to the API call
            url.searchParams.set('lang', isArabic ? 'ar' : 'en');
            const response = await fetch(url.toString(), {
                headers: window.getAuthHeaders()
            });
            const data = await response.json();
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
            }
            // ✅ FIX: Handle both cases where the API returns an array directly or an object with a 'categories' key.
            categories = data.categories || data;
            if (!featuredOnly) {
                localStorage.setItem('categories_cache', JSON.stringify({ data: categories, timestamp: Date.now() }));
            }
        }catch (error) {
            console.error('Error fetching categories:', error);
            containerToUse.innerHTML = `<div class="col-span-full text-center"><p class="text-danger">${isArabic ? 'فشل تحميل الفئات: ' : 'Failed to load categories: '}${error.message}</p></div>`;
            window.showToast(`${isArabic ? 'فشل تحميل الفئات: ' : 'Failed to load categories: '}${error.message}`, 'danger');
            return;
        } finally {
            if (initialLoadingSpinner) {
                initialLoadingSpinner.style.display = 'none';
            }
            containerToUse.style.display = 'grid';
        }
    }

    if (limit && !featuredOnly) {
        categories = categories.slice(0, limit);
    }

    if (targetContainerId === 'featured-categories-container') {
        window.displayFeaturedCategories(categories, containerToUse);
    } else if (targetContainerId === 'all-categories-container') {
        window.displayCategoriesAsDetailCards(categories, containerToUse);
    } else {
        console.warn(`Unknown targetContainerId: ${targetContainerId}. Defaulting to featured display.`);
        window.displayFeaturedCategories(categories, containerToUse);
    }

    if (initialLoadingSpinner) {
        initialLoadingSpinner.style.display = 'none';
    }
    containerToUse.style.display = 'grid';
};

/**
 * Displays products in a specified container.
 * @param {Array} products - Array of product objects.
 * @param {string} containerId - The ID of the HTML element where products should be displayed.
 * @param {boolean} isArabic - True if the page is in Arabic.
 */
window.displayProducts = (products, containerId = 'products-container', isArabic = false) => {
    const productsContainer = document.getElementById(containerId);
    if (!productsContainer) return;

    productsContainer.innerHTML = '';
    
    if (!Array.isArray(products) || products.length === 0) {
        productsContainer.innerHTML = `<div class="col-12 text-center"><p class="text-muted">${isArabic ? 'لا توجد منتجات متاحة تتوافق مع معاييرك.' : 'No products available matching your criteria.'}</p></div>`;
        return;
    }

    products.forEach(product => {
        const productCard = document.createElement('div');
        productCard.classList.add('p-2');
        productCard.innerHTML = window.createProductCardHtml(product, isArabic);
        productsContainer.appendChild(productCard);
    });

    productsContainer.querySelectorAll('.add-to-cart-btn').forEach(button => {
        button.addEventListener('click', async (event) => {
            event.preventDefault();
            event.stopPropagation();
            const productId = event.target.dataset.productId;
            const hasVariants = event.target.dataset.productHasVariants === 'true';
            
            console.log('Add to Cart button clicked for product ID:', productId, 'Has Variants:', hasVariants);

            if (hasVariants) {
                window.openProductVariantModal(productId, isArabic);
            } else {
                if (typeof window.addToCart === 'function') {
                    await window.addToCart(productId, 1, [], isArabic);
                } else {
                    console.error('window.addToCart is not defined. Cannot add to cart.');
                    window.showToast(isArabic ? 'خطأ: وظائف السلة غير متاحة. يرجى تحديث الصفحة.' : 'Error: Cart functions not available. Please refresh the page.', 'danger');
                }
            }
        });
    });
};


/**
 * Helper function to create product card HTML.
 * @param {Object} product - Product object.
 * @param {boolean} isArabic - True if the page is in Arabic.
 * @returns {string} HTML string for a product card.
 */
window.createProductCardHtml = (product, isArabic = false) => {
    let variantDisplayHtml = '';
    const hasVariants = product.variants && product.variants.length > 0;

    if (hasVariants) {
        const localizedVariantGroups = product.variants.map(group => {
            return isArabic && group.name_ar ? group.name_ar : group.name;
        });

        if (localizedVariantGroups.length > 0) {
            const localizedGroupNames = localizedVariantGroups.join(', ');
            variantDisplayHtml = `<p class="text-gray-600 text-sm mb-0"><small>${isArabic ? 'متوفر بـ: ' : 'Available in: '}${localizedGroupNames}</small></p>`;
        } else {
            variantDisplayHtml = `<p class="text-gray-600 text-sm mb-0"><small>${isArabic ? 'خيارات متعددة متاحة' : 'Multiple Options Available'}</small></p>`;
        }
    }

    const productName = isArabic && product.name_ar ? product.name_ar : product.name;
    const productDescription = isArabic && product.shortDescription_ar ? (product.shortDescription_ar ? product.shortDescription_ar : product.shortDescription) : (product.shortDescription ? product.shortDescription : product.description); // Use shortDescription with fallback
    const price = product.price ? product.price.toFixed(2) : '0.00';
    const originalPrice = product.originalPrice ? product.originalPrice.toFixed(2) : null;
    const imageUrl = product.imageUrl || 'https://placehold.co/400x300/cbd5e0/4a5568?text=Image+Unavailable';

    let bottomPriceDisplayHtml = '';
    if (originalPrice && originalPrice > price) {
        bottomPriceDisplayHtml = `
            <div class="flex flex-col items-end">
                <span class="text-xl font-bold text-red-600">EGP${price}</span>
                <span class="text-sm text-gray-500 line-through">EGP${originalPrice}</span>
            </div>
        `;
    } else {
        bottomPriceDisplayHtml = `
            <span class="text-xl font-bold text-gray-900">EGP${price}</span>
        `;
    }

    const addToCartButtonText = isArabic ? 'أضف إلى السلة' : 'Add to Cart';
    const addToCartButtonAttrs = hasVariants
        ? `data-bs-toggle="modal" data-bs-target="#productVariantModal" data-product-has-variants="true" data-product-id="${product._id}"`
        : `data-product-has-variants="false" data-product-id="${product._id}"`;

    const productDetailUrl = isArabic ? `product-detail.html?id=${product._id}` : `product-detail.html?id=${product._id}`;
    const productCardHtml = `
        <a href="${productDetailUrl}" class="product-card-link block">
            <div class="product-card shadow-md">
                <div class="relative product-card-image-section-v2"> <img class="w-full h-full object-cover" src="${imageUrl}" alt="${productName}" onerror="this.onerror=null;this.src='https://placehold.co/400x300/cbd5e0/4a5568?text=Image+Unavailable';">
                    <div class="absolute inset-0 flex items-end p-4 bg-gradient-to-t from-black/70 to-transparent product-actions">
                        <div class="flex justify-between items-center w-full">
                            <span class="text-2xl font-bold text-white">EGP${price}</span>
                            <button class="bg-[#008080] text-white py-2 px-4 rounded-full hover:bg-[#006666] transition duration-300 text-sm add-to-cart-btn" ${addToCartButtonAttrs}>
                                ${addToCartButtonText}
                            </button>
                        </div>
                    </div>
                </div>
                <div class="p-5 product-card-content-section-v2"> <div> <h3 class="text-xl font-semibold text-gray-800 mb-2">${productName}</h3>
                        <p class="text-gray-600 text-sm mb-3">${productDescription}</p>
                    </div>
                    <div class="product-variants-price-row-v2"> <div class="variant-display-container">
                            ${variantDisplayHtml}
                        </div>
                        <div class="product-price-display-v2">
                            ${bottomPriceDisplayHtml}
                        </div>
                    </div>
                </div>
            </div>
        </a>
    `;
    return productCardHtml;
};

/**
 * Handles login form submission.
 * @param {Event} event - The form submission event.
 */
window.handleLoginFormSubmit = async (event) => {
    event.preventDefault();

    const isArabic = window.location.pathname.startsWith('/ar/');

    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');

    const email = emailInput.value;
    const password = passwordInput.value;

    try {
        const response = await fetch('http://localhost:3000/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (response.ok) {
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            window.showToast(data.message, 'success');
            window.updateNavbar(); // Call updateNavbar from this file

            setTimeout(() => {
                window.location.href = isArabic ? 'index.html' : 'index.html';
            }, 1000);
        } else {
            window.showToast(data.message || (isArabic ? 'فشل تسجيل الدخول. يرجى التحقق من بيانات الاعتماد الخاصة بك.' : 'Login failed. Please check your credentials.'), 'danger');
        }
    }catch (error) {
        console.error('Login error:', error);
        window.showToast(isArabic ? 'حدث خطأ أثناء تسجيل الدخول. يرجى المحاولة مرة أخرى.' : 'An error occurred during login. Please try again.', 'danger');
    }
};

/**
 * Handles registration form submission.
 * @param {Event} event - The form submission event.
 */
window.handleRegisterFormSubmit = async (event) => {
    event.preventDefault();

    const isArabic = window.location.pathname.startsWith('/ar/');

    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');

    const name = nameInput.value;
    const email = emailInput.value;
    const password = passwordInput.value;

    try {
        const response = await fetch('http://localhost:3000/api/auth/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, email, password })
        });

        const data = await response.json();

        if (response.ok) {
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            window.showToast(data.message, 'success');
            window.updateNavbar(); // Call updateNavbar from this file

            setTimeout(() => {
                window.location.href = isArabic ? 'index.html' : 'index.html';
            }, 1000);
        } else {
            window.showToast(data.message || (isArabic ? 'فشل التسجيل. يرجى المحاولة مرة أخرى.' : 'Registration failed. Please try again.'), 'danger');
        }
    }catch (error) {
        console.error('Registration error:', error);
        window.showToast(isArabic ? 'حدث خطأ أثناء التسجيل. يرجى المحاولة مرة أخرى.' : 'An error occurred during registration. Please try again.', 'danger');
    }
};

/**
 * Populates variant filters based on available products.
 * @param {Array} products - Array of product objects.
 */
window.populateVariantFilters = (products) => {
    const variantFiltersContainer = document.getElementById('variantFiltersContainer');
    if (!variantFiltersContainer) return;

    const isArabic = window.location.pathname.startsWith('/ar/');
    variantFiltersContainer.innerHTML = '';
    const uniqueVariantGroups = new Map();
    if (Array.isArray(products)) {
        products.forEach(product => {
            if (product.variants && Array.isArray(product.variants)) {
                product.variants.forEach(group => {
                    const groupName = isArabic && group.name_ar ? group.name_ar : group.name;
                    if (!uniqueVariantGroups.has(groupName)) {
                        uniqueVariantGroups.set(groupName, new Map());
                    }
                    group.options.forEach(option => {
                        const optionValue = isArabic && option.value_ar ? option.value_ar : option.value;
                        uniqueVariantGroups.get(groupName).set(optionValue, true);
                    });
                });
            }
        });
    }

    uniqueVariantGroups.forEach((optionsMap, groupName) => {
        const variantGroupDiv = document.createElement('div');
        variantGroupDiv.classList.add('mb-3');
        let optionsHtml = '';

        optionsMap.forEach((value, optionValue) => {
            const checkboxId = `variant-${groupName}-${optionValue.replace(/\s/g, '-')}`;
            optionsHtml += `
                <div class="form-check">
                    <input class="form-check-input variant-checkbox" type="checkbox"
                           data-variant-name="${groupName}" value="${optionValue}" id="${checkboxId}">
                    <label class="form-check-label" for="${checkboxId}">${optionValue}</label>
                </div>
            `;
        });

        variantGroupDiv.innerHTML = `
            <label class="form-label fw-bold">${groupName}:</label>
            ${optionsHtml}
        `;
        variantFiltersContainer.appendChild(variantGroupDiv);
    });

    const urlParams = new URLSearchParams(window.location.search);
    const variantsParam = urlParams.get('variants');
    if (variantsParam) {
        try {
            const selectedVariantsFromUrl = JSON.parse(variantsParam);
            selectedVariantsFromUrl.forEach(selVar => {
                const checkboxId = `variant-${selVar.name}-${selVar.value.replace(/\s/g, '-')}`;
                const checkbox = document.getElementById(checkboxId);
                if (checkbox) {
                    checkbox.checked = true;
                }
            });
        } catch (e) {
            console.error("Error parsing variants from URL:", e);
        }
    }
};

/**
 * Displays image search results by fetching product details using provided IDs.
 * @param {string} productIds - Comma-separated string of product IDs.
 */
window.displayImageSearchResults = async (productIds) => {
    const productsContainer = document.getElementById('products-container');
    if (!productsContainer) return;

    const isArabic = window.location.pathname.startsWith('/ar/');
    const loadingMessage = isArabic ? 'جاري البحث بالصورة...' : 'Loading image search results...';
    productsContainer.innerHTML = createLoadingSpinnerHtml(loadingMessage);

    try {
        const response = await fetch(`http://localhost:3000/api/products/by-ids?ids=${encodeURIComponent(productIds)}`, {
            headers: window.getAuthHeaders()
        });
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || (isArabic ? 'فشل تحميل نتائج البحث بالصورة.' : 'Failed to fetch image search results.'));
        }

        window.displayProducts(data.products, 'products-container', isArabic);
        window.showToast(`${isArabic ? `تم العثور على ${data.products.length} منتج مطابق.` : `Found ${data.products.length} matching products.`}`, 'success');

    }catch (error) {
        console.error('Error fetching image search results:', error);
        productsContainer.innerHTML = `<div class="col-12 text-center"><p class="text-danger">${isArabic ? 'فشل تحميل نتائج البحث بالصورة: ' : 'Failed to load image search results: '}${error.message}</p></div>`;
        window.showToast(`${isArabic ? 'فشل تحميل نتائج البحث بالصورة: ' : 'Failed to load image search results: '}${error.message}`, 'danger');
    }
};

/**
 * Generic Carousel Functionality for both single and multi-item carousels.
 * @param {string} carouselId - The ID of the carousel container.
 * @param {number} interval - Auto-play interval in milliseconds (0 for no auto-play).
 * @param {Object} itemsPerView - Object defining items per view for different screen sizes (mobile, sm, md, lg).
 * @param {boolean} scrollByOneItem - If true, carousel scrolls one item at a time, otherwise scrolls by 'page'.
 */
function setupCarousel(carouselId, interval = 0, itemsPerView = { mobile: 1, sm: 1, md: 1, lg: 1 }, scrollByOneItem = false) {
    const carousel = document.getElementById(carouselId);
    if (!carousel) return;

    const track = carousel.querySelector('.carousel-track');
    const slides = Array.from(track.children);
    const dotsContainer = carousel.querySelector('.absolute.bottom-4');
    let dots = [];

    const prevButton = carousel.querySelector('.carousel-button.prev');
    const nextButton = carousel.querySelector('.carousel-button.next');

    let currentIndex = 0;
    let slideInterval;
    let currentItemsPerView = itemsPerView.mobile;

    let startX = 0;
    let currentTranslate = 0;
    let prevTranslate = 0;
    let isDragging = false;

    const getItemsPerView = () => {
        if (window.innerWidth >= 1024) return itemsPerView.lg;
        if (window.innerWidth >= 768) return itemsPerView.md;
        if (window.innerWidth >= 640) return itemsPerView.sm;
        return itemsPerView.mobile;
    };

    const setSliderPosition = () => {
        track.style.transform = `translateX(${currentTranslate}px)`;
    };

    const updateCarousel = () => {
        currentItemsPerView = getItemsPerView();
        const totalSlides = slides.length;
        const slideWidth = slides.length > 0 ? slides[0].offsetWidth : 0;

        let effectiveMaxIndex;
        if (scrollByOneItem) {
            effectiveMaxIndex = Math.max(0, totalSlides - currentItemsPerView);
        } else {
            effectiveMaxIndex = Math.max(0, Math.ceil(totalSlides / currentItemsPerView) - 1);
        }

        if (currentIndex > effectiveMaxIndex) {
            currentIndex = effectiveMaxIndex;
        }

        const targetTranslation = -currentIndex * (slideWidth * (scrollByOneItem ? 1 : currentItemsPerView));
        currentTranslate = targetTranslation;
        setSliderPosition();

        if (dotsContainer) {
            if (effectiveMaxIndex === 0) {
                dotsContainer.classList.add('hidden');
            } else {
                dotsContainer.classList.remove('hidden');
                if (dots.length === 0 || dots.length !== (effectiveMaxIndex + 1)) {
                    dotsContainer.innerHTML = '';
                    for (let i = 0; i <= effectiveMaxIndex; i++) {
                        const dot = document.createElement('div');
                        dot.classList.add('carousel-dot');
                        dot.dataset.slide = i;
                        dot.addEventListener('click', (e) => {
                            goToSlide(parseInt(e.target.dataset.slide));
                            resetInterval();
                        });
                        dotsContainer.appendChild(dot);
                    }
                    dots = Array.from(dotsContainer.children);
                }

                dots.forEach((dot, index) => {
                    dot.classList.toggle('active', index === currentIndex);
                });
            }
        }
    };

    const goToSlide = (index) => {
        currentIndex = index;
        updateCarousel();
    };

    const nextSlide = () => {
        const totalSlides = slides.length;
        const effectiveMaxIndex = scrollByOneItem ? Math.max(0, totalSlides - currentItemsPerView) : Math.max(0, Math.ceil(totalSlides / currentItemsPerView) - 1);

        currentIndex = (currentIndex + 1);
        if (currentIndex > effectiveMaxIndex) {
            currentIndex = 0;
        }
        updateCarousel();
    };

    const prevSlide = () => {
        const totalSlides = slides.length;
        const effectiveMaxIndex = scrollByOneItem ? Math.max(0, totalSlides - currentItemsPerView) : Math.max(0, Math.ceil(totalSlides / currentItemsPerView) - 1);

        currentIndex = (currentIndex - 1);
        if (currentIndex < 0) {
            currentIndex = effectiveMaxIndex;
        }
        updateCarousel();
    };

    if (nextButton) nextButton.addEventListener('click', () => { nextSlide(); resetInterval(); });
    if (prevButton) prevButton.addEventListener('click', () => { prevSlide(); resetInterval(); });

    track.addEventListener('touchstart', (e) => {
        startX = e.touches[0].clientX;
        isDragging = true;
        clearInterval(slideInterval);
        track.style.transition = 'none';
        prevTranslate = currentTranslate;
    });

    track.addEventListener('touchmove', (e) => {
        if (!isDragging) return;
        const currentPosition = e.touches[0].clientX;
        const diff = currentPosition - startX;
        currentTranslate = prevTranslate + diff;
        setSliderPosition();
    });

    track.addEventListener('touchend', () => {
        isDragging = false;
        track.style.transition = 'transform 0.5s ease-out';

        const movedBy = currentTranslate - prevTranslate;
        const slideWidth = slides.length > 0 ? slides[0].offsetWidth : 0;
        const swipeThreshold = slideWidth * 0.25;

        if (movedBy < -swipeThreshold) {
            nextSlide();
        } else if (movedBy > swipeThreshold) {
            prevSlide();
        } else {
            const targetTranslation = -currentIndex * (slideWidth * (scrollByOneItem ? 1 : currentItemsPerView));
            currentTranslate = targetTranslation;
            setSliderPosition();
        }
        resetInterval();
    });

    track.addEventListener('touchcancel', () => {
        isDragging = false;
        track.style.transition = 'transform 0.5s ease-out';
        const slideWidth = slides.length > 0 ? slides[0].offsetWidth : 0;
        const targetTranslation = -currentIndex * (slideWidth * (scrollByOneItem ? 1 : currentItemsPerView));
        currentTranslate = targetTranslation;
        setSliderPosition();
        resetInterval();
    });

    const startInterval = () => {
        if (interval > 0) {
            slideInterval = setInterval(nextSlide, interval);
        }
    };

    const resetInterval = () => {
        if (interval > 0) {
            clearInterval(slideInterval);
            startInterval();
        }
    };

    window.addEventListener('resize', () => {
        updateCarousel();
        resetInterval();
    });

    updateCarousel();
    startInterval();

    carousel.addEventListener('mouseenter', () => clearInterval(slideInterval));
    carousel.addEventListener('mouseleave', () => startInterval());
}

/**
 * Initializes custom carousels with fetched data.
 * @param {string} sectionId - The ID of the carousel container.
 * @param {Array} items - Array of product/image/slide data to populate the carousel.
 * @param {boolean} isHeroCarousel - True if this is the Hero Carousel, to use specific HTML structure.
 * @param {boolean} isPromoCarousel - True if this is the Promo Carousel, to use specific HTML structure.
 * @param {Object} itemsPerView - Object defining items per view for different screen sizes (mobile, sm, md, lg).
 * @param {boolean} scrollByOneItem - If true, carousel scrolls one item at a time.
 */
window.initializeCustomCarousel = async function(sectionId, items, isHeroCarousel = false, isPromoCarousel = false, itemsPerView = { mobile: 1, sm: 1, md: 1, lg: 1 }, scrollByOneItem = false) {
    const carouselContainer = document.getElementById(sectionId);
    if (!carouselContainer) {
        console.error(`Carousel container with ID "${sectionId}" not found.`);
        return;
    }

    const track = carouselContainer.querySelector('.carousel-track');
    const prevButton = carouselContainer.querySelector('.carousel-button.prev');
    const nextButton = carouselContainer.querySelector('.carousel-button.next');
    const dotsContainer = carouselContainer.querySelector('.absolute.bottom-4');

    if (!track) {
        console.error(`Missing carousel-track for custom carousel in section "${sectionId}".`);
        return;
    }

    track.innerHTML = '';
    if (dotsContainer) dotsContainer.innerHTML = '';

    const isArabic = window.location.pathname.startsWith('/ar/');
    
    if (!items || items.length === 0) {
        const noItemsText = isArabic ? 'لا توجد عناصر متاحة.' : 'No items available.';
        track.innerHTML = `<div class="carousel-slide full-width-slide text-center col-span-full py-8"><p class="text-muted">${noItemsText}</p></div>`;
        if (prevButton) prevButton.classList.add('hidden');
        if (nextButton) nextButton.classList.add('hidden');
        if (dotsContainer) dotsContainer.classList.add('hidden');
        return;
    }

    items.forEach(item => {
        const slideDiv = document.createElement('div');
        const slideImage = isArabic && item.imageUrl_ar ? item.imageUrl_ar : item.imageUrl;
        const slideTitle = isArabic && item.title_ar ? item.title_ar : item.title;
        const slideDescription = isArabic && item.description_ar ? item.description_ar : item.description;
        const slideButtonText = isArabic && item.buttonText_ar ? item.buttonText_ar : item.buttonText;
        const slideButtonLink = isArabic ? `/ar/${item.buttonLink}` : item.buttonLink;


        if (isHeroCarousel) {
            slideDiv.classList.add('carousel-slide', 'full-width-slide', 'hero-carousel-slide');
            slideDiv.style.backgroundImage = `url('${slideImage || 'https://placehold.co/1920x800/004d4d/ffffff?text=Hero+Slide'}')`;
            slideDiv.innerHTML = `
                <div class="hero-carousel-overlay"></div>
                <div class="hero-carousel-content">
                    <h1 class="text-4xl md:text-5xl lg:text-6xl font-extrabold mb-4 leading-tight drop-shadow-lg">
                        ${slideTitle}
                    </h1>
                    <p class="text-md md:text-lg lg:text-xl mb-8 opacity-90 drop-shadow-md">
                        ${slideDescription}
                    </p>
                    <a href="${slideButtonLink}" class="bg-white text-[#004d4d] font-bold py-3 px-8 rounded-full shadow-lg hover:bg-gray-100 transition duration-300 transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-gray-300">
                        ${slideButtonText}
                    </a>
                </div>
            `;
        } else if (isPromoCarousel) {
            slideDiv.classList.add('carousel-slide', 'full-width-slide', 'hero-carousel-slide');
            slideDiv.style.backgroundImage = `url('${slideImage || 'https://placehold.co/1920x600/008080/ffffff?text=Promo+Slide'}')`;
            slideDiv.style.height = '60vh';
            slideDiv.innerHTML = `
                <div class="hero-carousel-overlay"></div>
                <div class="hero-carousel-content">
                    <h2 class="text-3xl md:text-4xl lg:text-5xl font-extrabold mb-4 leading-tight drop-shadow-lg">
                        ${slideTitle}
                    </h2>
                    <p class="text-md md:text-lg lg:text-xl mb-8 opacity-90 drop-shadow-md">
                        ${slideDescription}
                    </p>
                    <a href="${slideButtonLink}" class="bg-white text-[#004d4d] font-bold py-3 px-8 rounded-full shadow-lg hover:bg-gray-100 transition duration-300 transform hover:scale-105 focus:outline-none focus:ring-4 focus:ring-gray-300">
                        ${slideButtonText}
                    </a>
                </div>
            `;
        } else {
             slideDiv.classList.add('carousel-slide', 'multi-item-slide');
             if (sectionId === 'productCarousel' || sectionId === 'newArrivalsCarousel' || sectionId === 'bestSellersCarousel' || sectionId === 'quickDealsCarousel') {
                 slideDiv.innerHTML = window.createProductCardHtml(item, isArabic);
                 const button = slideDiv.querySelector('.add-to-cart-btn');
                 if (button) {
                     button.addEventListener('click', async (event) => {
                         event.preventDefault();
                         event.stopPropagation();
                         const productId = event.target.dataset.productId;
                         const hasVariants = event.target.dataset.productHasVariants === 'true';

                         console.log('Add to Cart button clicked for product ID (from carousel):', productId, 'Has Variants:', hasVariants);

                         if (hasVariants) {
                             window.openProductVariantModal(productId, isArabic);
                         } else {
                             if (typeof window.addToCart === 'function') {
                                 await window.addToCart(productId, 1, [], isArabic);
                             } else {
                                 console.error('window.addToCart is not defined. Cannot add to cart.');
                                 window.showToast(isArabic ? 'خطأ: وظائف السلة غير متاحة. يرجى تحديث الصفحة.' : 'Error: Cart functions not available. Please refresh the page.', 'danger');
                             }
                         }
                     });
                 }
             } else if (sectionId === 'galleryCarousel') {
                const galleryImage = isArabic && item.imageUrl_ar ? item.imageUrl_ar : item.imageUrl;
                const galleryDesc = isArabic && item.description_ar ? item.description_ar : (item.description || 'Gallery Image');
                 slideDiv.innerHTML = `<img src="${galleryImage}" alt="${galleryDesc}" class="w-full h-full object-cover rounded-lg shadow-lg" onerror="this.onerror=null;this.src='https://placehold.co/800x500/cbd5e0/4a5568?text=Image+Unavailable';">`;
             }
        }
        track.appendChild(slideDiv);
    });

    setTimeout(() => {
        if (isHeroCarousel) {
            setupCarousel(sectionId, 5000, itemsPerView);
        } else if (isPromoCarousel) {
            setupCarousel(sectionId, 6000, itemsPerView);
        } else {
            setupCarousel(sectionId, 3000, itemsPerView, scrollByOneItem);
        }
    }, 50);


};


/**
  * Fetches hero slides from the backend and initializes the hero carousel.
 */
async function fetchHeroSlidesForCarousel() {
    const isArabic = window.location.pathname.startsWith('/ar/');
    try {
        const response = await fetch(`http://localhost:3000/api/hero-slides?lang=${isArabic ? 'ar' : 'en'}`, {
            headers: window.getAuthHeaders()
        });
        const data = await response.json();
        if (response.ok) {
            window.initializeCustomCarousel('heroCarousel', data, true, false, { mobile: 1, sm: 1, md: 1, lg: 1 });
        } else {
            console.error('Failed to fetch hero slides for carousel:', data.message);
            const heroCarouselContainer = document.getElementById('heroCarousel');
            if (heroCarouselContainer) {
                const track = heroCarouselContainer.querySelector('.carousel-track');
                const loadingMessage = isArabic ? 'فشل تحميل شرائح البطل: ' : 'Failed to load hero slides: ';
                if (track) track.innerHTML = createLoadingSpinnerHtml(`${loadingMessage}${data.message}</p>`);
            }
            window.showToast(`${isArabic ? 'فشل تحميل شرائح البطل: ' : 'Failed to load hero slides: '}${data.message}`, 'danger');
        }
    }catch (error) {
        console.error('Error fetching hero slides for carousel:', error);
        const heroCarouselContainer = document.getElementById('heroCarousel');
        if (heroCarouselContainer) {
            const track = heroCarouselContainer.querySelector('.carousel-track');
            const loadingMessage = isArabic ? 'فشل تحميل شرائح البطل: ' : 'Failed to load hero slides: ';
            if (track) track.innerHTML = createLoadingSpinnerHtml(`${loadingMessage}${error.message}</p>`);
        }
        window.showToast(`${isArabic ? 'فشل تحميل شرائح البطل: ' : 'Failed to load hero slides: '}${error.message}`, 'danger');
    }
}


/**
 * Fetches promo slides from the backend and initializes the promo carousel.
 */
async function fetchPromoSlidesForCarousel() {
    const isArabic = window.location.pathname.startsWith('/ar/');
    try {
        const response = await fetch(`http://localhost:3000/api/promo-slides?lang=${isArabic ? 'ar' : 'en'}`, {
            headers: window.getAuthHeaders()
        });
        const data = await response.json();
        if (response.ok) {
            window.initializeCustomCarousel('promoCarousel', data, false, true, { mobile: 1, sm: 1, md: 1, lg: 1 });
        } else {
            console.error('Failed to fetch promo slides for carousel:', data.message);
            const promoCarouselContainer = document.getElementById('promoCarousel');
            if (promoCarouselContainer) {
                const track = promoCarouselContainer.querySelector('.carousel-track');
                const loadingMessage = isArabic ? 'فشل تحميل شرائح العروض الترويجية: ' : 'Failed to load promo slides: ';
                if (track) track.innerHTML = createLoadingSpinnerHtml(`${loadingMessage}${data.message}</p>`);
            }
            window.showToast(`${isArabic ? 'فشل تحميل شرائح العروض الترويجية: ' : 'Failed to load promo slides: '}${data.message}`, 'danger');
        }
    }catch (error) {
        console.error('Error fetching promo slides for carousel:', error);
        const promoCarouselContainer = document.getElementById('promoCarousel');
        if (promoCarouselContainer) {
            const track = promoCarouselContainer.querySelector('.carousel-track');
            const loadingMessage = isArabic ? 'فشل تحميل شرائح العروض الترويجية: ' : 'Failed to load promo slides: ';
            if (track) track.innerHTML = createLoadingSpinnerHtml(`${loadingMessage}${error.message}</p>`);
        }
        window.showToast(`${isArabic ? 'فشل تحميل شرائح العروض الترويجية: ' : 'Failed to load promo slides: '}${error.message}`, 'danger');
    }
}


/**
 * Fetches products for the "Our Top Picks" (Product Carousel) section.
 */
async function fetchTopPicksProducts() {
    const isArabic = window.location.pathname.startsWith('/ar/');
    try {
        const url = new URL('http://localhost:3000/api/products?limit=40&sortBy=totalSold&sortOrder=desc');
        // Add lang parameter to API call
        url.searchParams.set('lang', isArabic ? 'ar' : 'en');
        const response = await fetch(url.toString(), {
            headers: window.getAuthHeaders()
        });
        const data = await response.json();
        if (response.ok) {
            window.initializeCustomCarousel('productCarousel', data.products, false, false, { mobile: 1, sm: 2, md: 3, lg: 4 }, true);
        } else {
            console.error('Failed to fetch top picks products:', data.message);
            const productCarouselContainer = document.getElementById('productCarousel');
            if (productCarouselContainer) {
                const track = productCarouselContainer.querySelector('.carousel-track');
                if (track) track.innerHTML = createLoadingSpinnerHtml(`${isArabic ? 'فشل تحميل المنتجات الأكثر مبيعاً: ' : 'Failed to load top picks products: '}${data.message}`);
            }
        }
    }catch (error) {
        console.error('Error fetching top picks products:', error);
        const productCarouselContainer = document.getElementById('productCarousel');
        if (productCarouselContainer) {
            const track = productCarouselContainer.querySelector('.carousel-track');
            if (track) track.innerHTML = createLoadingSpinnerHtml(`${isArabic ? 'فشل تحميل المنتجات الأكثر مبيعاً: ' : 'Failed to load top picks products: '}${error.message}`);
        }
        window.showToast(`${isArabic ? 'فشل تحميل المنتجات الأكثر مبيعاً: ' : 'Failed to load top picks products: '}${error.message}`, 'danger');
    }
}

// NEW: Function to fetch and display New Arrivals (as Carousel)
async function fetchNewArrivals() {
    const newArrivalsCarouselContainer = document.getElementById('newArrivalsCarousel');
    if (!newArrivalsCarouselContainer) return;
    const track = newArrivalsCarouselContainer.querySelector('.carousel-track');
    const isArabic = window.location.pathname.startsWith('/ar/');

    if (track) track.innerHTML = createLoadingSpinnerHtml(isArabic ? 'تحميل أحدث المنتجات...' : 'Loading new products...');

    try {
        const url = new URL('http://localhost:3000/api/products?sortBy=createdAt&sortOrder=desc&limit=10');
        // Add lang parameter to API call
        url.searchParams.set('lang', isArabic ? 'ar' : 'en');
        const response = await fetch(url.toString(), {
            headers: window.getAuthHeaders()
        });
        const data = await response.json();
        if (response.ok) {
            window.initializeCustomCarousel('newArrivalsCarousel', data.products, false, false, { mobile: 1, sm: 2, md: 3, lg: 4 }, true);
        } else {
            throw new Error(data.message || 'Failed to fetch new arrivals.');
        }
    }catch (error) {
        console.error('Error fetching new arrivals:', error);
        if (newArrivalsCarouselContainer) {
            const track = newArrivalsCarouselContainer.querySelector('.carousel-track');
            if (track) track.innerHTML = createLoadingSpinnerHtml(`${isArabic ? 'فشل تحميل أحدث المنتجات: ' : 'Failed to load new arrivals: '}${error.message}`);
        }
        window.showToast(`${isArabic ? 'فشل تحميل أحدث المنتجات: ' : 'Failed to load new arrivals: '}${error.message}`, 'danger');
    }
}

// NEW: Function to fetch and display Best Sellers (as Carousel)
async function fetchBestSellers() {
    const bestSellersCarouselContainer = document.getElementById('bestSellersCarousel');
    if (!bestSellersCarouselContainer) return;
    const track = bestSellersCarouselContainer.querySelector('.carousel-track');
    const isArabic = window.location.pathname.startsWith('/ar/');

    if (track) track.innerHTML = createLoadingSpinnerHtml(isArabic ? 'تحميل الأكثر مبيعاً...' : 'Loading best sellers...');

    try {
        const url = new URL('http://localhost:3000/api/products?sortBy=totalSold&sortOrder=desc&limit=10');
        // Add lang parameter to API call
        url.searchParams.set('lang', isArabic ? 'ar' : 'en');
        const response = await fetch(url.toString(), {
            headers: window.getAuthHeaders()
        });
        const data = await response.json();
        if (response.ok) {
            window.initializeCustomCarousel('bestSellersCarousel', data.products, false, false, { mobile: 1, sm: 2, md: 3, lg: 4 }, true);
        } else {
            throw new Error(data.message || 'Failed to fetch best sellers.');
        }
    }catch (error) {
        console.error('Error fetching best sellers:', error);
        if (bestSellersCarouselContainer) {
            const track = bestSellersCarouselContainer.querySelector('.carousel-track');
            if (track) track.innerHTML = createLoadingSpinnerHtml(`${isArabic ? 'فشل تحميل الأكثر مبيعاً: ' : 'Failed to load best sellers: '}${error.message}`);
        }
        window.showToast(`${isArabic ? 'فشل تحميل الأكثر مبيعاً: ' : 'Failed to load best sellers: '}${error.message}`, 'danger');
    }
}

// NEW: Function to fetch and display Quick Deals (as Carousel)
async function fetchQuickDeals() {
    const quickDealsCarouselContainer = document.getElementById('quickDealsCarousel');
    if (!quickDealsCarouselContainer) return;
    const track = quickDealsCarouselContainer.querySelector('.carousel-track');
    const isArabic = window.location.pathname.startsWith('/ar/');

    if (track) track.innerHTML = createLoadingSpinnerHtml(isArabic ? 'تحميل العروض محدودة المدة...' : 'Loading limited time deals...');

    try {
        const url = new URL('http://localhost:3000/api/products?isOnFlashSale=true&limit=10');
        // Add lang parameter to API call
        url.searchParams.set('lang', isArabic ? 'ar' : 'en');
        const response = await fetch(url.toString(), {
            headers: window.getAuthHeaders()
        });
        const data = await response.json();
        if (response.ok) {
            window.initializeCustomCarousel('quickDealsCarousel', data.products, false, false, { mobile: 1, sm: 2, md: 3, lg: 4 }, true);
        } else {
            throw new Error(data.message || 'Failed to fetch deals.');
        }
    }
    catch (error) {
        console.error('Error fetching quick deals:', error);
        if (quickDealsCarouselContainer) {
            const track = quickDealsCarouselContainer.querySelector('.carousel-track');
            if (track) track.innerHTML = createLoadingSpinnerHtml(`${isArabic ? 'فشل تحميل العروض: ' : 'Failed to load limited time deals: '}${error.message}`);
        }
        window.showToast(`${isArabic ? 'فشل تحميل العروض: ' : 'Failed to load limited time deals: '}${error.message}`, 'danger');
    }
}


/**
 * Fetches images for the "Our Visual Story" (Image Gallery Carousel) section.
 */
async function fetchGalleryImages() {
    const isArabic = window.location.pathname.startsWith('/ar/');
    try {
        const url = new URL(`http://localhost:3000/api/gallery-images?lang=${isArabic ? 'ar' : 'en'}`);
        const response = await fetch(url.toString(), {
            headers: window.getAuthHeaders()
        });
        const data = await response.json();
        if (response.ok) {
            window.initializeCustomCarousel('galleryCarousel', data, false, false, { mobile: 1, sm: 2, md: 3, lg: 4 }, true);
        } else {
            console.error('Failed to fetch gallery images for carousel:', data.message);
            const galleryCarouselContainer = document.getElementById('galleryCarousel');
            if (galleryCarouselContainer) {
                const track = galleryCarouselContainer.querySelector('.carousel-track');
                const loadingMessage = isArabic ? 'فشل تحميل صور المعرض: ' : 'Failed to load gallery images: ';
                if (track) track.innerHTML = createLoadingSpinnerHtml(`${loadingMessage}${data.message}`);
            }
            window.showToast(`${isArabic ? 'فشل تحميل صور المعرض: ' : 'Failed to load gallery images: '}${data.message}`, 'danger');
        }
    }catch (error) {
        console.error('Error fetching gallery images for carousel:', error);
        const galleryCarouselContainer = document.getElementById('galleryCarousel');
        if (galleryCarouselContainer) {
            const track = galleryCarouselContainer.querySelector('.carousel-track');
            const loadingMessage = isArabic ? 'فشل تحميل صور المعرض: ' : 'Failed to load gallery images: ';
            if (track) track.innerHTML = createLoadingSpinnerHtml(`${loadingMessage}${error.message}`);
        }
        window.showToast(`${isArabic ? 'فشل تحميل صور المعرض: ' : 'Failed to load gallery images: '}${error.message}`, 'danger');
    }
}


/**
 * Applies product filters and re-fetches products.
 * @param {number} page - The page number to fetch.
 */
window.applyProductFilters = (page = 1) => {
    const searchInput = document.getElementById('searchInput');
    const categoryFilter = document.getElementById('categoryFilter');
    const minPriceInput = document.getElementById('minPriceInput');
    const maxPriceInput = document.getElementById('maxPriceInput');
    const sortFilter = document.getElementById('sortFilter');
    const variantCheckboxes = document.querySelectorAll('.variant-checkbox:checked');
    const isArabic = window.location.pathname.startsWith('/ar/');

    const filters = {
        search: searchInput ? searchInput.value : '',
        category: categoryFilter ? categoryFilter.value : 'All',
        minPrice: minPriceInput ? parseFloat(minPriceInput.value) || undefined : undefined,
        maxPrice: maxPriceInput ? parseFloat(maxPriceInput.value) || undefined : undefined,
        sort: sortFilter ? sortFilter.value : '',
        page: page,
        variants: [],
        lang: isArabic ? 'ar' : 'en'
    };

    variantCheckboxes.forEach(checkbox => {
        filters.variants.push({
            name: checkbox.dataset.variantName,
            value: checkbox.value
        });
    });

    if (filters.variants.length === 0) {
        delete filters.variants;
    }

    window.fetchProducts(filters);
};

// NEW: Function to handle newsletter form submission
async function handleNewsletterSubmission(event) {
    event.preventDefault();
    const isArabic = window.location.pathname.startsWith('/ar/');
    const emailInput = document.getElementById('newsletter-email');
    const email = emailInput.value;

    if (!email || !email.includes('@')) {
        window.showToast(isArabic ? 'الرجاء إدخال عنوان بريد إلكتروني صالح.' : 'Please enter a valid email address.', 'warning');
        return;
    }

    try {
        const response = await fetch('http://localhost:3000/api/users/subscribe', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email })
        });
        const data = await response.json();

        if (response.ok) {
            window.showToast(data.message, 'success');
            emailInput.value = '';
        } else {
            throw new Error(data.message || (isArabic ? 'فشل الاشتراك.' : 'Subscription failed.'));
        }
    }catch (error) {
        console.error('Newsletter subscription error:', error);
        window.showToast(`${isArabic ? 'فشل الاشتراك: ' : 'Subscription failed: '}${error.message}`, 'danger');
    }
}


// === Product Variant Modal Logic (NEW) ===
let currentProductInModal = null;
let selectedVariantsMapModal = {};
let currentCalculatedVariantDetailsModal = {
    totalAvailableStock: 0,
    combinedPriceAdjustment: 0,
    combinedImageUrl: ''
};
let productVariantBsModal = null;

function getSelectedVariantsAsArrayModal() {
    const selected = [];
    const variantSelects = document.querySelectorAll('#productVariantModal .variant-select-modal');
    const isArabic = window.location.pathname.startsWith('/ar/');
    variantSelects.forEach(select => {
        const groupName = isArabic ? currentProductInModal.variants.find(g => g.name_ar === select.dataset.groupName)?.name : select.dataset.groupName;
        const selectedOptionValue = isArabic ? currentProductInModal.variants.find(g => g.name_ar === select.dataset.groupName)?.options.find(o => o.value_ar === select.value)?.value : select.value;
        selected.push({
            name: groupName,
            value: selectedOptionValue
        });
    });
    return selected.sort((a, b) => a.name.localeCompare(b.name) || a.value.localeCompare(b.value));
}

function updateQuantityButtonsModal(currentQty, maxQty) {
    const quantityInputModal = document.getElementById('modalQuantityInput');
    const decreaseQuantityBtnModal = document.getElementById('modalDecreaseQuantityBtn');
    const increaseQuantityBtnModal = document.getElementById('modalIncreaseQuantityBtn');

    if (quantityInputModal) {
        quantityInputModal.value = currentQty;
        quantityInputModal.min = maxQty > 0 ? 1 : 0;
        quantityInputModal.max = maxQty;
    }
    if (decreaseQuantityBtnModal) decreaseQuantityBtnModal.disabled = currentQty <= (maxQty > 0 ? 1 : 0);
    if (increaseQuantityBtnModal) increaseQuantityBtnModal.disabled = currentQty >= maxQty;
    
    if (maxQty === 0) {
        if (quantityInputModal) quantityInputModal.value = 0;
        if (decreaseQuantityBtnModal) decreaseQuantityBtnModal.disabled = true;
        if (increaseQuantityBtnModal) increaseQuantityBtnModal.disabled = true;
    }
}

function renderVariantSelectorsModal(variants, isArabic) {
    const variantSelectorsContainer = document.getElementById('modalVariantsSection');
    if (!variantSelectorsContainer) return;
    variantSelectorsContainer.innerHTML = '';
    selectedVariantsMapModal = {};
    const noOptionsText = isArabic ? 'لا توجد خيارات متاحة لهذا المنتج.' : 'No options available for this product.';

    if (!variants || variants.length === 0) {
        variantSelectorsContainer.innerHTML = `<p class="text-muted">${noOptionsText}</p>`;
        return;
    }

    variants.forEach((group, index) => {
        if (!group.options || group.options.length === 0) return;
        const groupName = isArabic && group.name_ar ? group.name_ar : group.name;

        const variantGroupDiv = document.createElement('div');
        variantGroupDiv.classList.add('mb-3');
        variantGroupDiv.innerHTML = `
            <label for="modalVariantSelect_${index}" class="form-label me-3 fw-bold">${groupName}:</label>
            <select class="form-select variant-select-modal" id="modalVariantSelect_${index}" data-group-name="${groupName}">
                ${group.options.map(option => {
                    const optionValue = isArabic && option.value_ar ? option.value_ar : option.value;
                    return `<option value="${optionValue}">${optionValue}</option>`;
                }).join('')}
            </select>
        `;
        variantSelectorsContainer.appendChild(variantGroupDiv);

        const selectElement = variantGroupDiv.querySelector('.variant-select-modal');
        selectElement.addEventListener('change', () => updateProductDisplayBasedOnVariantsModal(isArabic));
    
        if (group.options.length > 0) {
            const firstOptionValue = isArabic && group.options[0].value_ar ? group.options[0].value_ar : group.options[0].value;
            selectedVariantsMapModal[groupName] = firstOptionValue;
        }
    });
    updateProductDisplayBasedOnVariantsModal(isArabic);
}

function updateProductDisplayBasedOnVariantsModal(isArabic) {
    if (!currentProductInModal || !currentProductInModal.variants) return;

    document.querySelectorAll('#productVariantModal .variant-select-modal').forEach(select => {
        selectedVariantsMapModal[select.dataset.groupName] = select.value;
    });

    currentCalculatedVariantDetailsModal.totalAvailableStock = Infinity;
    currentCalculatedVariantDetailsModal.combinedPriceAdjustment = 0;
    currentCalculatedVariantDetailsModal.combinedImageUrl = currentProductInModal.imageUrl;

    let allSelectionsAreValid = true;

    for (const group of currentProductInModal.variants) {
        const groupName = isArabic && group.name_ar ? group.name_ar : group.name;
        const selectedOptionValueForGroup = selectedVariantsMapModal[groupName];
        if (selectedOptionValueForGroup) {
            const foundOption = group.options.find(option => (isArabic && option.value_ar === selectedOptionValueForGroup) || option.value === selectedOptionValueForGroup);
            if (foundOption) {
                currentCalculatedVariantDetailsModal.totalAvailableStock = Math.min(currentCalculatedVariantDetailsModal.totalAvailableStock, foundOption.stock);
                currentCalculatedVariantDetailsModal.combinedPriceAdjustment += foundOption.priceAdjustment || 0;
                if (foundOption.imageUrl) {
                    currentCalculatedVariantDetailsModal.combinedImageUrl = foundOption.imageUrl;
                }
            } else {
                allSelectionsAreValid = false;
                break;
            }
        } else {
            allSelectionsAreValid = false;
            break;
        }
    }

    const modalProductImage = document.getElementById('modalProductImage');
    const modalProductName = document.getElementById('modalProductName');
    const modalProductPrice = document.getElementById('modalProductPrice');
    const modalProductStock = document.getElementById('modalProductStock');
    const modalAddToCartBtn = document.getElementById('modalAddToCartBtn');
    const modalQuantityInput = document.getElementById('modalQuantityInput');
    const outOfStockText = isArabic ? 'نفذ من المخزون' : 'Out of Stock';
    const inStockText = isArabic ? 'في المخزون: ' : 'In Stock: ';
    const addToCartText = isArabic ? 'أضف إلى السلة' : 'Add to Cart';
    const selectAllOptionsText = isArabic ? 'الرجاء اختيار جميع الخيارات.' : 'Please select all variant options.';
    
    if (allSelectionsAreValid && currentProductInModal.variants.length > 0) {
        modalProductImage.src = currentCalculatedVariantDetailsModal.combinedImageUrl || currentProductInModal.imageUrl || '/images/placeholder.jpg';
        const newPrice = currentProductInModal.price + currentCalculatedVariantDetailsModal.combinedPriceAdjustment;
        modalProductPrice.textContent = `EGP${newPrice.toFixed(2)}`;
        modalProductStock.textContent = currentCalculatedVariantDetailsModal.totalAvailableStock > 0 ? `${inStockText}${currentCalculatedVariantDetailsModal.totalAvailableStock}` : outOfStockText;
        if (modalQuantityInput) modalQuantityInput.max = currentCalculatedVariantDetailsModal.totalAvailableStock;
    
        const isAvailable = currentCalculatedVariantDetailsModal.totalAvailableStock > 0;
        if (modalAddToCartBtn) {
            modalAddToCartBtn.disabled = !isAvailable;
            modalAddToCartBtn.textContent = isAvailable ? addToCartText : outOfStockText;
        }
    } else {
        modalProductImage.src = currentProductInModal.imageUrl || '/images/placeholder.jpg';
        modalProductPrice.textContent = `EGP${(currentProductInModal.price || 0).toFixed(2)}`;
        modalProductStock.textContent = (currentProductInModal.stock > 0 ? `${inStockText}${currentProductInModal.stock}` : outOfStockText);
        if (modalQuantityInput) modalQuantityInput.max = currentProductInModal.stock || 0;

        const isAvailable = currentProductInModal.stock > 0;
        if (modalAddToCartBtn) {
            modalAddToCartBtn.disabled = !isAvailable;
            modalAddToCartBtn.textContent = isAvailable ? addToCartText : outOfStockText;
        }
        if (currentProductInModal.variants && currentProductInModal.variants.length > 0 && !allSelectionsAreValid) {
            window.showToast(selectAllOptionsText, 'warning');
        }
    }
    let currentQuantity = parseInt(modalQuantityInput.value);
    let maxStock = parseInt(modalQuantityInput.max);
    if (isNaN(currentQuantity) || currentQuantity <= 0) {
        currentQuantity = 1;
    }
    if (currentQuantity > maxStock) {
        currentQuantity = maxStock > 0 ? maxStock : 1;
    }
    if (maxStock === 0) {
        currentQuantity = 0;
    }
    if (modalQuantityInput) modalQuantityInput.value = currentQuantity;
    updateQuantityButtonsModal(currentQuantity, maxStock);
}


window.openProductVariantModal = async (productId, isArabic) => {
    const productVariantModalElement = document.getElementById('productVariantModal');
    if (!productVariantBsModal) {
        productVariantBsModal = new bootstrap.Modal(productVariantModalElement);
    }
    const loadingText = isArabic ? 'تحميل المحتوى...' : 'Loading content...';
    const addToCartText = isArabic ? 'أضف إلى السلة' : 'Add to Cart';
    const modalTitle = isArabic ? 'اختر خيارات المنتج' : 'Select Product Options';

    const modalProductImage = document.getElementById('modalProductImage');
    const modalProductName = document.getElementById('modalProductName');
    const modalProductPrice = document.getElementById('modalProductPrice');
    const modalProductStock = document.getElementById('modalProductStock');
    const modalVariantSelectors = document.getElementById('modalVariantsSection');
    const modalQuantityInput = document.getElementById('modalQuantityInput');
    const modalDecreaseQuantityBtn = document.getElementById('modalDecreaseQuantityBtn');
    const modalIncreaseQuantityBtn = document.getElementById('modalIncreaseQuantityBtn');
    const modalAddToCartBtn = document.getElementById('modalAddToCartBtn');
    const modalLoadingSpinner = document.getElementById('modalLoadingSpinner');
    const modalContentContainer = document.getElementById('modalContentContainer');
    const modalHeaderTitle = document.getElementById('productVariantModalLabel');

    if (modalHeaderTitle) modalHeaderTitle.textContent = modalTitle;

    if (modalLoadingSpinner) modalLoadingSpinner.style.display = 'block';
    if (modalContentContainer) modalContentContainer.style.display = 'none';

    productVariantBsModal.show();

    try {
        const url = new URL(`http://localhost:3000/api/products/single/${productId}`);
        url.searchParams.set('lang', isArabic ? 'ar' : 'en');
        const response = await fetch(url.toString(), {
            headers: window.getAuthHeaders()
        });
        const product = await response.json();

        if (!response.ok) {
            throw new Error(product.message || 'Failed to fetch product details for modal.');
        }

        currentProductInModal = product;
        console.log('Fetched product for modal:', product);
        console.log('Product variants in modal:', product.variants);

        if (modalProductImage) modalProductImage.src = product.imageUrl || '/images/placeholder.jpg';
        if (modalProductName) modalProductName.textContent = isArabic && product.name_ar ? product.name_ar : product.name;
        let displayPrice = product.price;
        if (product.isOnFlashSale && product.flashSalePrice !== null && new Date(product.flashSaleEndDate) > new Date()) {
            displayPrice = product.flashSalePrice;
        }
        if (modalProductPrice) modalProductPrice.textContent = `EGP${(displayPrice || 0).toFixed(2)}`;

        let initialStock = product.stock;
        if (product.variants && product.variants.length > 0) {
             initialStock = Math.min(...product.variants.flatMap(group => group.options.map(option => option.stock)));
             if (isNaN(initialStock) || !isFinite(initialStock)) initialStock = 0;
        }

        if (modalProductStock) modalProductStock.textContent = initialStock > 0 ? `${isArabic ? 'في المخزون: ' : 'In Stock: '}${initialStock}` : (isArabic ? 'نفذ من المخزون' : 'Out of Stock');
        if (modalQuantityInput) {
            modalQuantityInput.value = 1;
            modalQuantityInput.max = initialStock;
        }

        if (product.variants && product.variants.length > 0) {
            renderVariantSelectorsModal(product.variants, isArabic);
            if (modalVariantSelectors) modalVariantSelectors.style.display = 'block';
        } else {
            if (modalVariantSelectors) modalVariantSelectors.style.display = 'none';
        }
        
        updateQuantityButtonsModal(parseInt(modalQuantityInput.value), parseInt(modalQuantityInput.max));

        if (modalLoadingSpinner) modalLoadingSpinner.style.display = 'none';
        if (modalContentContainer) modalContentContainer.style.display = 'flex';

        if (modalDecreaseQuantityBtn) {
            modalDecreaseQuantityBtn.onclick = () => {
                let currentQty = parseInt(modalQuantityInput.value);
                if (currentQty > 1) {
                    modalQuantityInput.value = currentQty - 1;
                    updateQuantityButtonsModal(parseInt(modalQuantityInput.value), parseInt(modalQuantityInput.max));
                }
            };
        }
        if (modalIncreaseQuantityBtn) {
            modalIncreaseQuantityBtn.onclick = () => {
                let currentQty = parseInt(modalQuantityInput.value);
                let maxStock = parseInt(modalQuantityInput.max);
                if (currentQty < maxStock) {
                    currentQty++;
                    modalQuantityInput.value = currentQty;
                    updateQuantityButtonsModal(currentQty, maxStock);
                } else {
                    window.showToast(`${isArabic ? 'أقصى كمية متاحة لهذا الخيار هي: ' : 'Max stock for this variant is '}${maxStock}.`, 'warning');
                }
            };
        }
        if (modalQuantityInput) {
            modalQuantityInput.onchange = () => {
                let currentQty = parseInt(modalQuantityInput.value);
                let maxStock = parseInt(modalQuantityInput.max);
                let minAllowed = parseInt(modalQuantityInput.min);

                if (isNaN(currentQty) || currentQty < minAllowed) {
                    currentQty = minAllowed;
                } else if (currentQty > maxStock) {
                    currentQty = maxStock;
                    window.showToast(`${isArabic ? 'أقصى كمية متاحة لهذا الخيار هي: ' : 'Max stock for this variant is '}${maxStock}.`, 'warning');
                }
                modalQuantityInput.value = currentQty;
                updateQuantityButtonsModal(currentQty, maxStock);
            };
        }

        if (modalAddToCartBtn) {
            modalAddToCartBtn.onclick = async () => {
                const quantity = parseInt(modalQuantityInput.value);
                if (isNaN(quantity) || quantity < 1) {
                    window.showToast(isArabic ? 'الرجاء إدخال كمية صحيحة.' : 'Please enter a valid quantity.', 'warning');
                    return;
                }

                let selectedVariants = [];
                if (currentProductInModal.variants && currentProductInModal.variants.length > 0) {
                    selectedVariants = getSelectedVariantsAsArrayModal();
                    if (selectedVariants.length !== currentProductInModal.variants.length) {
                        window.showToast(selectAllOptionsText, 'warning');
                        return;
                    }
                }

                let stockToCheck = currentProductInModal.stock;
                if (currentProductInModal.variants && currentProductInModal.variants.length > 0) {
                     stockToCheck = currentCalculatedVariantDetailsModal.totalAvailableStock;
                }

                if (quantity > stockToCheck) {
                    window.showToast(`${isArabic ? 'الكمية المتاحة لهذا المنتج هي ' : 'Only '}${stockToCheck}${isArabic ? ' وحدات.' : ' units available for this item.'}`, 'warning');
                    return;
                }
                
                if (typeof window.addToCart === 'function') {
                    await window.addToCart(productId, quantity, selectedVariants, isArabic);
                    productVariantBsModal.hide();
                } else {
                    console.error('window.addToCart is not defined. Cannot add to cart.');
                    window.showToast(isArabic ? 'خطأ: وظائف السلة غير متاحة. يرجى تحديث الصفحة.' : 'Error: Cart functions not available. Please refresh the page.', 'danger');
                }
            };
        }

    }catch (error) {
        console.error('Error opening product variant modal:', error);
        if (modalLoadingSpinner) modalLoadingSpinner.style.display = 'none';
        if (modalContentContainer) modalContentContainer.style.display = 'none';
        productVariantBsModal.hide();
        window.showToast(`${isArabic ? 'فشل تحميل تفاصيل المنتج: ' : 'Failed to load product details: '}${error.message}`, 'danger');
    }
};

/**
 * Helper function to display collections as cards.
 * @param {Array} collections - Array of collection objects.
 * @param {HTMLElement} container - The HTML element to append collection cards to.
 */
window.displayCollections = (collections, container) => {
    if (!container) return;
    container.innerHTML = '';
    const isArabic = window.location.pathname.startsWith('/ar/');
    const noCollectionsText = isArabic ? 'لا توجد مجموعات متاحة.' : 'No collections available.';
    const viewCollectionText = isArabic ? 'عرض المجموعة' : 'View Collection';

    // The collection API returns a paginated object, so `collections` is the array.
    if (!Array.isArray(collections) || collections.length === 0) {
        container.innerHTML = `<div class="col-span-full text-center"><p class="text-muted">${noCollectionsText}</p></div>`;
        return;
    }

    collections.forEach(collection => {
        const collectionName = isArabic && collection.name_ar ? collection.name_ar : collection.name;
        const collectionDescription = isArabic && collection.description_ar ? collection.description_ar : collection.description;
        // Use the main imageUrl for both English and Arabic pages since only one is provided now
        const finalImageUrl = collection.imageUrl || 'https://placehold.co/400x300/004d4d/ffffff?text=Collection+Image';
        const fallbackImageUrl = 'https://placehold.co/400x300/cbd5e0/4a5568?text=Image+Unavailable';

        const collectionCardHtml = `
            <a href="${isArabic ? '/ar' : ''}/collection-detail.html?id=${encodeURIComponent(collection._id)}" class="block bg-white rounded-xl shadow-lg hover:shadow-xl transform hover:scale-105 transition duration-300 ease-in-out overflow-hidden group">
                <div class="relative h-48 w-full overflow-hidden">
                    <img src="${finalImageUrl || fallbackImageUrl}" alt="${collectionName}" class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110" onerror="this.onerror=null;this.src='https://placehold.co/400x300/cbd5e0/4a5568?text=Image+Unavailable';">
                    <div class="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <span class="text-white text-xl font-bold">${viewCollectionText}</span>
                    </div>
                </div>
                <div class="p-4 flex flex-col items-center text-center">
                    <h3 class="text-xl font-semibold text-gray-800 mb-1">${collectionName}</h3>
                    <p class="text-gray-600 text-sm mb-2 line-clamp-3">${collectionDescription || (isArabic ? 'لا يوجد وصف متاح لهذه المجموعة.' : 'No description available for this collection.')}</p>
                    <button class="cta-button text-sm mt-4 py-2 px-4">${viewCollectionText}</button>
                </div>
            </a>
        `;
        const tempDiv = document.createElement('div');
        tempDiv.classList.add('p-2');
        tempDiv.innerHTML = collectionCardHtml;
        container.appendChild(tempDiv.firstElementChild);
    });
};

/**
 * Fetches and displays product collections.
 * @param {string} targetContainerId - The ID of the HTML element where collections should be displayed.
 */
window.fetchAndDisplayCollections = async (targetContainerId = 'collections-container') => {
    const containerToUse = document.getElementById(targetContainerId);
    const initialLoadingSpinner = document.getElementById('initial-loading-spinner-container');
    const isArabic = window.location.pathname.startsWith('/ar/');

    if (!containerToUse) {
        console.log(`Collections container element #${targetContainerId} not found. Skipping collection display.`);
        return;
    }

    containerToUse.style.display = 'none';
    if (initialLoadingSpinner) {
        const message = isArabic ? 'تحميل المجموعات...' : 'Loading collections...';
        initialLoadingSpinner.innerHTML = createLoadingSpinnerHtml(message);
        initialLoadingSpinner.style.display = 'flex';
    } else {
        const message = isArabic ? 'تحميل المجموعات...' : 'Loading collections...';
        containerToUse.innerHTML = createLoadingSpinnerHtml(message);
    }

    try {
        const urlParams = new URLSearchParams(window.location.search);
        const page = urlParams.get('page') || 1;
        const limit = urlParams.get('limit') || 9; // Use default limit for collections page
        const sort = urlParams.get('sort') || 'createdAt-desc';
        const search = urlParams.get('search') || '';

        const url = new URL('http://localhost:3000/api/product-collections');
        url.searchParams.set('page', page);
        url.searchParams.set('limit', limit);
        url.searchParams.set('sort', sort);
        url.searchParams.set('search', search);
        url.searchParams.set('lang', isArabic ? 'ar' : 'en');
        
        const response = await fetch(url.toString(), {
            headers: window.getAuthHeaders()
        });
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.message || `HTTP error! status: ${response.status}`);
        }
        
        const collections = data.collections;
        window.displayCollections(collections, containerToUse);

        // Add pagination controls
        const paginationContainer = document.getElementById('collections-pagination');
        if (paginationContainer) {
             const currentPage = data.currentPage;
             const totalPages = data.totalPages;
             window.renderPagination(paginationContainer, currentPage, totalPages, (newPage) => {
                 window.location.href = `?page=${newPage}&limit=${limit}&sort=${sort}&search=${search}`;
             });
        }

    }
   catch (error) {
        console.error('Error fetching collections:', error);
        containerToUse.innerHTML = `<div class="col-span-full text-center"><p class="text-danger">${isArabic ? 'فشل تحميل المجموعات: ' : 'Failed to load collections: '}${error.message}</p></div>`;
        window.showToast(`${isArabic ? 'فشل تحميل المجموعات: ' : 'Failed to load collections: '}${error.message}`, 'danger');
    } finally {
        if (initialLoadingSpinner) {
            initialLoadingSpinner.style.display = 'none';
        }
        containerToUse.style.display = 'grid';
    }
};


// Run functions on DOMContentLoaded
document.addEventListener('DOMContentLoaded', async () => {
    const isArabic = window.location.pathname.startsWith('/ar/');
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    const mobileMenuButton = document.getElementById('mobile-menu-button');
    const closeMobileMenuButton = document.getElementById('close-mobile-menu');
    const mobileMenu = document.getElementById('mobile-menu');
    const mobileMenuOverlay = document.getElementById('mobile-menu-overlay');

    if (mobileMenuButton && closeMobileMenuButton && mobileMenu && mobileMenuOverlay) {
        mobileMenuButton.addEventListener('click', () => {
            mobileMenu.classList.remove('translate-x-full');
            mobileMenu.classList.add('translate-x-0');
            mobileMenuOverlay.classList.remove('hidden');
        });

        closeMobileMenuButton.addEventListener('click', () => {
            mobileMenu.classList.remove('translate-x-0');
            mobileMenu.classList.add('translate-x-full');
            mobileMenuOverlay.classList.add('hidden');
        });

        mobileMenuOverlay.addEventListener('click', () => {
            mobileMenu.classList.remove('translate-x-0');
            mobileMenu.classList.add('translate-x-full');
            mobileMenuOverlay.classList.add('hidden');
        });
    }

    const mobileFilterToggleButton = document.getElementById('mobile-filter-toggle');
    const closeFiltersSidebarButton = document.getElementById('close-filters-sidebar');
    const filtersSidebar = document.getElementById('filters-sidebar');
    const filtersOverlay = document.getElementById('filters-overlay');

    if (mobileFilterToggleButton && closeFiltersSidebarButton && filtersSidebar && filtersOverlay) {
        mobileFilterToggleButton.addEventListener('click', () => {
            filtersSidebar.classList.remove('translate-x-full');
            filtersSidebar.classList.add('mobile-filters-open');
            filtersOverlay.classList.remove('hidden');
            filtersOverlay.classList.add('block');
        });

        closeFiltersSidebarButton.addEventListener('click', () => {
            filtersSidebar.classList.remove('mobile-filters-open');
            filtersSidebar.classList.add('translate-x-full');
            filtersOverlay.classList.remove('block');
            filtersOverlay.classList.add('hidden');
        });

        filtersOverlay.addEventListener('click', () => {
            filtersSidebar.classList.remove('mobile-filters-open');
            filtersSidebar.classList.add('translate-x-full');
            filtersOverlay.classList.remove('block');
            filtersOverlay.classList.add('hidden');
        });
    }

    document.querySelectorAll('img').forEach(img => {
        img.onerror = function() {
            this.src='https://placehold.co/400x300/cbd5e0/4a5568?text=Image+Unavailable';
        };
    });

    const openMiniCartBtn = document.getElementById('open-mini-cart-btn');
    const closeMiniCartBtn = document.getElementById('close-mini-cart-btn');
    const miniCartOverlay = document.getElementById('mini-cart-overlay');
    const miniCartItemsContainer = document.getElementById('mini-cart-items-container');

    if (openMiniCartBtn) {
        openMiniCartBtn.addEventListener('click', async (e) => {
            e.preventDefault();
            if (typeof window.openMiniCart === 'function') {
                await window.openMiniCart();
            } else {
                console.error('window.openMiniCart is not defined. Mini cart might not open.');
            }
        });
    }
    if (closeMiniCartBtn && window.closeMiniCart) {
        closeMiniCartBtn.addEventListener('click', window.closeMiniCart);
    }
    if (miniCartOverlay && window.closeMiniCart) {
        miniCartOverlay.addEventListener('click', window.closeMiniCart);
    }

    if (miniCartItemsContainer) {
        miniCartItemsContainer.addEventListener('click', async (event) => {
            if (event.target.classList.contains('quantity-btn-mini-cart') || event.target.closest('.quantity-btn-mini-cart')) {
                const button = event.target.closest('.quantity-btn-mini-cart');
                const productId = button.dataset.productId;
                const itemDiv = button.closest('.mini-cart-item');
                const quantityInput = itemDiv.querySelector('.item-quantity-input-mini-cart');
                let currentQuantity = parseInt(quantityInput.value);
                const maxStock = parseInt(quantityInput.dataset.maxStock);
                const selectedVariants = button.dataset.selectedVariants ? JSON.parse(button.dataset.selectedVariants) : [];

                if (button.dataset.action === 'decrease') {
                    if (currentQuantity > 1) {
                        currentQuantity--;
                    } else {
                        if (window.showToast) window.showToast(isArabic ? 'الحد الأدنى للكمية هو 1. انقر على X لحذف العنصر.' : 'Minimum quantity is 1. Click X to delete item.', 'info');
                        return;
                    }
                } else if (button.dataset.action === 'increase') {
                    if (currentQuantity < maxStock) {
                        currentQuantity++;
                    } else {
                        if (window.showToast) window.showToast(`${isArabic ? 'أقصى كمية متاحة لهذا المنتج هي ' : 'Max stock for this product is '}${maxStock}.`, 'warning');
                        return;
                    }
                }

                quantityInput.value = currentQuantity;

                if (typeof window.updateCartItemQuantity === 'function') {
                    await window.updateCartItemQuantity(productId, currentQuantity, selectedVariants, isArabic);
                } else {
                    console.error('window.updateCartItemQuantity is not defined. Cart quantity might not update.');
                    if (window.showToast) window.showToast(isArabic ? 'خطأ: وظائف السلة غير متاحة. يرجى تحديث الصفحة.' : 'Error: Cart functions not available. Please refresh the page.', 'danger');
                }

            } else if (event.target.classList.contains('mini-cart-remove-btn') || event.target.closest('.mini-cart-remove-btn')) {
                const removeButton = event.target.closest('.mini-cart-remove-btn');
                const productId = removeButton.dataset.productId;
                const selectedVariants = removeButton.dataset.selectedVariants
                    ? JSON.parse(removeButton.dataset.selectedVariants)
                    : [];

                if (window.showConfirmationModal && typeof window.removeFromCart === 'function') {
                    window.showConfirmationModal(isArabic ? 'هل أنت متأكد أنك تريد إزالة هذا العنصر من سلتك؟' : 'Are you sure you want to remove this item from your cart?', async () => {
                        await window.removeFromCart(productId, selectedVariants);
                    });
                } else {
                    console.error('window.removeFromCart or window.showConfirmationModal is not defined. Item might not be removed.');
                    if (window.showToast) window.showToast(isArabic ? 'خطأ: وظائف السلة غير متاحة. يرجى تحديث الصفحة.' : 'Error: Cart functions not available. Please refresh the page.', 'danger');
                }
            }
        });

        miniCartItemsContainer.addEventListener('input', async (event) => {
            if (event.target.classList.contains('item-quantity-input-mini-cart')) {
                const productId = event.target.dataset.productId;
                let newQuantity = parseInt(event.target.value);
                const maxStock = parseInt(event.target.dataset.maxStock);
                const selectedVariants = event.target.dataset.selectedVariants
                    ? JSON.parse(event.target.dataset.selectedVariants)
                    : [];

                if (isNaN(newQuantity) || newQuantity < 1) {
                    newQuantity = 1;
                }
                if (newQuantity > maxStock) {
                    newQuantity = maxStock;
                    if (window.showToast) window.showToast(`${isArabic ? 'أقصى كمية متاحة لهذا المنتج هي ' : 'Max stock for this product is '}${maxStock}.`, 'warning');
                }
                event.target.value = newQuantity;
                if (typeof window.updateCartItemQuantity === 'function') {
                    await window.updateCartItemQuantity(productId, newQuantity, selectedVariants, isArabic);
                } else {
                    console.error('window.updateCartItemQuantity is not defined. Cart quantity might not update.');
                    if (window.showToast) window.showToast(isArabic ? 'خطأ: وظائف السلة غير متاحة. يرجى تحديث الصفحة.' : 'Error: Cart functions not available. Please refresh the page.', 'danger');
                }
            }
        });
    }

    const modalSearchInput = document.getElementById('modalSearchInput');
    const modalTextSearchBtn = document.getElementById('modalTextSearchBtn');
    const imageSearchInput = document.getElementById('imageSearchInput');
    const imagePreviewContainer = document.getElementById('imagePreviewContainer');
    const imagePreview = document.getElementById('imagePreview');
    const imagePreviewPlaceholder = document.getElementById('imagePreviewPlaceholder');
    const modalImageSearchBtn = document.getElementById('modalImageSearchBtn');

    if (modalSearchInput && modalTextSearchBtn) {
        modalTextSearchBtn.addEventListener('click', () => {
            const searchTerm = modalSearchInput.value.trim();
            if (searchTerm) {
                window.location.href = `${isArabic ? 'ar/' : ''}products.html?search=${encodeURIComponent(searchTerm)}`;
            } else {
                window.showToast(isArabic ? 'الرجاء إدخال كلمة للبحث.' : 'Please enter a search term.', 'warning');
            }
        });

        modalSearchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                modalTextSearchBtn.click();
            }
        });
    }

    if (imageSearchInput && imagePreview && imagePreviewContainer && modalImageSearchBtn && imagePreviewPlaceholder) {
        const loadingMessageText = isArabic ? 'جاري البحث...' : 'Searching...';
        imagePreviewContainer.innerHTML = `<div id="imagePreviewPlaceholder" class="text-muted mt-2">${isArabic ? 'لم يتم اختيار صورة' : 'No image selected'}</div><img id="imagePreview" src="#" alt="Image Preview" class="img-fluid" style="max-height: 150px; display: none;">`;
        const currentImagePreviewPlaceholder = document.getElementById('imagePreviewPlaceholder');
        const currentImagePreview = document.getElementById('imagePreview');

        currentImagePreview.style.display = 'none';
        currentImagePreviewPlaceholder.style.display = 'block';

        imageSearchInput.addEventListener('change', (event) => {
            const file = event.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    currentImagePreview.src = e.target.result;
                    imagePreviewContainer.style.display = 'block';
                    currentImagePreview.style.display = 'block';
                    currentImagePreviewPlaceholder.style.display = 'none';
                    modalImageSearchBtn.disabled = false;
                };
                reader.readAsDataURL(file);
            } else {
                currentImagePreview.src = '#';
                currentImagePreview.style.display = 'none';
                currentImagePreviewPlaceholder.style.display = 'block';
                modalImageSearchBtn.disabled = true;
            }
        });

        modalImageSearchBtn.addEventListener('click', async () => {
            const file = imageSearchInput.files[0];
            if (!file) {
                window.showToast(isArabic ? 'الرجاء تحديد صورة للبحث بها.' : 'Please select an image to search by.', 'warning');
                return;
            }

            window.showToast(loadingMessageText, 'info');
            modalImageSearchBtn.disabled = true;
            const originalButtonText = modalImageSearchBtn.innerHTML;
            
            const iconPath = '/loading.png';
            modalImageSearchBtn.innerHTML = `
                <img src="${iconPath}" alt="Loading" class="loading-custom-icon" style="width: 20px; height: 20px; margin-right: 8px; vertical-align: middle; display: inline-block;">
                ${loadingMessageText}
            `;


            const formData = new FormData();
            formData.append('image', file);

            try {
                const response = await fetch('http://localhost:3000/api/products/search-by-image', {
                    method: 'POST',
                    headers: {
                        'Authorization': window.currentAuthToken ? `Bearer ${window.currentAuthToken}` : undefined,
                    },
                    body: formData
                });

                const data = await response.json();

                if (response.ok) {
                    window.showToast(isArabic ? 'اكتمل البحث بالصورة!' : 'Image search completed!', 'success');
                    const productIds = data.products.map(p => p._id).join(',');
                    if (productIds) {
                        window.location.href = `${isArabic ? 'ar/' : ''}products.html?imageSearchIds=${encodeURIComponent(productIds)}`;
                    } else {
                        window.showToast(isArabic ? 'لم يتم العثور على منتجات مشابهة.' : 'No similar products found.', 'info');
                        window.location.href = `${isArabic ? 'ar/' : ''}products.html?search=no_results_image_search`;
                    }

                } else {
                    throw new Error(data.message || 'Image search failed.');
                }

            }catch (error) {
                console.error('Image search error:', error);
                window.showToast(`${isArabic ? 'فشل البحث بالصورة: ' : 'Image search failed: '}${error.message}`, 'danger');
            } finally {
                modalImageSearchBtn.disabled = false;
                modalImageSearchBtn.innerHTML = originalButtonText;
                const searchModal = bootstrap.Modal.getInstance(document.getElementById('searchModal'));
                if (searchModal) {
                    searchModal.hide();
                }
            }
        });
    }

    // Call async functions
    const currentPagePath = window.location.pathname;

    // Fetch featured categories for homepage
    if (currentPagePath.endsWith('index.html') || currentPagePath === '/' || currentPagePath.startsWith('/ar')) {
        await window.fetchAndDisplayCategories(6, 'featured-categories-container', true);
    }

    // Fetch hero slides
    if (document.getElementById('heroCarousel')) {
        await fetchHeroSlidesForCarousel();
    }

    // Fetch promo slides
    if (document.getElementById('promoCarousel')) {
        await fetchPromoSlidesForCarousel();
    }

    // Fetch carousels for homepage sections
    // The homepage carousel fetching functions were not being called correctly for all cases.
    if (currentPagePath.endsWith('index.html') || currentPagePath === '/' || currentPagePath.startsWith('/ar')) {
        await fetchNewArrivals();
        await fetchBestSellers();
        await fetchQuickDeals();
        await fetchTopPicksProducts();
        await fetchGalleryImages();
    }

    // Fetch categories for all categories page
    if (currentPagePath.includes('categories.html')) {
        if (typeof window.fetchAndDisplayCategories === 'function') {
            // ✅ FIX: The categories API for this route should return an array of all top-level categories.
            // The previous code had a bug where it would not fetch all categories correctly.
            window.fetchAndDisplayCategories(null, 'all-categories-container', false);
        } else {
            console.warn('window.fetchAndDisplayCategories is not defined. All categories might not load.');
        }
    }

    // Fetch collections for all collections page
    if (currentPagePath.includes('collections.html')) {
        if (typeof window.fetchAndDisplayCollections === 'function') {
            window.fetchAndDisplayCollections('collections-container');
        } else {
            console.warn('window.fetchAndDisplayCollections is not defined. Collections might not load.');
        }
    }

    // Update navbar and mini-cart for all pages
    await window.updateNavbar();


    // Set up product variant modal
    const productVariantModalElement = document.getElementById('productVariantModal');
    if (productVariantModalElement) {
        productVariantBsModal = new bootstrap.Modal(productVariantModalElement);
        productVariantModalElement.addEventListener('hidden.bs.modal', function () {
            console.log("Product variant modal hidden event fired. Clearing data.");
            currentProductInModal = null;
            selectedVariantsMapModal = {};
            currentCalculatedVariantDetailsModal = {
                totalAvailableStock: 0,
                combinedPriceAdjustment: 0,
                combinedImageUrl: ''
            };
            const modalVariantSelectors = document.getElementById('modalVariantsSection');
            if (modalVariantSelectors) modalVariantSelectors.innerHTML = '';
            const modalQuantityInput = document.getElementById('modalQuantityInput');
            if (modalQuantityInput) {
                modalQuantityInput.value = 1;
                updateQuantityButtonsModal(1, 0);
            }
        });
    }


    // Event listeners for product filters
    if (currentPagePath.includes('products.html')) {
        const urlParams = new URLSearchParams(window.location.search);
        const initialFilters = {
            search: urlParams.get('search') || '',
            category: urlParams.get('category') || 'All',
            minPrice: urlParams.get('minPrice') || '',
            maxPrice: urlParams.get('maxPrice') || '',
            sort: urlParams.get('sort') || '',
            page: urlParams.get('page') || '1'
        };

        const searchInput = document.getElementById('searchInput');
        const categoryFilter = document.getElementById('categoryFilter');
        const minPriceInput = document.getElementById('minPriceInput');
        const maxPriceInput = document.getElementById('maxPriceInput');
        const sortFilter = document.getElementById('sortFilter');
        const applyFiltersBtn = document.getElementById('applyFiltersBtn');
        const clearFiltersBtn = document.getElementById('clearFiltersBtn');
        const clearSearchBtn = document.getElementById('clearSearchBtn');


        if (searchInput) {
            searchInput.value = initialFilters.search;
        }
        if (categoryFilter) {
            window.populateCategoriesDropdown(categoryFilter);
            categoryFilter.value = initialFilters.category;
        }
        if (minPriceInput) minPriceInput.value = initialFilters.minPrice;
        if (maxPriceInput) maxPriceInput.value = initialFilters.maxPrice;
        if (sortFilter) sortFilter.value = initialFilters.sort;

        window.fetchProducts(initialFilters);

        if (applyFiltersBtn) {
            applyFiltersBtn.addEventListener('click', () => {
                window.applyProductFilters();
            });
        }

        if (clearFiltersBtn) {
            clearFiltersBtn.addEventListener('click', () => {
                if (searchInput) searchInput.value = '';
                if (categoryFilter) categoryFilter.value = 'All';
                if (minPriceInput) minPriceInput.value = '';
                if (maxPriceInput) minPriceInput.value = '';
                document.querySelectorAll('.variant-checkbox').forEach(checkbox => checkbox.checked = false);

                if (sortFilter) sortFilter.value = '';

                const url = new URL(window.location.href);
                url.searchParams.delete('category');
                url.searchParams.delete('search');
                url.searchParams.delete('minPrice');
                url.searchParams.delete('maxPrice');
                url.searchParams.delete('sort');
                url.searchParams.delete('page');
                url.searchParams.delete('variants');
                window.history.replaceState({}, document.title, url.toString());

                window.fetchProducts({});
            });
        }

        if(clearSearchBtn) {
            clearSearchBtn.addEventListener('click', () => {
                if (searchInput) searchInput.value = '';
                window.applyProductFilters();
            });
        }
    }

    // Event listeners for login/register/newsletter forms
    const loginForm = document.getElementById('login-form');
    if (loginForm && typeof window.handleLoginFormSubmit === 'function') {
        loginForm.addEventListener('submit', window.handleLoginFormSubmit);
    } else if (loginForm) {
        console.warn('Login form found, but window.handleLoginFormSubmit is not defined.');
    }

    const registerForm = document.getElementById('register-form');
    if (registerForm && typeof window.handleRegisterFormSubmit === 'function') {
        registerForm.addEventListener('submit', window.handleRegisterFormSubmit);
    } else if (registerForm) {
        console.warn('Register form found, but window.handleRegisterFormSubmit is not defined.');
    }

    const newsletterForm = document.getElementById('newsletter-form');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', handleNewsletterSubmission);
    }

    // Interval fetching for carousels
    setInterval(() => {
        fetchTopPicksProducts();
        fetchGalleryImages();
        fetchHeroSlidesForCarousel();
        fetchPromoSlidesForCarousel();
        fetchNewArrivals();
        fetchBestSellers();
        fetchQuickDeals();
    }, 5 * 60 * 1000);

    if (productVariantModalElement) {
        // Use 'var' to prevent redeclaration error if the script is loaded multiple times
        var productVariantBsModal = new bootstrap.Modal(productVariantModalElement);
        productVariantModalElement.addEventListener('hidden.bs.modal', function () {
            console.log("Product variant modal hidden event fired. Clearing data.");
            currentProductInModal = null;
            selectedVariantsMapModal = {};
            currentCalculatedVariantDetailsModal = {
                totalAvailableStock: 0,
                combinedPriceAdjustment: 0,
                combinedImageUrl: ''
            };
            const modalVariantSelectors = document.getElementById('modalVariantsSection');
            if (modalVariantSelectors) modalVariantSelectors.innerHTML = '';
            const modalQuantityInput = document.getElementById('modalQuantityInput');
            if (modalQuantityInput) {
                modalQuantityInput.value = 1;
                updateQuantityButtonsModal(1, 0);
            }
        });
    }
});
