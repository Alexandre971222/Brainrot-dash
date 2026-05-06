const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

let taprisOffset = 0;
let gameOver = false;

let brins = [];
function genererBrins() {
    brins = [];
    for (let i = 0; i < 8; i++) {
        brins.push({
            x: Math.random() * 700 + 50,
            y: Math.random() * 500 + 50,
            collected: false
        });
    }
}
genererBrins();

const joueurs = [
    { x: 200, y: 300, couleur: '#00b4d8', nom: 'J1', brins: 0, dx: 0, dy: 0 },
    { x: 600, y: 300, couleur: '#ff6b6b', nom: 'J2', brins: 0, dx: 0, dy: 0 }
];

const touches = {};
document.addEventListener('keydown', e => touches[e.key] = true);
document.addEventListener('keyup', e => touches[e.key] = false);

function gererMouvement() {
    joueurs[0].dx = 0; joueurs[0].dy = 0;
    if (touches['z']) joueurs[0].dy = -3;
    if (touches['s']) joueurs[0].dy = 3;
    if (touches['q']) joueurs[0].dx = -3;
    if (touches['d']) joueurs[0].dx = 3;

    joueurs[1].dx = 0; joueurs[1].dy = 0;
    if (touches['ArrowUp']) joueurs[1].dy = -3;
    if (touches['ArrowDown']) joueurs[1].dy = 3;
    if (touches['ArrowLeft']) joueurs[1].dx = -3;
    if (touches['ArrowRight']) joueurs[1].dx = 3;

    joueurs.forEach(j => {
        j.x = Math.max(20, Math.min(780, j.x + j.dx));
        j.y = Math.max(20, Math.min(580, j.y + j.dy));
    });
}

function ramasserBrins() {
    joueurs.forEach(j => {
        brins.forEach(b => {
            if (!b.collected) {
                const dist = Math.hypot(j.x - b.x, j.y - b.y);
                if (dist < 25) {
                    b.collected = true;
                    j.brins++;
                }
            }
        });
    });
}

function volerBrins() {
    if (touches['f']) {
        const dist = Math.hypot(joueurs[0].x - joueurs[1].x, joueurs[0].y - joueurs[1].y);
        if (dist < 50 && joueurs[1].brins > 0) {
            joueurs[1].brins--;
            joueurs[0].brins++;
            touches['f'] = false;
        }
    }
    if (touches['l']) {
        const dist = Math.hypot(joueurs[1].x - joueurs[0].x, joueurs[1].y - joueurs[0].y);
        if (dist < 50 && joueurs[0].brins > 0) {
            joueurs[0].brins--;
            joueurs[1].brins++;
            touches['l'] = false;
        }
    }
}

function verifierFinPartie() {
    const tousCollectes = brins.every(b => b.collected);
    if (tousCollectes) {
        gameOver = true;
    }
}

function afficherFinPartie() {
    // Fond semi-transparent
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(0, 0, 800, 600);

    // Titre
    ctx.fillStyle = '#e94560';
    ctx.font = 'bold 50px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('🎮 FIN DE PARTIE !', 400, 180);

    // Scores
    ctx.font = 'bold 30px Arial';
    ctx.fillStyle = '#00b4d8';
    ctx.fillText(`🔵 Joueur 1 : ${joueurs[0].brins} brins`, 400, 260);
    ctx.fillStyle = '#ff6b6b';
    ctx.fillText(`🔴 Joueur 2 : ${joueurs[1].brins} brins`, 400, 310);

    // Gagnant
    ctx.font = 'bold 35px Arial';
    ctx.fillStyle = 'gold';
    if (joueurs[0].brins > joueurs[1].brins) {
        ctx.fillText('🏆 Joueur 1 gagne !', 400, 390);
    } else if (joueurs[1].brins > joueurs[0].brins) {
        ctx.fillText('🏆 Joueur 2 gagne !', 400, 390);
    } else {
        ctx.fillText('🤝 Égalité !', 400, 390);
    }

    // Bouton rejouer
    ctx.fillStyle = '#e94560';
    ctx.roundRect(300, 440, 200, 60, 10);
    ctx.fill();
    ctx.fillStyle = 'white';
    ctx.font = 'bold 25px Arial';
    ctx.fillText('🔄 Rejouer', 400, 480);
}

// Clic pour rejouer
canvas.addEventListener('click', (e) => {
    if (gameOver) {
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        if (x > 300 && x < 500 && y > 440 && y < 500) {
            // Reset
            gameOver = false;
            joueurs[0].brins = 0; joueurs[0].x = 200; joueurs[0].y = 300;
            joueurs[1].brins = 0; joueurs[1].x = 600; joueurs[1].y = 300;
            genererBrins();
        }
    }
});

function dessiner() {
    ctx.fillStyle = '#2d2d2d';
    ctx.fillRect(0, 0, 800, 600);

    taprisOffset = (taprisOffset + 2) % 60;
    ctx.strokeStyle = '#444';
    ctx.lineWidth = 2;
    for (let x = -60 + taprisOffset; x < 800; x += 60) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 600);
        ctx.stroke();
    }

    brins.forEach(b => {
        if (!b.collected) {
            ctx.font = '20px Arial';
            ctx.fillText('✨', b.x - 10, b.y + 8);
        }
    });

    joueurs.forEach(j => {
        ctx.fillStyle = j.couleur;
        ctx.beginPath();
        ctx.arc(j.x, j.y, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'white';
        ctx.font = 'bold 12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(j.nom, j.x, j.y + 5);
    });

    document.getElementById('score1').textContent = `Joueur 1 : ${joueurs[0].brins} brins`;
    document.getElementById('score2').textContent = `Joueur 2 : ${joueurs[1].brins} brins`;
}

function boucleJeu() {
    if (!gameOver) {
        gererMouvement();
        ramasserBrins();
        volerBrins();
        verifierFinPartie();
        dessiner();
    } else {
        dessiner();
        afficherFinPartie();
    }
    requestAnimationFrame(boucleJeu);
}

boucleJeu();
document.addEventListener('keydown', e => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
    }
});