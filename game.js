/* =========================================================
   FORMIGAS - A GRANDE JORNADA
   Sistema principal do jogo
========================================================= */


/* =========================================================
   CANVAS
========================================================= */

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");


function resizeCanvas() {

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

}

window.addEventListener("resize", resizeCanvas);

resizeCanvas();


/* =========================================================
   IMAGEM DO MAPA
========================================================= */

const mapImage = new Image();
let mapLoaded = false;

mapImage.src = "assets/map.png";

mapImage.onload = () => {
    mapLoaded = true;
};


/* =========================================================
   TELAS
========================================================= */

const menu = document.getElementById("menu");
const gameScreen = document.getElementById("gameScreen");

const playButton = document.getElementById("playButton");

const instructionsButton =
    document.getElementById("instructionsButton");

const instructions =
    document.getElementById("instructions");

const gameOver =
    document.getElementById("gameOver");

const victory =
    document.getElementById("victory");

const restartButton =
    document.getElementById("restartButton");

const menuButton =
    document.getElementById("menuButton");

const victoryRestart =
    document.getElementById("victoryRestart");

const victoryMenu =
    document.getElementById("victoryMenu");


/* =========================================================
   HUD
========================================================= */

const healthText =
    document.getElementById("health");

const scoreText =
    document.getElementById("score");

const sugarText =
    document.getElementById("sugar");

const foodText =
    document.getElementById("food");

const leavesText =
    document.getElementById("leaves");

const finalScore =
    document.getElementById("finalScore");

const victoryScore =
    document.getElementById("victoryScore");

const enemyWarning =
    document.getElementById("enemyWarning");

const zoneLabel =
    document.getElementById("zoneLabel");


/* =========================================================
   ESTADO DO JOGO
========================================================= */

let gameRunning = false;

let score = 0;

let health = 100;

let sugar = 0;

let food = 0;

let leaves = 0;

let collectedResources = 0;


/* =========================================================
   CONTROLES
========================================================= */

const keys = {};

window.addEventListener("keydown", (event) => {

    keys[event.key.toLowerCase()] = true;

});

window.addEventListener("keyup", (event) => {

    keys[event.key.toLowerCase()] = false;

});


/* =========================================================
   MAPA / MUNDO
   (a arte original tem 1050 x 790, o mundo do jogo
   é essa mesma imagem em escala 3x, pra dar espaço
   de movimento)
========================================================= */

const MAP_SCALE = 3;

const world = {

    width: 1050 * MAP_SCALE,

    height: 790 * MAP_SCALE

};


/*
    Zonas do mapa.

    As coordenadas (x, y) foram tiradas visualmente
    da imagem de referência (posição de cada área)
    e multiplicadas pela escala do mundo.
*/

const zones = [

    {
        id: "formigueiro",
        name: "Formigueiro",
        sub: "Base",
        x: 520 * MAP_SCALE,
        y: 335 * MAP_SCALE,
        radius: 130
    },

    {
        id: "jardim",
        name: "Jardim",
        sub: "Coleta",
        x: 150 * MAP_SCALE,
        y: 130 * MAP_SCALE,
        radius: 190
    },

    {
        id: "pantano",
        name: "Pântano",
        sub: "Perigo",
        x: 500 * MAP_SCALE,
        y: 70 * MAP_SCALE,
        radius: 190
    },

    {
        id: "floresta",
        name: "Floresta",
        sub: "Exploração",
        x: 850 * MAP_SCALE,
        y: 150 * MAP_SCALE,
        radius: 210
    },

    {
        id: "mina",
        name: "Mina",
        sub: "Recursos",
        x: 110 * MAP_SCALE,
        y: 330 * MAP_SCALE,
        radius: 190
    },

    {
        id: "clareira",
        name: "Clareira",
        sub: "Missões",
        x: 900 * MAP_SCALE,
        y: 400 * MAP_SCALE,
        radius: 210
    },

    {
        id: "lago",
        name: "Lago",
        sub: "Água",
        x: 130 * MAP_SCALE,
        y: 650 * MAP_SCALE,
        radius: 210
    },

    {
        id: "deposito",
        name: "Depósito de Comida",
        sub: "Armazenamento",
        x: 490 * MAP_SCALE,
        y: 670 * MAP_SCALE,
        radius: 190
    },

    {
        id: "zonaInimiga",
        name: "Zona Inimiga",
        sub: "Perigo",
        x: 870 * MAP_SCALE,
        y: 610 * MAP_SCALE,
        radius: 260
    }

];


