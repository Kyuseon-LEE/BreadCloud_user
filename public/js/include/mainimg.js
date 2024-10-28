let currentIndex = 0;
const slides = document.querySelectorAll('.slider li');
const totalSlides = slides.length;
let isTransitioning = false;
let slideInterval;

const showSlide = (index) => {
    slides.forEach(slide => slide.classList.remove('active'));
    slides[index].classList.add('active');
};

const moveSlide = (step) => {
    if (isTransitioning) return;
    isTransitioning = true;
    currentIndex = (currentIndex + step + totalSlides) % totalSlides;
    showSlide(currentIndex);
    setTimeout(() => isTransitioning = false, 500);
};

const startAutoSlide = () => {
    slideInterval = setInterval(() => moveSlide(1), 3000);
};

const resetAutoSlide = () => {
    clearInterval(slideInterval);
    startAutoSlide();
};

document.querySelectorAll('.slider li a').forEach(anchor => {
    anchor.addEventListener('click', (event) => {
        event.preventDefault(); 
        const currentSlideLink = slides[currentIndex].querySelector('a').getAttribute('href');
        window.location.href = currentSlideLink;
    });
});

showSlide(currentIndex);
startAutoSlide();

document.querySelector('.prev').addEventListener('click', () => {
    resetAutoSlide();
    moveSlide(-1);
});

document.querySelector('.next').addEventListener('click', () => {
    resetAutoSlide();
    moveSlide(1);
});
