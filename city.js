Engine3D.init('game');

const MAP_LIMIT = 1400;
let money = 500, wanted = 0, runCycle = 0;
const player = { x: 0, y: 0, angle: 0, hp: 100, inCar: null };

const buildings = new Set();
const neonColors = new Map([[0, '#00f3ff'], [1, '#ff007f'], [2, '#7209b7'], [3, '#00ff88']]);

for (let gx = -3; gx <= 3; gx++) {
    for (let gz = -3; gz <= 3; gz++) {
        if (gx === 0 && gz === 0) continue;
        buildings.add({
            x: gx * 360 - 110,
            y: gz * 360 - 110,
            w: 220,
            d: 220,
            h: 150 + Math.random() * 160,
            neon: neonColors.get(Math.floor(Math.random() * 4))
        });
    }
}

const cars = new Set();
cars.add({ x: 120, y: 60, angle: 0, speed: 0, color: '#e63946', w: 36, l: 72 });
cars.add({ x: -160, y: 120, angle: 1.5, speed: 0, color: '#00b4d8', w: 36, l: 72 });
cars.add({ x: 200, y: -220, angle: 3.1, speed: 0, color: '#f77f00', w: 36, l: 72 });
cars.add({ x: -240, y: -180, angle: 0.8, speed: 0, color: '#9b5de5', w: 36, l: 72 });

const npcs = new Set();
for (let i = 0; i < 25; i++) {
    npcs.add({ x: (Math.random() - 0.5) * 2000, y: (Math.random() - 0.5) * 2000, dir: Math.random() * 6.28 });
}

const lasers = new Set();
const keys = new Set();
let mouse = { x: Engine3D.W / 2, y: Engine3D.H / 2 };

window.addEventListener('keydown', e => {
    keys.add(e.code);
    if (e.code === 'KeyF') toggleCar();
    if (e.code === 'Space' && !player.inCar) shoot();
});
window.addEventListener('keyup', e => keys.delete(e.code));
window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
window.addEventListener('mousedown', () => { if (!player.inCar) shoot(); });

function toggleCar() {
    if (player.inCar) {
        player.x = player.inCar.x + Math.cos(player.inCar.angle + 1.57) * 45;
        player.y = player.inCar.y + Math.sin(player.inCar.angle + 1.57) * 45;
        player.inCar = null;
        document.getElementById('mode').innerText = 'PIESZO';
    } else {
        for (const c of cars) {
            if (Math.hypot(player.x - c.x, player.y - c.y) < 75) {
                player.inCar = c;
                document.getElementById('mode').innerText = 'POJAZD';
                break;
            }
        }
    }
}

function shoot() {
    lasers.add({
        x: player.x + Math.cos(player.angle) * 20,
        y: player.y + Math.sin(player.angle) * 20,
        vx: Math.cos(player.angle) * 18,
        vy: Math.sin(player.angle) * 18,
        life: 45
    });
}

function checkWall(x, y, pad) {
    if (Math.abs(x) > MAP_LIMIT || Math.abs(y) > MAP_LIMIT) return true;
    for (const b of buildings) {
        if (x > b.x - pad && x < b.x + b.w + pad && y > b.y - pad && y < b.y + b.d + pad) return true;
    }
    return false;
}

function addScore() {
    money += 150;
    wanted = Math.min(5, wanted + 1);
    document.getElementById('money').innerText = money;
    document.getElementById('stars').innerText = '★'.repeat(wanted) + '☆'.repeat(5 - wanted);
}

