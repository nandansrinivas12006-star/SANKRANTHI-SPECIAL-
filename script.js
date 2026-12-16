const navToggle = document.querySelector(".nav-toggle");
const mainNav = document.querySelector(".main-nav");

navToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  navToggle.setAttribute("aria-expanded", String(isOpen));
  navToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
});

document.querySelectorAll(".main-nav a").forEach((link) => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Open menu");
  });
});

document.querySelectorAll(".product-card").forEach((card) => {
  card.dataset.selectedSize = "250g";

  card.querySelectorAll("[data-size]").forEach((sizeButton) => {
    sizeButton.addEventListener("click", () => {
      card.dataset.selectedSize = sizeButton.dataset.size;
      card.querySelectorAll("[data-size]").forEach((button) => {
        button.setAttribute("aria-pressed", String(button === sizeButton));
      });
    });
  });

  card.querySelector(".buy-btn").addEventListener("click", () => {
    const product = card.dataset.product;
    const size = card.dataset.selectedSize;
    const message = `Hi Pavitra Foods!\n\nI want to order: ${product}\nSize: ${size}\n\nPlease share the price and order details.`;
    const whatsappUrl = `https://wa.me/919741114292?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  });
});

const sections = document.querySelectorAll("main section[id]");
const navLinks = document.querySelectorAll(".main-nav a");

const updateActiveLink = () => {
  let current = "home";
  sections.forEach((section) => {
    if (window.scrollY >= section.offsetTop - 150) current = section.id;
  });
  navLinks.forEach((link) => {
    link.classList.toggle("active", link.getAttribute("href") === `#${current}`);
  });
};

window.addEventListener("scroll", updateActiveLink, { passive: true });
document.getElementById("year").textContent = new Date().getFullYear();
