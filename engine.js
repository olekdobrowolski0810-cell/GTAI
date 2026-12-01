// Wbudowany lokalny silnik graficzny 3D (Zero zewnętrznych zależności)
const Engine3D = {
    canvas: null,
    ctx: null,
    W: 0,
    H: 0,

    init: function(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.resize();
        window.addEventListener('resize', () => this.resize());
    },

    resize: function() {
        this.W = this.canvas.width = window.innerWidth;
        this.H = this.canvas.height = window.innerHeight;
    },

    // Rysowanie bryły 3D (wieżowca) z perspektywą i oświetleniem ścian
    drawBuilding3D: function(b, camX, camY) {
        const ctx = this.ctx;
        const cx = b.x + b.w / 2;
        const cy = b.y + b.d / 2;
        const roofX = b.x + (cx - camX) * (b.h / 1000);
        const roofY = b.y + (cy - camY) * (b.h / 1000);

        // Ściana północna i południowa (cieniowanie 3D)
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.moveTo(b.x, b.y); ctx.lineTo(roofX, roofY);
        ctx.lineTo(roofX + b.w, roofY); ctx.lineTo(b.x + b.w, b.y);
        ctx.fill();

        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.moveTo(b.x, b.y + b.d); ctx.lineTo(roofX, roofY + b.d);
        ctx.lineTo(roofX + b.w, roofY + b.d); ctx.lineTo(b.x + b.w, b.y + b.d);
        ctx.fill();

        // Ściana zachodnia i wschodnia
        ctx.fillStyle = '#162032';
        ctx.beginPath();
        ctx.moveTo(b.x, b.y); ctx.lineTo(roofX, roofY);
        ctx.lineTo(roofX, roofY + b.d); ctx.lineTo(b.x, b.y + b.d);
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(b.x + b.w, b.y); ctx.lineTo(roofX + b.w, roofY);
        ctx.lineTo(roofX + b.w, roofY + b.d); ctx.lineTo(b.x + b.w, b.y + b.d);
        ctx.fill();

        // Dach z neonową obwódką
        ctx.fillStyle = '#26334a';
        ctx.fillRect(roofX, roofY, b.w, b.d);
        ctx.strokeStyle = b.neon;
        ctx.lineWidth = 3;
        ctx.strokeRect(roofX, roofY, b.w, b.d);
    },

    // Rysowanie modelu 3D pojazdu z reflektorami
    drawCar3D: function(c) {
        const ctx = this.ctx;
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.angle);

        ctx.fillStyle = 'rgba(0,0,0,0.55)';
        ctx.fillRect(-c.l / 2 + 7, -c.w / 2 + 7, c.l, c.w);

        ctx.fillStyle = c.color;
        ctx.fillRect(-c.l / 2, -c.w / 2, c.l, c.w);

        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-c.l / 4, -c.w / 2 + 4, c.l / 2, c.w - 8);

        // Światła LED przednie i tylne
        ctx.fillStyle = '#00f3ff';
        ctx.fillRect(c.l / 2 - 3, -c.w / 2 + 3, 4, 7);
        ctx.fillRect(c.l / 2 - 3, c.w / 2 - 10, 4, 7);
        ctx.fillStyle = '#ff0033';
        ctx.fillRect(-c.l / 2 - 1, -c.w / 2 + 3, 3, 7);
        ctx.fillRect(-c.l / 2 - 1, c.w / 2 - 10, 3, 7);

        ctx.restore();
    },

    // Rysowanie animowanego Androida 3D
    drawAndroid3D: function(p, runCycle) {
        const ctx = this.ctx;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.angle);

        const swing = Math.sin(runCycle) * 11;
        // Cień
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.beginPath(); ctx.arc(4, 4, 14, 0, 6.28); ctx.fill();

        // Animowane ramiona
        ctx.fillStyle = '#64748b';
        ctx.fillRect(-4 + swing, -19, 13, 6);
        ctx.fillRect(-4 - swing, 13, 13, 6);

        // Pancerz Androida
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath(); ctx.arc(0, 0, 13, 0, 6.28); ctx.fill();

        // Świecący wizjer LED
        ctx.fillStyle = '#00f3ff';
        ctx.fillRect(6, -7, 6, 14);

        ctx.restore();
    }
};
