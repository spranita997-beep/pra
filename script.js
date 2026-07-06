document.addEventListener("DOMContentLoaded", () => {
    
    // 1. VIDEO AUTOPLAY ASSURANCE
    const video = document.getElementById("heroVideo");
    if (video) {
        video.muted = true;
        video.playsInline = true;
        video.play().catch(() => {
            document.body.addEventListener('click', () => { video.play(); }, { once: true });
        });
    }

    // 2. WORKING IMAGE SLIDERS (NEXT BUTTON ARROWS)
    const sliderArrows = document.querySelectorAll(".slide-arrow");
    sliderArrows.forEach(arrow => {
        arrow.addEventListener("click", (e) => {
            e.stopPropagation(); // Stop parent components from executing unintended triggers
            
            const mediaContainer = arrow.closest(".card-media");
            const imgElement = mediaContainer.querySelector("img");
            
            // Read data properties safely
            const images = JSON.parse(mediaContainer.getAttribute("data-images"));
            let currentIndex = parseInt(mediaContainer.getAttribute("data-index"));
            
            // Go to next index or loop back to zero
            currentIndex = (currentIndex + 1) % images.length;
            
            // Set values back to DOM element attributes
            imgElement.src = images[currentIndex];
            mediaContainer.setAttribute("data-index", currentIndex);
        });
    });

    // 3. HOME CATEGORY FILTER BUTTONS FUNCTIONALITY (FIXED FOR RECTANGLE IMAGE BUG)
    const filterButtons = document.querySelectorAll(".filter-btn");
    const allPropertyCards = document.querySelectorAll(".property-card");
    const clearBtn = document.querySelector(".clear-filter-btn");

    filterButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            const targetCategory = btn.getAttribute("data-target");

            if (targetCategory === "all") {
                allPropertyCards.forEach(card => card.style.removeProperty('display'));
                if (clearBtn) clearBtn.style.display = "none";
            } else {
                allPropertyCards.forEach(card => {
                    if (card.getAttribute("data-category") === targetCategory) {
                        card.style.removeProperty('display');
                    } else {
                        card.style.setProperty('display', 'none', 'important');
                    }
                });
                if (clearBtn) clearBtn.style.display = "inline-block";
                
                const servicesElem = document.getElementById("services");
                if (servicesElem) servicesElem.scrollIntoView({ behavior: "smooth" });
            }
        });
    });

    // ==========================================
    // 4. ATTACHED: GALLERY POPUP WITH LIGHTBOX ENLARGER
    // ==========================================
    const viewAllButtons = document.querySelectorAll(".view-all");

    viewAllButtons.forEach(btn => {
        btn.addEventListener("click", (e) => {
            e.preventDefault(); 
            e.stopPropagation(); 

            // Build the gallery modal element dynamically if it's missing from your HTML layout
            let galleryModal = document.getElementById("galleryModal");
            if (!galleryModal) {
                galleryModal = document.createElement("div");
                galleryModal.id = "galleryModal";
                galleryModal.className = "modal-overlay";
                galleryModal.innerHTML = `
                    <div class="modal-box gallery-box">
                        <button class="close-modal-btn" id="closeGallery">&times;</button>
                        <h3>Property Photo Gallery</h3>
                        <p style="font-size:0.9rem; color:var(--text-muted); margin-top:-5px;">Browse spaces (Click any image to view full screen)</p>
                        <div class="gallery-images-container"></div>
                    </div>
                `;
                document.body.appendChild(galleryModal);

                // Setup closing bindings for the overlay wrapper window instance
                galleryModal.querySelector("#closeGallery").addEventListener("click", () => galleryModal.classList.remove("active"));
                galleryModal.addEventListener("click", (event) => {
                    if (event.target === galleryModal) galleryModal.classList.remove("active");
                });
            }

            const galleryContainer = galleryModal.querySelector(".gallery-images-container");
            galleryContainer.innerHTML = ""; 

            // Gather all individual item file paths from your image slide array grids
            const verifiedSourceSet = new Set();
            const allMediaWrappers = document.querySelectorAll(".card-media, .visited-media");
            
            allMediaWrappers.forEach(wrapper => {
                const rawData = wrapper.getAttribute("data-images");
                if (rawData) {
                    try {
                        const imageArray = JSON.parse(rawData);
                        if (Array.isArray(imageArray)) imageArray.forEach(url => verifiedSourceSet.add(url));
                    } catch (err) { console.error(err); }
                }
                const fallbackImg = wrapper.querySelector("img");
                if (fallbackImg && fallbackImg.src) verifiedSourceSet.add(fallbackImg.src);
            });

            // Populate your custom popup image gallery interface 
            verifiedSourceSet.forEach(imgUrl => {
                const gridImg = document.createElement("img");
                gridImg.src = imgUrl;
                gridImg.className = "gallery-item-img";
                gridImg.alt = "Property Space";
                
                // Clicking an image launches the full-screen view lightbox effect
                gridImg.addEventListener("click", () => {
                    openSingleBigImage(imgUrl);
                });

                galleryContainer.appendChild(gridImg);
            });

            galleryModal.classList.add("active");
        });
    });

    // LIGHTBOX HELPER FUNCTION TO GENERATE LARGE TARGET VIEWS
    function openSingleBigImage(url) {
        let lightbox = document.getElementById("imageLightbox");
        
        if (!lightbox) {
            lightbox = document.createElement("div");
            lightbox.id = "imageLightbox";
            lightbox.className = "lightbox-overlay";
            lightbox.innerHTML = `
                <button class="lightbox-close">&times;</button>
                <img src="" id="lightboxTargetImg" alt="Enlarged view">
            `;
            document.body.appendChild(lightbox);

            lightbox.addEventListener("click", (e) => {
                if (e.target === lightbox || e.target.classList.contains("lightbox-close")) {
                    lightbox.classList.remove("active");
                }
            });
        }

        document.getElementById("lightboxTargetImg").src = url;
        lightbox.classList.add("active");
    }



    // ==========================================
    // 5. DETAILS MODAL & DYNAMIC RECENTLY VISITED TRACKER (NO HTML CHANGES REQUIRED)
    // ==========================================
    const modal = document.getElementById("detailsModal");
    const closeModalBtn = document.querySelector(".close-modal-btn");
    const closeDetails = document.getElementById("closeDetails");
    const detailsButtons = document.querySelectorAll(".details-btn");

    // Array to store up to 3 recently viewed items in memory
    let visitedPropertiesList = [];

    detailsButtons.forEach(btn => {
        btn.addEventListener("click", (e) => {
            if(e.target.closest('.like-btn')) return;

            const card = btn.closest(".property-card");
            if (!card) return;
            
            // 1. Extract the current property information
            const title = card.querySelector(".title-text") ? card.querySelector(".title-text").innerText : "Premium Unit";
            const price = card.querySelector(".price") ? card.querySelector(".price").innerText : "";
            const location = card.querySelector(".location") ? card.querySelector(".location").innerHTML : "";
            const cardImg = card.querySelector("img");
            const imgSrc = cardImg ? cardImg.src : "";
            const dataImages = card.querySelector(".card-media") ? card.querySelector(".card-media").getAttribute("data-images") : "[]";

            // 2. Open the standard Details Modal
            const modalTitleElem = document.getElementById("modalTitle");
            const modalPriceElem = document.getElementById("modalPrice");
            const modalLocationElem = document.getElementById("modalLocation");
            const modalImageElem = document.getElementById("modalImage"); 

            if (modalTitleElem) modalTitleElem.innerText = title;
            if (modalPriceElem) modalPriceElem.innerText = price;
            if (modalLocationElem) modalLocationElem.innerHTML = location;
            if (modalImageElem && imgSrc) modalImageElem.src = imgSrc; 

            if (modal) modal.classList.add("active");

            // =========================================================
            // MANAGE RECENTLY VISITED HISTORY GRID (DYNAMIC INJECTION)
            // =========================================================
            // Targets your existing HTML element by its class name directly
            const visitedGrid = document.querySelector(".visited-grid");
            
            if (visitedGrid) {
                const propertyItem = { title, price, location, imgSrc, dataImages };

                // Prevent the exact same card from duplicating right next to itself
                visitedPropertiesList = visitedPropertiesList.filter(item => item.title !== title);

                // Add newly viewed property to the front of our array tracker
                visitedPropertiesList.unshift(propertyItem);

                // Cap the array list limit strictly at 3 items
                if (visitedPropertiesList.length > 3) {
                    visitedPropertiesList.pop();
                }

                // Completely clear out the hardcoded default HTML placeholder cards
                visitedGrid.innerHTML = "";

                // Generate and append the 3 dynamic layout elements side by side
                visitedPropertiesList.forEach((item, index) => {
                    const cardHtml = `
                        <div class="visited-card" data-index="${index}">
                            <div class="card-badges">
                                <span class="badge status">Recently Viewed</span>
                            </div>
                            <div class="visited-media" data-images='${item.dataImages}'>
                                <img src="${item.imgSrc}" alt="${item.title}">
                            </div>
                            <div class="visited-content">
                                <p class="price">${item.price}</p>
                                <p class="title-text">${item.title}</p>
                                <p class="location">${item.location}</p>
                                <button class="details-btn-visited">View Again</button>
                            </div>
                        </div>
                    `;
                    visitedGrid.insertAdjacentHTML("beforeend", cardHtml);
                });

                // Bind modal events back onto our freshly rendered dynamic view targets
                visitedGrid.querySelectorAll(".visited-card").forEach((vCard, idx) => {
                    const dataItem = visitedPropertiesList[idx];
                    vCard.querySelector(".details-btn-visited").addEventListener("click", () => {
                        if (modalTitleElem) modalTitleElem.innerText = dataItem.title;
                        if (modalPriceElem) modalPriceElem.innerText = dataItem.price;
                        if (modalLocationElem) modalLocationElem.innerHTML = dataItem.location;
                        if (modalImageElem && dataItem.imgSrc) modalImageElem.src = dataItem.imgSrc;
                        if (modal) modal.classList.add("active");
                    });
                });
            }
        });
    });

    if (closeModalBtn) closeModalBtn.addEventListener("click", () => { if (modal) modal.classList.remove("active"); });
    if (closeDetails) closeDetails.addEventListener("click", () => { if (modal) modal.classList.remove("active"); });
    
    
    // 6. MISC BUTTON INTERACTIONS (LIKE HEARTS & UTILITY LINKS)
    document.querySelectorAll(".like-btn").forEach(button => {
        button.addEventListener("click", () => {
            const icon = button.querySelector("i");
            if (icon) {
                icon.classList.toggle("far");
                icon.classList.toggle("fas");
            }
        });
    });

    document.querySelectorAll(".book-tour-btn").forEach(link => {
        link.addEventListener("click", (e) => {
            e.preventDefault();
            if (modal) modal.classList.remove("active");
            const contactElem = document.getElementById("contact");
            if (contactElem) contactElem.scrollIntoView({ behavior: "smooth" });
        });
    });

    const contactForm = document.getElementById("contactForm");
    if (contactForm) {
        contactForm.addEventListener("submit", (e) => {
            e.preventDefault();
            sendAndAlert();
            e.target.reset();
        });
    }
});

