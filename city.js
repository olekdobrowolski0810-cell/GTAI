if (typeof THREE === 'undefined') {
    document.body.innerHTML = '<h1 style="color:red;padding:40px">Blad: Twoja siec blokuje silnik Three.js</h1>';
} else {
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0b132b);
    scene.fog = new THREE.FogExp2(0x0b132b, 0.0075);

    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 600);
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    document.body.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0x4cc9f0, 0x1b263b, 0.75));
    const moonLight = new THREE.DirectionalLight(0xdbeafe, 1.1);
    moonLight.position.set(60, 120, 60);
    moonLight.castShadow = true;
    moonLight.shadow.mapSize.set(2048, 2048);
    scene.add(moonLight);

    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#1e242b'; ctx.fillRect(0, 0, 512, 512);
    ctx.fillStyle = '#333b45'; ctx.fillRect(64, 64, 384, 384);
    ctx.fillStyle = '#f1c40f';
    for (let i = 0; i < 512; i += 32) {
        ctx.fillRect(30, i, 4, 16); ctx.fillRect(478, i, 4, 16);
        ctx.fillRect(i, 30, 16, 4); ctx.fillRect(i, 478, 16, 4);
    }
    const groundTex = new THREE.CanvasTexture(c);
    groundTex.wrapS = groundTex.wrapT = THREE.RepeatWrapping;
    groundTex.repeat.set(8, 8);

    const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(320, 320),
        new THREE.MeshStandardMaterial({ map: groundTex, roughness: 0.8 })
    );
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
    scene.add(ground);

    const buildings = [];
    const bColors = [0x1b263b, 0x2b2d42, 0x1d3557, 0x22223b];
    const neonColors = [0x00f3ff, 0xff007f, 0x7209b7, 0x00ff88];

    for (let gx = -3; gx <= 3; gx++) {
        for (let gz = -3; gz <= 3; gz++) {
            if (gx === 0 && gz === 0) continue;
            const bx = gx * 40, bz = gz * 40, w = 22, depth = 22, h = 18 + Math.random() * 45;
            const mesh = new THREE.Mesh(
                new THREE.BoxGeometry(w, h, depth),
                new THREE.MeshStandardMaterial({ color: bColors[Math.floor(Math.random() * 4)], metalness: 0.6, roughness: 0.25 })
            );
            mesh.position.set(bx, h / 2, bz); mesh.castShadow = true; mesh.receiveShadow = true;
            scene.add(mesh);

            const neon = new THREE.Mesh(
                new THREE.BoxGeometry(w + 0.4, 0.8, depth + 0.4),
                new THREE.MeshBasicMaterial({ color: neonColors[Math.floor(Math.random() * 4)] })
            );
            neon.position.set(bx, h - 1.5, bz);
            scene.add(neon);
            buildings.push({ minX: bx - 12, maxX: bx + 12, minZ: bz - 12, maxZ: bz + 12 });
        }
    }

    const android = new THREE.Group();
    const metalBody = new THREE.MeshStandardMaterial({ color: 0xd8e2dc, metalness: 0.85, roughness: 0.2 });
    const darkJoint = new THREE.MeshStandardMaterial({ color: 0x1a1a2e, metalness: 0.5, roughness: 0.5 });
    const visorGlow = new THREE.MeshBasicMaterial({ color: 0x00f3ff });

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.3, 1.1, 14), metalBody);
    torso.position.y = 1.35; torso.castShadow = true;
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), visorGlow);
    core.position.set(0, 1.45, 0.28);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 16), metalBody);
    head.position.y = 2.15; head.castShadow = true;
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.09, 0.22), visorGlow);
    visor.position.set(0, 2.16, 0.2);

    function createLimb(x, y, len) {
        const pivot = new THREE.Group();
        pivot.position.set(x, y, 0);
        const mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, len, 10), darkJoint);
        mesh.position.y = -len / 2; mesh.castShadow = true;
        pivot.add(mesh);
        return pivot;
    }
    const armL = createLimb(-0.5, 1.8, 0.85), armR = createLimb(0.5, 1.8, 0.85);
    const legL = createLimb(-0.2, 0.85, 0.85), legR = createLimb(0.2, 0.85, 0.85);
    android.add(torso, core, head, visor, armL, armR, legL, legR);
    android.position.set(0, 0, 10);
    scene.add(android);

    const cars = [];
    function spawnCar(x, z, colorHex) {
        const car = new THREE.Group();
        const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.75, 4.4), new THREE.MeshStandardMaterial({ color: colorHex, metalness: 0.75, roughness: 0.2 }));
        chassis.position.y = 0.65; chassis.castShadow = true;
        const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.65, 2.2), new THREE.MeshStandardMaterial({ color: 0x111111, metalness: 0.9, roughness: 0.1 }));
        cabin.position.set(0, 1.25, -0.2);
        car.add(chassis, cabin);
        car.position.set(x, 0, z);
        scene.add(car);
        cars.push({ mesh: car, speed: 0, angle: 0 });
    }
    spawnCar(6, 6, 0xe63946);
    spawnCar(-14, 15, 0x00b4d8);
    spawnCar(20, -18, 0xf77f00);

    const npcs = [], lasers = [];
    for (let i = 0; i < 16; i++) {
        const npc = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 1.8, 10), new THREE.MeshStandardMaterial({ color: 0xffbe0b }));
        npc.position.set((Math.random() - 0.5) * 140, 0.9, (Math.random() - 0.5) * 140);
        scene.add(npc);
        npcs.push({ mesh: npc, dir: Math.random() * 6.28 });
    }

    const keys = {};
    let activeCar = null, camAngle = 0, vy = 0, runCycle = 0, money = 500, wanted = 0;

    window.addEventListener('keydown', e => {
        keys[e.code] = true;
        if (e.code === 'KeyF') {
            if (activeCar) {
                android.visible = true;
                android.position.copy(activeCar.mesh.position).add(new THREE.Vector3(2.2, 0, 0));
                activeCar = null;
                document.getElementById('mode').innerText = 'PIESZO';
            } else {
                for (let car of cars) {
                    if (android.position.distanceTo(car.mesh.position) < 4.5) {
                        activeCar = car; android.visible = false;
                        document.getElementById('mode').innerText = 'POJAZD';
                        break;
                    }
                }
            }
        }
    });
    window.addEventListener('keyup', e => keys[e.code] = false);

    window.addEventListener('mousedown', () => {
        if (activeCar) return;
        armR.rotation.x = -Math.PI / 2;
        const bolt = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), visorGlow);
        bolt.position.copy(android.position).add(new THREE.Vector3(0, 1.5, 0));
        const dir = new THREE.Vector3(Math.sin(android.rotation.y), 0, Math.cos(android.rotation.y));
        scene.add(bolt);
        lasers.push({ mesh: bolt, dir, life: 60 });
    });

    function checkHit(x, z, pad) {
        if (Math.abs(x) > 152 || Math.abs(z) > 152) return true;
        for (let b of buildings) {
            if (x > b.minX - pad && x < b.maxX + pad && z > b.minZ - pad && z < b.maxZ + pad) return true;
        }
        return false;
    }

    function addWanted() {
        money += 150; wanted = Math.min(5, wanted + 1);
        document.getElementById('money').innerText = money;
        document.getElementById('stars').innerText = '★'.repeat(wanted) + '☆'.repeat(5 - wanted);
    }

    function animate() {
        requestAnimationFrame(animate);
        if (keys['KeyQ']) camAngle += 0.035;
        if (keys['KeyE']) camAngle -= 0.035;

        let targetPos;
        if (!activeCar) {
            let mx = 0, mz = 0;
            if (keys['KeyW'] || keys['ArrowUp']) mz -= 1;
            if (keys['KeyS'] || keys['ArrowDown']) mz += 1;
            if (keys['KeyA'] || keys['ArrowLeft']) mx -= 1;
            if (keys['KeyD'] || keys['ArrowRight']) mx += 1;

            if (mx !== 0 || mz !== 0) {
                const angle = Math.atan2(mx, mz) + camAngle;
                android.rotation.y = angle;
                const nx = android.position.x + Math.sin(angle) * 0.22;
                const nz = android.position.z + Math.cos(angle) * 0.22;
                if (!checkHit(nx, android.position.z, 0.5)) android.position.x = nx;
                if (!checkHit(android.position.x, nz, 0.5)) android.position.z = nz;

                runCycle += 0.22;
                legL.rotation.x = Math.sin(runCycle) * 0.85; legR.rotation.x = -Math.sin(runCycle) * 0.85;
                armL.rotation.x = -Math.sin(runCycle) * 0.75; armR.rotation.x = Math.sin(runCycle) * 0.75;
            } else {
                legL.rotation.x *= 0.85; legR.rotation.x *= 0.85;
                armL.rotation.x *= 0.85; armR.rotation.x *= 0.85;
            }

            if (keys['Space'] && android.position.y <= 0.01) vy = 0.26;
            android.position.y += vy;
            if (android.position.y > 0) vy -= 0.014; else { android.position.y = 0; vy = 0; }

            const near = cars.some(car => android.position.distanceTo(car.mesh.position) < 4.5);
            document.getElementById('prompt').style.opacity = near ? 1 : 0;
            targetPos = android.position;
        } else {
            document.getElementById('prompt').style.opacity = 0;
            if (keys['KeyW'] || keys['ArrowUp']) activeCar.speed = Math.min(0.85, activeCar.speed + 0.025);
            else if (keys['KeyS'] || keys['ArrowDown']) activeCar.speed = Math.max(-0.35, activeCar.speed - 0.025);
            else activeCar.speed *= 0.96;

            if (keys['Space']) activeCar.speed *= 0.88;
            if (Math.abs(activeCar.speed) > 0.02) {
                const turn = (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0) - (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0);
                activeCar.angle += turn * 0.045 * Math.sign(activeCar.speed);
            }
activeCar.mesh.rotation.y = activeCar.angle;
const nx = activeCar.mesh.position.x + Math.sin(activeCar.angle) * activeCar.speed;
const nz = activeCar.mesh.position.z + Math.cos(activeCar.angle) * activeCar.speed;
if (!checkHit(nx, nz, 1.5)) activeCar.mesh.position.set(nx, 0, nz);
else activeCar.speed = -activeCar.speed * 0.4;
android.position.copy(activeCar.mesh.position);
targetPos = activeCar.mesh.position;
}
for (let i = npcs.length - 1; i >= 0; i--) {
const n = npcs[i];
n.mesh.position.x += Math.sin(n.dir) * 0.04; n.mesh.position.z += Math.cos(n.dir) * 0.04;
if (checkHit(n.mesh.position.x, n.mesh.position.z, 0.2)) n.dir += Math.PI;
if (activeCar && Math.abs(activeCar.speed) > 0.25 && n.mesh.position.distanceTo(activeCar.mesh.position) < 2.6) {
scene.remove(n.mesh); npcs.splice(i, 1); addWanted();
}
}
for (let i = lasers.length - 1; i >= 0; i--) {
const l = lasers[i];
l.mesh.position.addScaledVector(l.dir, 1.1); l.life--;
for (let j = npcs.length - 1; j >= 0; j--) {
if (l.mesh.position.distanceTo(npcs[j].mesh.position) < 1.3) {
scene.remove(npcs[j].mesh); npcs.splice(j, 1); l.life = 0; addWanted(); break;
}
}
if (l.life <= 0) { scene.remove(l.mesh); lasers.splice(i, 1); }
}
const distCam = activeCar ? 13 : 9, heightCam = activeCar ? 6 : 4.8;
camera.position.lerp(new THREE.Vector3(targetPos.x + Math.sin(camAngle) * distCam, targetPos.y + heightCam, targetPos.z + Math.cos(camAngle) * distCam), 0.12);
camera.lookAt(targetPos.x, targetPos.y + 1.5, targetPos.z);
renderer.render(scene, camera);
}
window.addEventListener('resize', () => {
camera.aspect = window.innerWidth / window.innerHeight;
camera.updateProjectionMatrix();
renderer.setSize(window.innerWidth, window.innerHeight);
});
animate();
}