function getZoneById(id) {

    return zones.find(zone => zone.id === id);

}


/* =========================================================
   JOGADOR
========================================================= */

const anthillZone = getZoneById("formigueiro");

const player = {

    x: anthillZone.x,

    y: anthillZone.y,

    width: 34,

    height: 24,

    speed: 4,

    direction: "right",

    invulnerable: 0

};


/* =========================================================
   FORMIGUEIRO (base / meta de vitória)
========================================================= */

const anthill = {

    x: anthillZone.x,

    y: anthillZone.y,

    radius: 90

};


/* =========================================================
   CÂMERA
========================================================= */

const camera = {

    x: 0,

    y: 0

};


function updateCamera() {

    camera.x =
        player.x -
        canvas.width / 2;

    camera.y =
        player.y -
        canvas.height / 2;


    camera.x = Math.max(
        0,
        Math.min(
            camera.x,
            Math.max(0, world.width - canvas.width)
        )
    );


    camera.y = Math.max(
        0,
        Math.min(
            camera.y,
            Math.max(0, world.height - canvas.height)
        )
    );

}


/* =========================================================
   RECURSOS
========================================================= */

let resources = [];


/*
    Sorteia um ponto dentro de uma zona,
    espalhado num raio menor que o raio total da área.
*/

function randomPointInZone(zone, spread = 0.65) {

    const angle =
        Math.random() * Math.PI * 2;

    const r =
        Math.random() * zone.radius * spread;

    return {

        x: zone.x + Math.cos(angle) * r,

        y: zone.y + Math.sin(angle) * r

    };

}


/*
    Cada zona de coleta tem sua "vocação" de recursos,
    seguindo a legenda do mapa.
*/

const resourceZones = [

    {
        zone: getZoneById("jardim"),
        count: 12,
        weights: { leaf: 0.5, food: 0.3, sugar: 0.2 },
        bonus: false
    },

    {
        zone: getZoneById("mina"),
        count: 12,
        weights: { sugar: 0.55, food: 0.25, leaf: 0.2 },
        bonus: false
    },

    {
        zone: getZoneById("floresta"),
        count: 11,
        weights: { sugar: 0.34, food: 0.33, leaf: 0.33 },
        bonus: false
    },

    {
        zone: getZoneById("clareira"),
        count: 8,
        weights: { sugar: 0.34, food: 0.33, leaf: 0.33 },
        bonus: true
    }

];


function pickWeightedType(weights) {

    const roll = Math.random();

    let acc = 0;

    for (const type in weights) {

        acc += weights[type];

        if (roll <= acc) {
            return type;
        }

    }

    return "food";

}


function createResources() {

    resources = [];

    resourceZones.forEach(group => {

        for (let i = 0; i < group.count; i++) {

            const point =
                randomPointInZone(group.zone);

            resources.push({

                x: point.x,

                y: point.y,

                type: pickWeightedType(group.weights),

                bonus: group.bonus,

                size: 15,

                collected: false

            });

        }

    });

}


/* =========================================================
   PREDADORES
========================================================= */

let enemies = [];


function spawnEnemy(type, zone, count, options) {

    for (let i = 0; i < count; i++) {

        const point =
            randomPointInZone(zone, 0.8);

        enemies.push(Object.assign({

            type: type,

            x: point.x,

            y: point.y,

            homeX: point.x,

            homeY: point.y

        }, options));

    }

}


function createEnemies() {

    enemies = [];


    /*
        Sapos no Pântano
    */

    spawnEnemy(
        "frog",
        getZoneById("pantano"),
        4,
        { size: 30, speed: 1.1, damage: 15 }
    );


    /*
        Pássaros na Floresta
    */

    spawnEnemy(
        "bird",
        getZoneById("floresta"),
        3,
        { size: 25, speed: 1.5, damage: 18 }
    );


    /*
        Vespas na Clareira
    */

    spawnEnemy(
        "wasp",
        getZoneById("clareira"),
        4,
        { size: 18, speed: 1.8, damage: 12 }
    );


    /*
        Formigas rivais na Zona Inimiga
    */

    spawnEnemy(
        "enemyAnt",
        getZoneById("zonaInimiga"),
        5,
        { size: 22, speed: 1.3, damage: 18 }
    );


    /*
        A grande aranha da Zona Inimiga
    */

    spawnEnemy(
        "spider",
        getZoneById("zonaInimiga"),
        1,
        { size: 42, speed: 0.9, damage: 28 }
    );

}