function update() {
    if (!player.inCar) {
        let dx = 0, dy = 0;
        if (keys.has('KeyW') || keys.has('ArrowUp']) dy -= 1;
        if (keys.has('KeyS') || keys.has('ArrowDown']) dy += 1;
        if (keys.has('KeyA'] || keys.has('ArrowLeft']) dx -= 1;
        if (keys.has('KeyD'] || keys.has('ArrowRight']) dx += 1;

        player.angle = Math.atan2(mouse.y - Engine3D.H / 2, mouse.x - Engine3D.W / 2);

        if (dx !== 0 || dy !== 0) {
            const len = Math.hypot(dx, dy);
            const nx = player.x + (dx / len) * 4.5;
            const ny = player.y + (dy / len) * 4.5;
            if (!checkWall(nx, player.y, 14)) player.x = nx;
            if (!checkWall(player.x, ny, 14)) player.y = ny;
            runCycle += 0.25;
        } else {
            runCycle = 0;
        }
        let near = false;
        cars.forEach(c => { if (Math.hypot(player.x - c.x, player.y - c.y) < 75) near = true; });
        document.getElementById('prompt').style.opacity = near ? 1 : 0;
    } else {
        document.getElementById('prompt').style.opacity = 0;
        const c = player.inCar;
        if (keys.has('KeyW') || keys.has('ArrowUp')) c.speed = Math.min(14, c.speed + 0.4);
        else if (keys.has('KeyS') || keys.has('ArrowDown')) c.speed = Math.max(-6, c.speed - 0.4);
        else c.speed *= 0.95;

        if (Math.abs(c.speed) > 0.3) {
            const turn = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
            c.angle += turn * 0.055 * Math.sign(c.speed);
        }
        const nx = c.x + Math.cos(c.angle) * c.speed;
        const ny = c.y + Math.sin(c.angle) * c.speed;
        if (!checkWall(nx, ny, 24)) { c.x = nx; c.y = ny; }
        else c.speed = -c.speed * 0.4;
        player.x = c.x; player.y = c.y;
    }

    npcs.forEach(n => {
        n.x += Math.cos(n.dir) * 1.2;
        n.y += Math.sin(n.dir) * 1.2;
        if (checkWall(n.x, n.y, 10)) n.dir += Math.PI;
        if (player.inCar && Math.abs(player.inCar.speed) > 4 && Math.hypot(n.x - player.x, n.y - player.y) < 38) {
            npcs.delete(n);
            addScore();
        }
    });

    lasers.forEach(l => {
        l.x += l.vx;
        l.y += l.vy;
        l.life--;
        npcs.forEach(n => {
            if (Math.hypot(l.x - n.x, l.y - n.y) < 20) {
                npcs.delete(n);
                l.life = 0;
                addScore();
            }
        });
        if (l.life <= 0 || checkWall(l.x, l.y, 2)) lasers.delete(l);
    });
}

function draw() {
    const ctx = Engine3D.ctx;
    ctx.fillStyle = '#141923';
    ctx.fillRect(0, 0, Engine3D.W, Engine3D.H);

    ctx.save();
    ctx.translate(-(player.x - Engine3D.W / 2), -(player.y - Engine3D.H / 2));

    ctx.strokeStyle = '#252e3f'; ctx.lineWidth = 40;
    for (let g = -1440; g <= 1440; g += 360) {
        ctx.beginPath(); ctx.moveTo(g, -1500); ctx.lineTo(g, 1500); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-1500, g); ctx.lineTo(1500, g); ctx.stroke();
    }

    npcs.forEach(n => {
        ctx.fillStyle = '#ffbe0b';
        ctx.beginPath(); ctx.arc(n.x, n.y, 10, 0, 6.28); ctx.fill();
    });

    cars.forEach(c => Engine3D.drawCar3D(c));
    if (!player.inCar) Engine3D.drawAndroid3D(player, runCycle);

    ctx.fillStyle = '#00f3ff';
    lasers.forEach(l => { ctx.beginPath(); ctx.arc(l.x, l.y, 5, 0, 6.28); ctx.fill(); });

    buildings.forEach(b => Engine3D.drawBuilding3D(b, player.x, player.y));

    ctx.restore();
}

function loop() { update(); draw(); requestAnimationFrame(loop); }
loop();
