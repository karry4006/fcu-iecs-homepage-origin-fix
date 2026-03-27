let swiper = null;
const SWIPER_CDN = "https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.js";
const SWIPER_CSS_CDN = "https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.css";

function loadSwiperStyle() {
    const existing = document.querySelector('link[data-swiper-cdn="true"]');
    if (existing) {
        if (existing.sheet) {
            return Promise.resolve();
        }

        return new Promise((resolve, reject) => {
            existing.addEventListener('load', resolve, { once: true });
            existing.addEventListener('error', reject, { once: true });
        });
    }

    return new Promise((resolve, reject) => {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = SWIPER_CSS_CDN;
        link.dataset.swiperCdn = 'true';
        link.addEventListener('load', resolve, { once: true });
        link.addEventListener('error', reject, { once: true });
        document.head.appendChild(link);
    });
}

function loadSwiperScript() {
    if (window.Swiper) {
        return Promise.resolve();
    }

    const existing = document.querySelector('script[data-swiper-cdn="true"]');
    if (existing) {
        return new Promise((resolve, reject) => {
            existing.addEventListener('load', resolve, { once: true });
            existing.addEventListener('error', reject, { once: true });
        });
    }

    return new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = SWIPER_CDN;
        script.defer = true;
        script.dataset.swiperCdn = 'true';
        script.addEventListener('load', resolve, { once: true });
        script.addEventListener('error', reject, { once: true });
        document.body.appendChild(script);
    });
}

function createSwiper() {
    if (swiper || !document.querySelector('.mySwiper') || !window.Swiper) {
        return;
    }

    swiper = new Swiper('.mySwiper', {
        spaceBetween: 10,
        slidesPerView: 1,
        loop: true,
        breakpoints: {
            768: {
                slidesPerView: 2,
            },
            1200: {
                slidesPerView: 3,
            },
        },
        autoplay: {
            delay: 2000,
            pauseOnMouseEnter: true,
        },
        navigation: {
            nextEl: '.swiper-button-next',
            prevEl: '.swiper-button-prev',
        },
    });
}

function initSwiperWhenNeeded() {
    const swiperRoot = document.querySelector('.mySwiper');
    if (!swiperRoot) {
        return;
    }

    const boot = () => {
        Promise.all([loadSwiperStyle(), loadSwiperScript()]).then(() => {
            createSwiper();
        }).catch(() => {
            // Silently fail to avoid breaking the rest of page interactions.
        });
    };

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries, currentObserver) => {
            if (entries.some((entry) => entry.isIntersecting)) {
                currentObserver.disconnect();
                boot();
            }
        }, { rootMargin: '300px 0px' });
        observer.observe(swiperRoot);
        return;
    }

    boot();
}

initSwiperWhenNeeded();

document.querySelectorAll('.index-video').forEach(element => {
    element.addEventListener('click', () => {
        swiper?.autoplay?.stop();
        let url = element.dataset.url;
        url = url.split('v=')[1];
        document.querySelector('#modalForVideo .modal-content').innerHTML = `<iframe src="https://www.youtube.com/embed/${url}?autoplay=1" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`;
    });
});

document.querySelector('#modalForVideo').addEventListener('hide.bs.modal', () => {
    document.querySelector('#modalForVideo .modal-content').innerHTML = '';
    swiper?.autoplay?.start();
});

function syncCarouselLinkFocusability() {
    const anchors = document.querySelectorAll('#carousel .carousel-inner > a');
    if (!anchors.length) {
        return;
    }

    anchors.forEach((anchor) => {
        anchor.tabIndex = -1;
        anchor.setAttribute('aria-hidden', 'true');

        const img = anchor.querySelector('img');
        const label = img && img.alt ? img.alt.trim() : '';
        if (label && !anchor.getAttribute('aria-label')) {
            anchor.setAttribute('aria-label', label);
        }
    });

    const activeItem = document.querySelector('#carousel .carousel-item.active');
    const activeAnchor = activeItem ? activeItem.closest('a') : null;
    if (activeAnchor) {
        activeAnchor.tabIndex = 0;
        activeAnchor.setAttribute('aria-hidden', 'false');
    }
}

const carouselElement = document.querySelector('#carousel');
if (carouselElement) {
    syncCarouselLinkFocusability();
    carouselElement.addEventListener('slid.bs.carousel', syncCarouselLinkFocusability);
}

window.addEventListener('load', () => {
    let index_about = document.querySelector('.index-about-background');
    if (!index_about || !index_about.dataset.bgimg) {
        return;
    }

    let bgimg = index_about.dataset.bgimg;
    index_about.style.backgroundImage = `url(${location.origin + bgimg})`;
});
