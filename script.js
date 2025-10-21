// === Planet Defense Game ===
// Script Final Versi Tailwind + Overlay Integration

// Muat sprite global
const sprite = new Image();
const spriteExplosion = new Image();
sprite.src =
  "https://marclopezavila.github.io/planet-defense-game/img/sprite.png";
spriteExplosion.src =
  "https://marclopezavila.github.io/planet-defense-game/img/explosion.png";

// Variabel global untuk mengontrol game state
let gameInstance = null;

function game() {
  // Hentikan game instance sebelumnya jika ada
  if (gameInstance) {
    cancelAnimationFrame(gameInstance.animationId);
  }

  const canvas = document.getElementById("canvas");
  const ctx = canvas.getContext("2d");

  let cH = (ctx.canvas.height = window.innerHeight);
  let cW = (ctx.canvas.width = window.innerWidth);

  let bullets = [],
    asteroids = [],
    explosions = [],
    destroyed = 0,
    record = 0,
    count = 0,
    playing = false,
    gameOver = false,
    _planet = { deg: 0 };

  // Player ship
  const player = {
    posX: -35,
    posY: -(100 + 82),
    width: 70,
    height: 79,
    deg: 0,
  };

  // === EVENTS ===
  // Hapus event listener sebelumnya untuk menghindari duplikasi
  canvas.removeEventListener("click", action);
  canvas.removeEventListener("mousemove", action);
  canvas.removeEventListener("mousemove", move);
  canvas.removeEventListener("contextmenu", action);

  canvas.addEventListener("click", action);
  canvas.addEventListener("mousemove", action);
  window.addEventListener("resize", update);

  function update() {
    cH = ctx.canvas.height = window.innerHeight;
    cW = ctx.canvas.width = window.innerWidth;
  }

  function move(e) {
    player.deg = Math.atan2(e.offsetX - cW / 2, -(e.offsetY - cH / 2));
  }

  function action(e) {
    e.preventDefault();
    if (playing) {
      // Fire bullet
      const bullet = {
        x: -8,
        y: -179,
        sizeX: 2,
        sizeY: 10,
        realX: e.offsetX,
        realY: e.offsetY,
        dirX: e.offsetX,
        dirY: e.offsetY,
        deg: Math.atan2(e.offsetX - cW / 2, -(e.offsetY - cH / 2)),
        destroyed: false,
      };
      bullets.push(bullet);
    } else {
      let dist;
      if (gameOver) {
        dist = Math.sqrt(
          (e.offsetX - cW / 2) ** 2 + (e.offsetY - (cH / 2 + 45 + 22)) ** 2
        );
        if (dist < 27) {
          if (e.type === "click") {
            resetGame();
          } else canvas.style.cursor = "pointer";
        } else canvas.style.cursor = "default";
      } else {
        dist = Math.sqrt((e.offsetX - cW / 2) ** 2 + (e.offsetY - cH / 2) ** 2);
        if (dist < 27) {
          if (e.type === "click") {
            startPlaying();
          } else canvas.style.cursor = "pointer";
        } else canvas.style.cursor = "default";
      }
    }
  }

  function startPlaying() {
    playing = true;
    gameOver = false;
    canvas.removeEventListener("mousemove", action);
    canvas.addEventListener("contextmenu", action);
    canvas.addEventListener("mousemove", move);
    canvas.classList.add("playing");
    canvas.style.cursor = "none";

    // Reset score display saat mulai bermain
    document.dispatchEvent(new CustomEvent("scoreUpdate", { detail: 0 }));
  }

  function resetGame() {
    gameOver = false;
    playing = false;
    count = 0;
    bullets = [];
    asteroids = [];
    explosions = [];
    destroyed = 0;
    player.deg = 0;

    // Reset event listeners
    canvas.removeEventListener("contextmenu", action);
    canvas.removeEventListener("mousemove", move);
    canvas.addEventListener("mousemove", action);
    canvas.classList.remove("playing");
    canvas.style.cursor = "default";

    // Reset score display
    document.dispatchEvent(new CustomEvent("scoreUpdate", { detail: 0 }));
  }

  function fire() {
    for (let i = 0; i < bullets.length; i++) {
      if (!bullets[i].destroyed) {
        ctx.save();
        ctx.translate(cW / 2, cH / 2);
        ctx.rotate(bullets[i].deg);
        ctx.drawImage(
          sprite,
          211,
          100,
          50,
          75,
          bullets[i].x,
          (bullets[i].y -= 20),
          19,
          30
        );
        ctx.restore();

        // Update real coords
        bullets[i].realX =
          cW / 2 - (bullets[i].y + 10) * Math.sin(bullets[i].deg);
        bullets[i].realY =
          cH / 2 + (bullets[i].y + 10) * Math.cos(bullets[i].deg);

        // Collision
        for (let j = 0; j < asteroids.length; j++) {
          if (!asteroids[j].destroyed) {
            const distance = Math.hypot(
              asteroids[j].realX - bullets[i].realX,
              asteroids[j].realY - bullets[i].realY
            );
            if (
              distance <
              asteroids[j].width / asteroids[j].size / 2 - 4 + (19 / 2 - 4)
            ) {
              destroyed++;
              document.dispatchEvent(
                new CustomEvent("scoreUpdate", { detail: destroyed })
              );
              asteroids[j].destroyed = true;
              bullets[i].destroyed = true;
              explosions.push(asteroids[j]);
            }
          }
        }
      }
    }
  }

  function planet() {
    ctx.save();
    ctx.fillStyle = "white";
    ctx.shadowBlur = 100;
    ctx.shadowColor = "#999";
    ctx.arc(cW / 2, cH / 2, 100, 0, Math.PI * 2);
    ctx.fill();

    ctx.translate(cW / 2, cH / 2);
    ctx.rotate((_planet.deg += 0.1) * (Math.PI / 180));
    ctx.drawImage(sprite, 0, 0, 200, 200, -100, -100, 200, 200);
    ctx.restore();
  }

  function _player() {
    ctx.save();
    ctx.translate(cW / 2, cH / 2);
    ctx.rotate(player.deg);
    ctx.drawImage(
      sprite,
      200,
      0,
      player.width,
      player.height,
      player.posX,
      player.posY,
      player.width,
      player.height
    );
    ctx.restore();
    if (bullets.length - destroyed && playing) fire();
  }

  function newAsteroid() {
    const type = random(1, 4);
    let coordsX, coordsY;
    switch (type) {
      case 1:
        coordsX = random(0, cW);
        coordsY = -150;
        break;
      case 2:
        coordsX = cW + 150;
        coordsY = random(0, cH);
        break;
      case 3:
        coordsX = random(0, cW);
        coordsY = cH + 150;
        break;
      default:
        coordsX = -150;
        coordsY = random(0, cH);
    }
    asteroids.push({
      x: 278,
      y: 0,
      width: 134,
      height: 123,
      realX: coordsX,
      realY: coordsY,
      moveY: 0,
      coordsX,
      coordsY,
      size: random(1, 3),
      deg: Math.atan2(coordsX - cW / 2, -(coordsY - cH / 2)),
      destroyed: false,
    });
  }

  function _asteroids() {
    for (let i = 0; i < asteroids.length; i++) {
      const a = asteroids[i];
      if (!a.destroyed) {
        ctx.save();
        ctx.translate(a.coordsX, a.coordsY);
        ctx.rotate(a.deg);
        ctx.drawImage(
          sprite,
          a.x,
          a.y,
          a.width,
          a.height,
          -(a.width / a.size) / 2,
          (a.moveY += 1 / a.size),
          a.width / a.size,
          a.height / a.size
        );
        ctx.restore();

        a.realX =
          a.coordsX - (a.moveY + a.height / a.size / 2) * Math.sin(a.deg);
        a.realY =
          a.coordsY + (a.moveY + a.height / a.size / 2) * Math.cos(a.deg);

        // Game over
        const distance = Math.hypot(a.realX - cW / 2, a.realY - cH / 2);
        if (distance < a.width / a.size / 2 - 4 + 100) {
          gameOver = true;
          playing = false;
          canvas.classList.remove("playing");
          canvas.style.cursor = "default";
          document.dispatchEvent(
            new CustomEvent("gameOver", { detail: destroyed })
          );
        }
      } else if (!a.extinct) {
        explosion(a);
      }
    }

    if (asteroids.length - destroyed < 10 + Math.floor(destroyed / 6))
      newAsteroid();
  }

  function explosion(a) {
    ctx.save();
    ctx.translate(a.realX, a.realY);
    ctx.rotate(a.deg);
    let spriteY = Math.floor(a.state / 8) * 256;
    let spriteX = (a.state % 8) * 256;
    ctx.drawImage(
      spriteExplosion,
      spriteX,
      spriteY,
      256,
      256,
      -(a.width / a.size) / 2,
      -(a.height / a.size) / 2,
      a.width / a.size,
      a.height / a.size
    );
    a.state = (a.state || 0) + 1;
    if (a.state > 31) a.extinct = true;
    ctx.restore();
  }

  function start() {
    if (!gameOver) {
      ctx.clearRect(0, 0, cW, cH);
      ctx.beginPath();
      planet();
      _player();
      if (playing) _asteroids();
    }
  }

  let animationId;
  function init() {
    animationId = requestAnimationFrame(init);
    start();
  }

  // Simpan reference ke instance game saat ini
  gameInstance = {
    animationId: animationId,
    reset: resetGame,
  };

  init();

  function random(from, to) {
    return Math.floor(Math.random() * (to - from + 1)) + from;
  }
}