/* =========================================================
   COLISÃO
========================================================= */

function distance(x1, y1, x2, y2) {

    return Math.sqrt(

        Math.pow(x2 - x1, 2) +
        Math.pow(y2 - y1, 2)

    );

}


/* =========================================================
   MOVIMENTO DO JOGADOR
========================================================= */

function updatePlayer() {

    let dx = 0;
    let dy = 0;


    if (
        keys["w"] ||
        keys["arrowup"]
    ) {

        dy -= 1;

    }


    if (
        keys["s"] ||
        keys["arrowdown"]
    ) {

        dy += 1;

    }


    if (
        keys["a"] ||
        keys["arrowleft"]
    ) {

        dx -= 1;

        player.direction = "left";

    }


    if (
        keys["d"] ||
        keys["arrowright"]
    ) {

        dx += 1;

        player.direction = "right";

    }


    /*
        Normaliza diagonal
    */

    if (dx !== 0 && dy !== 0) {

        dx *= 0.707;

        dy *= 0.707;

    }


    player.x +=
        dx * player.speed;

    player.y +=
        dy * player.speed;


    /*
        Limites do mapa
    */

    player.x = Math.max(
        30,
        Math.min(
            world.width - 30,
            player.x
        )
    );


    player.y = Math.max(
        30,
        Math.min(
            world.height - 30,
            player.y
        )
    );


    if (player.invulnerable > 0) {

        player.invulnerable--;

    }

}


/* =========================================================
   COLETA DE RECURSOS
========================================================= */

function collectResources() {

    resources.forEach(resource => {

        if (resource.collected) {
            return;
        }


        const d =
            distance(
                player.x,
                player.y,
                resource.x,
                resource.y
            );


        if (d < 40) {

            resource.collected = true;

            collectedResources++;

            score += resource.bonus ? 25 : 10;


            if (resource.type === "sugar") {

                sugar++;

            }


            if (resource.type === "food") {

                food++;

            }


            if (resource.type === "leaf") {

                leaves++;

            }

        }

    });

}


/* =========================================================
   INIMIGOS
========================================================= */

function updateEnemies() {

    enemies.forEach(enemy => {

        const dx =
            player.x - enemy.x;

        const dy =
            player.y - enemy.y;

        const dist =
            Math.sqrt(
                dx * dx +
                dy * dy
            );


        /*
            Perseguem quando o jogador está perto.
        */

        if (dist < 300) {

            enemy.x +=
                (dx / dist) *
                enemy.speed;

            enemy.y +=
                (dy / dist) *
                enemy.speed;

        } else {

            /*
                Caso contrário, voltam devagar
                pra área de origem (leash).
            */

            const hdx = enemy.homeX - enemy.x;
            const hdy = enemy.homeY - enemy.y;

            const homeDist =
                Math.sqrt(hdx * hdx + hdy * hdy);

            if (homeDist > 15) {

                enemy.x += (hdx / homeDist) * enemy.speed * 0.5;
                enemy.y += (hdy / homeDist) * enemy.speed * 0.5;

            }

        }


        /*
            Dano
        */

        if (
            dist 
            enemy.size / 2 + 16
        ) {

            if (
                player.invulnerable <= 0
            ) {

                health -= enemy.damage;

                player.invulnerable = 60;

                if (health <= 0) {

                    health = 0;

                    endGame();

                }

            }

        }

    });

}


/* =========================================================
   ZONA ATUAL / ZONA INIMIGA
========================================================= */

let currentZone = null;


function updateCurrentZone() {

    let closest = null;

    let closestDist = Infinity;

    zones.forEach(zone => {

        const d =
            distance(
                player.x,
                player.y,
                zone.x,
                zone.y
            );


        if (
            d < zone.radius &&
            d < closestDist
        ) {

            closest = zone;

            closestDist = d;

        }

    });


    currentZone = closest;


    if (currentZone) {

        zoneLabel.textContent =
            `${currentZone.name} (${currentZone.sub})`;

        zoneLabel.classList.remove("hidden");

    } else {

        zoneLabel.classList.add("hidden");

    }


    if (
        currentZone &&
        currentZone.id === "zonaInimiga"
    ) {

        enemyWarning.classList.remove("hidden");

        player.speed = 3.2;

    } else {

        enemyWarning.classList.add("hidden");

        player.speed = 4;

    }

}


