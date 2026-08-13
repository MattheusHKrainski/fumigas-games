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
   JOGADOR
========================================================= */

const player = {

    x: 250,

    y: 250,

    width: 34,

    height: 24,

    speed: 4,

    direction: "right",

    invulnerable: 0

};


/* =========================================================
   MAPA
========================================================= */

const world = {

    width: 2400,

    height: 1600

};


/*
    Zona inimiga fica no lado direito.
*/

const enemyZone = {

    x: 1600,

    y: 150,

    width: 650,

    height: 1300

};


/*
    Formigueiro
*/

const anthill = {

    x: 250,

    y: 250,

    radius: 100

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
            world.width - canvas.width
        )
    );


    camera.y = Math.max(
        0,
        Math.min(
            camera.y,
            world.height - canvas.height
        )
    );

}


/* =========================================================
   RECURSOS
========================================================= */

let resources = [];


function createResources() {

    resources = [];

    const types = [
        "sugar",
        "food",
        "leaf"
    ];


    for (let i = 0; i < 45; i++) {

        const type =
            types[
                Math.floor(
                    Math.random() *
                    types.length
                )
            ];


        resources.push({

            x:
                200 +
                Math.random() *
                2100,

            y:
                100 +
                Math.random() *
                1400,

            type: type,

            size: 15,

            collected: false

        });

    }

}


/* =========================================================
   PREDADORES
========================================================= */

let enemies = [];


function createEnemies() {

    enemies = [];


    /*
        Sapos
    */

    for (let i = 0; i < 4; i++) {

        enemies.push({

            type: "frog",

            x:
                1000 +
                Math.random() * 900,

            y:
                200 +
                Math.random() * 1100,

            size: 30,

            speed: 1.1,

            damage: 15

        });

    }


    /*
        Pássaros
    */

    for (let i = 0; i < 3; i++) {

        enemies.push({

            type: "bird",

            x:
                1200 +
                Math.random() * 900,

            y:
                150 +
                Math.random() * 1200,

            size: 25,

            speed: 1.5,

            damage: 20

        });

    }


    /*
        Vespas
    */

    for (let i = 0; i < 5; i++) {

        enemies.push({

            type: "wasp",

            x:
                1650 +
                Math.random() * 450,

            y:
                200 +
                Math.random() * 1100,

            size: 18,

            speed: 1.8,

            damage: 12

        });

    }


    /*
        Formigas inimigas
    */

    for (let i = 0; i < 6; i++) {

        enemies.push({

            type: "enemyAnt",

            x:
                1700 +
                Math.random() * 400,

            y:
                200 +
                Math.random() * 1100,

            size: 22,

            speed: 1.3,

            damage: 18

        });

    }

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

            score += 10;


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
            Só perseguem quando estão próximos.
        */

        if (dist < 300) {

            enemy.x +=
                (dx / dist) *
                enemy.speed;

            enemy.y +=
                (dy / dist) *
                enemy.speed;

        }


        /*
            Dano
        */

        if (
            dist <
            enemy.size + 18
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
   ZONA INIMIGA
========================================================= */

function isInsideEnemyZone() {

    return (

        player.x >
        enemyZone.x &&

        player.x <
        enemyZone.x +
        enemyZone.width &&

        player.y >
        enemyZone.y &&

        player.y <
        enemyZone.y +
        enemyZone.height

    );

}


function updateEnemyZone() {

    if (isInsideEnemyZone()) {

        enemyWarning.classList.remove(
            "hidden"
        );

        /*
            Dificuldade extra
        */

        player.speed = 3.2;

    } else {

        enemyWarning.classList.add(
            "hidden"
        );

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

    /*
        Fundo
    */

    ctx.fillStyle = "#4f783b";

    ctx.fillRect(
        0,
        0,
        world.width,
        world.height
    );


    /*
        Textura simples do ambiente
    */

    for (let i = 0; i < 350; i++) {

        const x =
            (i * 173) %
            world.width;

        const y =
            (i * 97) %
            world.height;

        ctx.fillStyle =
            i % 2 === 0
                ? "#5d8745"
                : "#466d36";

        ctx.beginPath();

        ctx.arc(
            x,
            y,
            3,
            0,
            Math.PI * 2
        );

        ctx.fill();

    }


    /*
        Zona inimiga
    */

    ctx.fillStyle =
        "rgba(120, 20, 20, 0.45)";

    ctx.fillRect(
        enemyZone.x,
        enemyZone.y,
        enemyZone.width,
        enemyZone.height
    );


    /*
        Borda zona inimiga
    */

    ctx.strokeStyle =
        "#9c2424";

    ctx.lineWidth = 8;

    ctx.strokeRect(
        enemyZone.x,
        enemyZone.y,
        enemyZone.width,
        enemyZone.height
    );


    /*
        Texto
    */

    ctx.fillStyle = "#fff";

    ctx.font = "bold 30px Arial";

    ctx.textAlign = "center";

    ctx.fillText(
        "ZONA INIMIGA",
        enemyZone.x +
        enemyZone.width / 2,
        enemyZone.y + 50
    );


    /*
        Formigueiro
    */

    ctx.fillStyle = "#392518";

    ctx.beginPath();

    ctx.arc(
        anthill.x,
        anthill.y,
        anthill.radius,
        0,
        Math.PI * 2
    );

    ctx.fill();


    ctx.fillStyle = "#24170f";

    ctx.beginPath();

    ctx.arc(
        anthill.x,
        anthill.y + 10,
        40,
        0,
        Math.PI * 2
    );

    ctx.fill();


    ctx.fillStyle = "white";

    ctx.font = "bold 20px Arial";

    ctx.fillText(
        "FORMIGUEIRO",
        anthill.x,
        anthill.y - 120
    );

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

        updateEnemyZone();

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


    player.x = 250;

    player.y = 250;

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