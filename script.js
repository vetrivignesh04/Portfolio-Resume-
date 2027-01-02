// Animated particle background + certificate detail popups.
const canvas = document.getElementById("particles");
const ctx = canvas.getContext("2d");
let particles = [];
let width = 0, height = 0, animationFrame;

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth; height = window.innerHeight;
  canvas.width = width * dpr; canvas.height = height * dpr;
  canvas.style.width = `${width}px`; canvas.style.height = `${height}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const count = Math.min(75, Math.floor(width / 18));
  particles = Array.from({length: count}, () => ({
    x: Math.random() * width, y: Math.random() * height,
    vx: (Math.random() - .5) * .32, vy: (Math.random() - .5) * .32,
    r: Math.random() * 1.6 + .5
  }));
}
function animate() {
  ctx.clearRect(0, 0, width, height);
  particles.forEach((p, i) => {
    p.x += p.vx; p.y += p.vy;
    if (p.x < 0 || p.x > width) p.vx *= -1;
    if (p.y < 0 || p.y > height) p.vy *= -1;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(116, 190, 255, .62)"; ctx.fill();
    for (let j = i + 1; j < particles.length; j++) {
      const q = particles[j], dx = p.x - q.x, dy = p.y - q.y;
      const distance = Math.hypot(dx, dy);
      if (distance < 105) {
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y);
        ctx.strokeStyle = `rgba(105, 165, 235, ${.11 * (1 - distance / 105)})`;
        ctx.lineWidth = .7; ctx.stroke();
      }
    }
  });
  animationFrame = requestAnimationFrame(animate);
}
resizeCanvas();
if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) animate();
window.addEventListener("resize", resizeCanvas);

// Certificate tiles open an editable detail panel. Add the matching PDF/image
// to assets/certificates and update data-file in index.html if needed.
const modal = document.getElementById("certificate-modal");
const modalTitle = document.getElementById("modal-title");
const modalDetail = document.getElementById("modal-detail");
const modalFile = document.getElementById("modal-file");
document.querySelectorAll(".certificate-tile").forEach(tile => {
  tile.addEventListener("click", () => {
    modalTitle.textContent = tile.dataset.title;
    modalDetail.textContent = tile.dataset.detail;
    modalFile.href = tile.dataset.file;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
  });
});
function closeModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
}
document.querySelector(".modal-close").addEventListener("click", closeModal);
modal.addEventListener("click", event => { if (event.target === modal) closeModal(); });
document.addEventListener("keydown", event => { if (event.key === "Escape") closeModal(); });
document.getElementById("year").textContent = new Date().getFullYear();

// CERTIFICATE IMAGE VIEWER

const certificateBoxes = document.getElementById("certificateBoxes");
const certificateViewer = document.getElementById("certificateViewer");
const fullCertificate = document.getElementById("fullCertificate");
const certificateName = document.getElementById("certificateName");
const closeCertificate = document.getElementById("closeCertificate");

let draggedCertificate = null;

// Duplicate certificates once for seamless continuous looping
certificateBoxes.innerHTML += certificateBoxes.innerHTML;

// Open certificate when clicked
certificateBoxes.querySelectorAll(".certificate-box").forEach(box => {

    box.addEventListener("click", () => {

        if (box.classList.contains("dragging")) return;

        const image = box.querySelector("img");

        fullCertificate.src = image.src;
        certificateName.textContent =
            image.alt || box.querySelector("span").textContent;

        certificateViewer.classList.add("active");
    });

    // Drag start
    box.addEventListener("dragstart", () => {
        draggedCertificate = box;
        box.classList.add("dragging");
    });

    // Drag end
    box.addEventListener("dragend", () => {
        box.classList.remove("dragging");
        draggedCertificate = null;
    });

});

// Rearrange boxes when dropped
certificateBoxes.addEventListener("dragover", event => {

    event.preventDefault();

    const afterElement = getDragAfterElement(
        certificateBoxes,
        event.clientX
    );

    if (!draggedCertificate) return;

    if (afterElement == null) {
        certificateBoxes.appendChild(draggedCertificate);
    } else {
        certificateBoxes.insertBefore(
            draggedCertificate,
            afterElement
        );
    }
});

function getDragAfterElement(container, x) {

    const elements = [
        ...container.querySelectorAll(
            ".certificate-box:not(.dragging)"
        )
    ];

    return elements.reduce((closest, child) => {

        const box = child.getBoundingClientRect();
        const offset = x - box.left - box.width / 2;

        if (offset < 0 && offset > closest.offset) {
            return {
                offset: offset,
                element: child
            };
        }

        return closest;

    }, {
        offset: Number.NEGATIVE_INFINITY,
        element: null
    }).element;
}

// Close viewer
closeCertificate.addEventListener("click", () => {
    certificateViewer.classList.remove("active");
    fullCertificate.src = "";
});

// Close when clicking outside image
certificateViewer.addEventListener("click", event => {
    if (event.target === certificateViewer) {
        certificateViewer.classList.remove("active");
        fullCertificate.src = "";
    }
});

// Close with Escape key
document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        certificateViewer.classList.remove("active");
        fullCertificate.src = "";
    }
});