/* =========================================================
   VITÓRIA
========================================================= */

function checkVictory() {

    /*
        Para vencer:

        10 recursos coletados
        E voltar ao formigueiro.
    */

    if (
        collectedResources >= 10
    ) {

        const d =
            distance(
                player.x,
                player.y,
                anthill.x,
                anthill.y
            );


        if (d < anthill.radius) {

            victoryScore.textContent =
                score;

            victory.classList.remove(
                "hidden"
            );

            gameRunning = false;

        }

    }

}


/* =========================================================
   DESENHO DO MAPA
========================================================= */

function drawWorld() {

    if (mapLoaded) {

        ctx.imageSmoothingEnabled = false;

        ctx.drawImage(
            mapImage,
            0,
            0,
            world.width,
            world.height
        );

    } else {

        /*
            Enquanto a imagem carrega
        */

        ctx.fillStyle = "#4f783b";

        ctx.fillRect(
            0,
            0,
            world.width,
            world.height
        );

    }

}


/* =========================================================
   DESENHAR RECURSOS
========================================================= */

function drawResources() {

    resources.forEach(resource => {

        if (resource.collected) {
            return;
        }


        let emoji = "🍬";


        if (resource.type === "food") {

            emoji = "🍎";

        }

        if (resource.type === "leaf") {

            emoji = "🍃";

        }


        if (resource.bonus) {

            ctx.font = "14px Arial";

            ctx.textAlign = "center";

            ctx.fillText(
                "✨",
                resource.x,
                resource.y - 16
            );

        }


        ctx.font = "25px Arial";

        ctx.textAlign = "center";

        ctx.fillText(
            emoji,
            resource.x,
            resource.y
        );

    });

}


/* =========================================================
   DESENHAR INIMIGOS
========================================================= */

function drawEnemies() {

    enemies.forEach(enemy => {

        let emoji = "🐸";


        if (enemy.type === "bird") {

            emoji = "🐦";

        }


        if (enemy.type === "wasp") {

            emoji = "🐝";

        }


        if (enemy.type === "enemyAnt") {

            emoji = "🐜";

        }


        if (enemy.type === "spider") {

            emoji = "🕷️";

        }


        ctx.font =
            `${enemy.size}px Arial`;

        ctx.textAlign = "center";

        ctx.fillText(
            emoji,
            enemy.x,
            enemy.y
        );

    });

}


/* =========================================================
   DESENHAR JOGADOR
========================================================= */

function drawPlayer() {

    /*
        Pisca quando recebe dano
    */

    if (
        player.invulnerable > 0 &&
        Math.floor(
            player.invulnerable / 5
        ) % 2 === 0
    ) {

        return;

    }


    ctx.save();

    ctx.translate(
        player.x,
        player.y
    );


    if (
        player.direction === "left"
    ) {

        ctx.scale(-1, 1);

    }


    /*
        Corpo
    */

    ctx.fillStyle = "#191919";

    ctx.beginPath();

    ctx.ellipse(
        0,
        0,
        17,
        11,
        0,
        0,
        Math.PI * 2
    );

    ctx.fill();


    /*
        Cabeça
    */

    ctx.beginPath();

    ctx.arc(
        17,
        0,
        9,
        0,
        Math.PI * 2
    );

    ctx.fill();


    /*
        Olho
    */

    ctx.fillStyle = "white";

    ctx.beginPath();

    ctx.arc(
        20,
        -3,
        2.5,
        0,
        Math.PI * 2
    );

    ctx.fill();


    /*
        Antenas
    */

    ctx.strokeStyle = "#111";

    ctx.lineWidth = 2;

    ctx.beginPath();

    ctx.moveTo(20, -7);

    ctx.lineTo(29, -14);

    ctx.moveTo(20, 7);

    ctx.lineTo(29, 14);

    ctx.stroke();


    /*
        Pernas
    */

    ctx.beginPath();

    ctx.moveTo(-8, -7);
    ctx.lineTo(-17, -14);

    ctx.moveTo(0, -8);
    ctx.lineTo(-5, -17);

    ctx.moveTo(8, -7);
    ctx.lineTo(12, -15);

    ctx.moveTo(-8, 7);
    ctx.lineTo(-17, 14);

    ctx.moveTo(0, 8);
    ctx.lineTo(-5, 17);

    ctx.moveTo(8, 7);
    ctx.lineTo(12, 15);

    ctx.stroke();


    ctx.restore();

}


