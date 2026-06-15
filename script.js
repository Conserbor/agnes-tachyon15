const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const keys = {};

document.addEventListener("keydown", e => {
    keys[e.key.toLowerCase()] = true;
});

document.addEventListener("keyup", e => {
    keys[e.key.toLowerCase()] = false;
});

let redScore = 0;
let blueScore = 0;

const goalHeight = 180;

const playerRadius = 25;
const ballRadius = 15;

const red = {
    x: 250,
    y: 300,
    radius: playerRadius,
    color: "red",
    speed: 5
};

const blue = {
    x: 750,
    y: 300,
    radius: playerRadius,
    color: "blue",
    speed: 5
};

const ball = {
    x: 500,
    y: 300,
    radius: ballRadius,
    vx: 0,
    vy: 0
};

function resetPositions() {
    red.x = 250;
    red.y = 300;

    blue.x = 750;
    blue.y = 300;

    ball.x = 500;
    ball.y = 300;

    ball.vx = 0;
    ball.vy = 0;
}

function drawField() {

    ctx.fillStyle = "#2e8b57";
    ctx.fillRect(0,0,canvas.width,canvas.height);

    ctx.strokeStyle = "white";
    ctx.lineWidth = 4;

    ctx.strokeRect(0,0,canvas.width,canvas.height);

    ctx.beginPath();
    ctx.moveTo(canvas.width/2,0);
    ctx.lineTo(canvas.width/2,canvas.height);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(canvas.width/2,canvas.height/2,80,0,Math.PI*2);
    ctx.stroke();

    // Arco izquierdo
    ctx.strokeRect(
        0,
        canvas.height/2-goalHeight/2,
        40,
        goalHeight
    );

    // Arco derecho
    ctx.strokeRect(
        canvas.width-40,
        canvas.height/2-goalHeight/2,
        40,
        goalHeight
    );
}

function drawCircle(obj) {
    ctx.beginPath();
    ctx.arc(obj.x,obj.y,obj.radius,0,Math.PI*2);
    ctx.fillStyle = obj.color || "white";
    ctx.fill();
}

function movePlayers() {

    // ROJO
    if(keys["w"]) red.y -= red.speed;
    if(keys["s"]) red.y += red.speed;
    if(keys["a"]) red.x -= red.speed;
    if(keys["d"]) red.x += red.speed;

    // AZUL
    if(keys["i"]) blue.y -= blue.speed;
    if(keys["k"]) blue.y += blue.speed;
    if(keys["j"]) blue.x -= blue.speed;
    if(keys["l"]) blue.x += blue.speed;

    keepInside(red);
    keepInside(blue);
}

function keepInside(player){

    if(player.x-player.radius < 0)
        player.x = player.radius;

    if(player.x+player.radius > canvas.width)
        player.x = canvas.width-player.radius;

    if(player.y-player.radius < 0)
        player.y = player.radius;

    if(player.y+player.radius > canvas.height)
        player.y = canvas.height-player.radius;
}

function collidePlayers(p1,p2){

    const dx = p2.x-p1.x;
    const dy = p2.y-p1.y;

    const dist = Math.hypot(dx,dy);

    const minDist = p1.radius+p2.radius;

    if(dist < minDist){

        const angle = Math.atan2(dy,dx);

        const overlap = minDist-dist;

        p1.x -= Math.cos(angle)*overlap/2;
        p1.y -= Math.sin(angle)*overlap/2;

        p2.x += Math.cos(angle)*overlap/2;
        p2.y += Math.sin(angle)*overlap/2;
    }
}

function playerBallCollision(player){

    const dx = ball.x-player.x;
    const dy = ball.y-player.y;

    const dist = Math.hypot(dx,dy);

    const minDist = player.radius+ball.radius;

    if(dist < minDist){

        const angle = Math.atan2(dy,dx);

        const overlap = minDist-dist;

        ball.x += Math.cos(angle)*overlap;
        ball.y += Math.sin(angle)*overlap;

        ball.vx += Math.cos(angle)*5;
        ball.vy += Math.sin(angle)*5;
    }
}

function moveBall(){

    ball.x += ball.vx;
    ball.y += ball.vy;

    ball.vx *= 0.99;
    ball.vy *= 0.99;

    const goalTop = canvas.height/2-goalHeight/2;
    const goalBottom = canvas.height/2+goalHeight/2;

    const inGoalArea =
        ball.y > goalTop &&
        ball.y < goalBottom;

    if(!inGoalArea){

        if(ball.x-ball.radius <= 0){
            ball.x = ball.radius;
            ball.vx *= -1;
        }

        if(ball.x+ball.radius >= canvas.width){
            ball.x = canvas.width-ball.radius;
            ball.vx *= -1;
        }
    }

    if(ball.y-ball.radius <= 0){
        ball.y = ball.radius;
        ball.vy *= -1;
    }

    if(ball.y+ball.radius >= canvas.height){
        ball.y = canvas.height-ball.radius;
        ball.vy *= -1;
    }

    // GOL AZUL
    if(ball.x < 0 && inGoalArea){
        blueScore++;
        updateScore();
        resetPositions();
    }

    // GOL ROJO
    if(ball.x > canvas.width && inGoalArea){
        redScore++;
        updateScore();
        resetPositions();
    }
}

function updateScore(){
    document.getElementById("score").textContent =
        `🔴 ${redScore} - ${blueScore} 🔵`;
}

function gameLoop(){

    movePlayers();

    collidePlayers(red,blue);

    playerBallCollision(red);
    playerBallCollision(blue);

    moveBall();

    drawField();

    drawCircle(ball);
    drawCircle(red);
    drawCircle(blue);

    requestAnimationFrame(gameLoop);
}

gameLoop();