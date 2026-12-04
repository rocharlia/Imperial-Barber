const header = document.getElementById("header");

window.addEventListener("scroll", function () {
    header.classList.toggle("scrolled", window.scrollY > 50);
});

document.querySelectorAll(".link-inativo").forEach(link => {
    link.addEventListener("click", event => event.preventDefault());
});