/* =========================================================
   RENDER
========================================================= */

function render() {

    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );


    updateCamera();


    ctx.save();


    /*
        câmera
    */

    ctx.translate(
        -camera.x,
        -camera.y
    );


    drawWorld();

    drawResources();

    drawEnemies();

    drawPlayer();


    ctx.restore();

}


/* =========================================================
   ATUALIZAR HUD
========================================================= */

function updateHUD() {

    healthText.textContent =
        Math.max(
            0,
            Math.floor(health)
        );

    scoreText.textContent =
        score;

    sugarText.textContent =
        sugar;

    foodText.textContent =
        food;

    leavesText.textContent =
        leaves;

}


/* =========================================================
   LOOP
========================================================= */

function gameLoop() {

    if (gameRunning) {

        updatePlayer();

        collectResources();

        updateEnemies();

        updateCurrentZone();

        checkVictory();

        updateHUD();

    }


    render();

    requestAnimationFrame(
        gameLoop
    );

}


/* =========================================================
   INICIAR JOGO
========================================================= */

function startGame() {

    menu.classList.add(
        "hidden"
    );

    gameScreen.classList.remove(
        "hidden"
    );


    gameOver.classList.add(
        "hidden"
    );

    victory.classList.add(
        "hidden"
    );


    score = 0;

    health = 100;

    sugar = 0;

    food = 0;

    leaves = 0;

    collectedResources = 0;


    player.x = anthillZone.x;

    player.y = anthillZone.y;

    player.invulnerable = 0;


    createResources();

    createEnemies();


    gameRunning = true;

    updateHUD();

}


/* =========================================================
   GAME OVER
========================================================= */

function endGame() {

    gameRunning = false;

    finalScore.textContent =
        score;

    gameOver.classList.remove(
        "hidden"
    );

}


/* =========================================================
   VOLTAR AO MENU
========================================================= */

function returnToMenu() {

    gameRunning = false;

    gameScreen.classList.add(
        "hidden"
    );

    menu.classList.remove(
        "hidden"
    );

    gameOver.classList.add(
        "hidden"
    );

    victory.classList.add(
        "hidden"
    );

}


/* =========================================================
   EVENTOS DOS BOTÕES
========================================================= */

playButton.addEventListener(
    "click",
    startGame
);


instructionsButton.addEventListener(
    "click",
    () => {

        instructions.classList.toggle(
            "hidden"
        );

    }
);


restartButton.addEventListener(
    "click",
    startGame
);


victoryRestart.addEventListener(
    "click",
    startGame
);


menuButton.addEventListener(
    "click",
    returnToMenu
);


victoryMenu.addEventListener(
    "click",
    returnToMenu
);


/* =========================================================
   CONTROLES MOBILE
========================================================= */

function mobileKey(key, state) {

    keys[key] = state;

}


/* UP */

const upButton =
    document.getElementById("up");

upButton.addEventListener(
    "touchstart",
    () => mobileKey("w", true)
);

upButton.addEventListener(
    "touchend",
    () => mobileKey("w", false)
);


/* DOWN */

const downButton =
    document.getElementById("down");

downButton.addEventListener(
    "touchstart",
    () => mobileKey("s", true)
);

downButton.addEventListener(
    "touchend",
    () => mobileKey("s", false)
);


/* LEFT */

const leftButton =
    document.getElementById("left");

leftButton.addEventListener(
    "touchstart",
    () => mobileKey("a", true)
);

leftButton.addEventListener(
    "touchend",
    () => mobileKey("a", false)
);


/* RIGHT */

const rightButton =
    document.getElementById("right");

rightButton.addEventListener(
    "touchstart",
    () => mobileKey("d", true)
);

rightButton.addEventListener(
    "touchend",
    () => mobileKey("d", false)
);


/* =========================================================
   INICIAR LOOP
========================================================= */

gameLoop();