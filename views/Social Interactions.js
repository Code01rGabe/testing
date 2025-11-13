// Smooth scroll to sections
document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const target = document.querySelector(btn.dataset.target);
    target.scrollIntoView({ behavior: 'smooth' });
    
    // Pulse animation
    target.classList.add('pulse');
    setTimeout(() => target.classList.remove('pulse'), 1000);
  });
});

// Dynamic gallery loader
const artGrid = document.querySelector('.art-grid');
const sampleArt = [
  { emoji: "🖼️", title: "Digital Painting" },
  { emoji: "📸", title: "Photography" }
];

sampleArt.forEach(art => {
  const artCard = document.createElement('div');
  artCard.className = 'art-card';
  artCard.innerHTML = `
    <div class="art-emoji">${art.emoji}</div>
    <h3>${art.title}</h3>
  `;
  artGrid.appendChild(artCard);
});

document.querySelectorAll('button').forEach(btn => {
  btn.addEventListener('click', (e) => party.confetti(e.target));
});