// 7. WHATSAPP UTILITY (DYNAMIC USER FORM DATA MATCH)
function sendAndAlert() {
    const phoneNumber = "447585488405";
    
    const nameInput = document.querySelector("#contactForm input[type='text'], #contactForm .name-field");
    const emailInput = document.querySelector("#contactForm input[type='email'], #contactForm .email-field");
    const messageInput = document.querySelector("#contactForm textarea, #contactForm .message-field");

    const clientName = nameInput ? nameInput.value.trim() : "Not Provided";
    const clientEmail = emailInput ? emailInput.value.trim() : "Not Provided";
    const clientMessage = messageInput ? messageInput.value.trim() : "No message text.";

    const dynamicMessage = 
`Hello! New inquiry from Sagar Dahal's property platform:
---------------------------------------------
👤 Name: ${clientName}
✉️ Email: ${clientEmail}
💬 Message: ${clientMessage}`;
    
    const encodedMessage = encodeURIComponent(dynamicMessage);
    const whatsappUrl = `https://api.whatsapp.com/send?phone=${phoneNumber}&text=${encodedMessage}`;
    
    window.open(whatsappUrl, '_blank');
    alert("Thank you! Your details are being processed and redirected directly to our WhatsApp support link.");
}

// 8. THEME TOGGLE FUNCTIONALITY
document.addEventListener('DOMContentLoaded', () => {
    const themeToggleBtn = document.getElementById('themeToggle');
    const themeIcon = themeToggleBtn?.querySelector('i');
    const themeText = document.getElementById('themeText');
    const bodyElement = document.body;

    if (themeToggleBtn && themeIcon && themeText) {
        themeToggleBtn.addEventListener('click', () => {
            bodyElement.classList.toggle('dark-mode');
            
            if (bodyElement.classList.contains('dark-mode')) {
                themeIcon.className = 'fas fa-sun';
                themeText.textContent = 'Light Mode';
            } else {
                themeIcon.className = 'fas fa-moon';
                themeText.textContent = 'Dark Mode';
            }
        });
    }
});
// DYNAMIC HAMBURGER MENU FOR MOBILE ONLY
document.addEventListener("DOMContentLoaded", () => {
    // Find your existing main nav container (update '.nav-links' to match your actual header links class)
    const navLinks = document.querySelector(".nav-links") || document.querySelector("nav ul");
    const header = document.querySelector("header") || document.querySelector(".navbar");

    if (navLinks && header) {
        // 1. Create the Hamburger Button wrapper
        const hamburgerBtn = document.createElement("button");
        hamburgerBtn.className = "mobile-hamburger-btn";
        hamburgerBtn.setAttribute("aria-label", "Toggle navigation");
        
        // 2. Inject the 3 bars inside the button
        hamburgerBtn.innerHTML = `
            <span class="bar"></span>
            <span class="bar"></span>
            <span class="bar"></span>
        `;

        // 3. Put the button inside your header layout
        header.appendChild(hamburgerBtn);

        // 4. Handle clicks to open/close the menu
        hamburgerBtn.addEventListener("click", () => {
            hamburgerBtn.classList.toggle("is-active");
            navLinks.classList.toggle("mobile-menu-open");
        });

        // Close menu if a link inside is clicked
        navLinks.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", () => {
                hamburgerBtn.classList.remove("is-active");
                navLinks.classList.remove("mobile-menu-open");
            });
        });
    }
});




const sheetID = "1gxjH3or5_5YmvunjhC7I_kiGS7td9cnvi2FpAR7pydQ";
const url = `https://opensheet.elk.sh/${sheetID}/Form%20Responses%201`;

fetch(url)
.then(response => response.json())
.then(data => {

    let html = "";

    data.reverse().forEach(review => {


        const name = review["Customer Name"]?.trim();
    const feedback = review["Feedback"]?.trim();

    // Skip completely empty rows
    if (!name && !feedback) return;

        html += `
        <div class="feedback-card">

            <div class="client-rating">
                ⭐⭐⭐⭐⭐
            </div>

            <p class="client-quote">
                "${feedback}"
            </p>

            <div class="client-info-block">

                <div class="client-avatar">
                    ${name.charAt(0).toUpperCase()}
                </div>

                <div>
                    <h4 class="client-name">
                        ${name}
                    </h4>

                    <span class="client-tag">
                        Rental Partner Client
                    </span>
                </div>

            </div>

        </div>
        `;
    });

    document.getElementById("reviews-container").innerHTML = html;

})
.catch(error => {
    console.error(error);

    document.getElementById("reviews-container").innerHTML = `
        <div class="feedback-card">
            <p>Failed to load reviews.</p>
        </div>
    `;
});