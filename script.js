const canvas = document.querySelector("#starfield");
const ctx = canvas.getContext("2d");
const sparkButton = document.querySelector("#sparkButton");
const wishButton = document.querySelector("#wishButton");
const wishText = document.querySelector("#wishText");
const starNote = document.querySelector("#starNote");

const wishes = [
  "I wish for every version of tomorrow to find me loving you, Zahra.",
  "I wish for your heart to feel safe, cherished, and endlessly chosen.",
  "I wish for us to keep collecting soft mornings and golden nights.",
  "I wish to be the person who makes your world feel lighter.",
  "I wish for our love to keep growing with patience, joy, and wonder.",
  "I wish for a lifetime of ordinary days made beautiful because they are ours."
];

let stars = [];
let pointer = { x: 0, y: 0, active: false };

function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  canvas.style.width = `${window.innerWidth}px`;
  canvas.style.height = `${window.innerHeight}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const count = Math.min(170, Math.floor((window.innerWidth * window.innerHeight) / 7200));
  stars = Array.from({ length: count }, () => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    r: Math.random() * 1.8 + 0.35,
    a: Math.random() * 0.7 + 0.25,
    vx: (Math.random() - 0.5) * 0.18,
    vy: (Math.random() - 0.5) * 0.18
  }));
}

function drawStarfield() {
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

  const gradient = ctx.createRadialGradient(
    window.innerWidth * 0.5,
    window.innerHeight * 0.38,
    0,
    window.innerWidth * 0.5,
    window.innerHeight * 0.38,
    window.innerWidth * 0.72
  );
  gradient.addColorStop(0, "rgba(255, 111, 174, 0.09)");
  gradient.addColorStop(0.55, "rgba(10, 14, 36, 0.28)");
  gradient.addColorStop(1, "rgba(2, 4, 12, 0.84)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);

  stars.forEach((star, index) => {
    star.x += star.vx;
    star.y += star.vy;

    if (star.x < -10) star.x = window.innerWidth + 10;
    if (star.x > window.innerWidth + 10) star.x = -10;
    if (star.y < -10) star.y = window.innerHeight + 10;
    if (star.y > window.innerHeight + 10) star.y = -10;

    if (pointer.active) {
      const dx = pointer.x - star.x;
      const dy = pointer.y - star.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 130) {
        star.x -= dx * 0.0008;
        star.y -= dy * 0.0008;
      }
    }

    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 250, 221, ${star.a})`;
    ctx.shadowColor = index % 5 === 0 ? "#ffb8d4" : "#ffffff";
    ctx.shadowBlur = index % 5 === 0 ? 16 : 8;
    ctx.fill();
  });

  ctx.shadowBlur = 0;
  for (let i = 0; i < stars.length; i += 1) {
    for (let j = i + 1; j < stars.length; j += 1) {
      const a = stars[i];
      const b = stars[j];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (dist < 82) {
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = `rgba(255, 184, 212, ${0.12 * (1 - dist / 82)})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }
  }

  requestAnimationFrame(drawStarfield);
}

function makeSparkBurst() {
  const amount = 34;
  for (let i = 0; i < amount; i += 1) {
    const spark = document.createElement("span");
    const angle = (Math.PI * 2 * i) / amount;
    const distance = 80 + Math.random() * 150;
    spark.className = "spark";
    spark.style.left = `${window.innerWidth / 2}px`;
    spark.style.top = `${window.innerHeight * 0.42}px`;
    spark.style.setProperty("--x", `${Math.cos(angle) * distance}px`);
    spark.style.setProperty("--y", `${Math.sin(angle) * distance}px`);
    document.body.appendChild(spark);
    spark.addEventListener("animationend", () => spark.remove());
  }
}

function revealOnScroll() {
  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
        }
      });
    },
    { threshold: 0.18 }
  );

  document.querySelectorAll(".reveal").forEach(element => observer.observe(element));
}

document.addEventListener("pointermove", event => {
  pointer = { x: event.clientX, y: event.clientY, active: true };
});

document.addEventListener("pointerleave", () => {
  pointer.active = false;
});

sparkButton.addEventListener("click", makeSparkBurst);

wishButton.addEventListener("click", () => {
  const current = wishText.textContent;
  const next = wishes.find(wish => wish !== current) || wishes[0];
  wishText.textContent = next;
  makeSparkBurst();
});

document.querySelectorAll(".star-point").forEach(point => {
  const revealNote = () => {
    starNote.textContent = point.dataset.note;
  };

  point.addEventListener("click", revealNote);
  point.addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      revealNote();
    }
  });
});

document.querySelectorAll(".reason-chip").forEach(chip => {
  chip.addEventListener("click", () => {
    chip.classList.toggle("active");
  });
});

resizeCanvas();
revealOnScroll();
drawStarfield();

window.addEventListener("resize", resizeCanvas);
