//@ts-check
const canvas=/** @type {HTMLCanvasElement} */ (document.getElementById("c"));
const ctx=canvas.getContext("2d");

class Board {
    
    constructor (rows, columns, mines, tileSize, borderSize) {
        this.rows=rows;
        this.columns=columns;
        this.mines=mines;
        this.tileSize=tileSize;
        this.borderSize=borderSize;
        this.width=this.columns*this.tileSize+2*this.borderSize;
        this.height=this.rows*this.tileSize+8*this.borderSize;
        this.x=(maxGameWidth-this.width)/2
        this.y=(maxGameHeight-this.height)/2;
        this.tiles=[];
        for (let i=0; i<rows; i++) {
            this.tiles.push([]);
            for (let j=0; j<columns; j++) {
                this.tiles[i][j]=new Tile(j*32+this.x+this.borderSize, i*32+this.y+7*this.borderSize, tileSize);
            }
        }
    }

    draw() {
        draw3D(this.x, this.y, this.width, this.height, lightGray, gray, darkGray);
        draw3D(this.x+this.borderSize-3, this.y+7*this.borderSize-3, this.width-2*this.borderSize+6, this.height-8*this.borderSize+6, darkGray, gray, lightGray);
        draw3D(this.x+this.borderSize-3, this.y+this.borderSize-3, this.width-2*this.borderSize+6, 5*this.borderSize+6, darkGray, gray, lightGray);
        draw3D(this.x+this.width/2-2*this.borderSize, this.y+1.5*this.borderSize, 4*this.borderSize, 4*this.borderSize, lightGray, gray, darkGray);
        drawSmileyFace(this.x+this.width/2, this.y+3.5*this.borderSize, 1.25*this.borderSize);
        for (const row of this.tiles) {
            for (const t of row) {
                t.drawTile();
            }
        }
    }

    resetBoard() {
        for (const row of board.tiles) {
            for (const t of row) {
                t.revealed=false;
                t.pressed=false;
            }
        }
    }

    createMines(row, column) {

    }

}

window.addEventListener("mousemove", (e)=>{
    mouse={x: e.clientX, y: e.clientY};
    if (mouse.x>board.x+board.borderSize&&mouse.x<board.x+board.width-board.borderSize&&mouse.y>board.y+7*board.borderSize&&mouse.y<board.y+board.height-board.borderSize) {
        mouseInBoard=true;
    } else {
        mouseInBoard=false;
        mouseDownInBoard=false;
    }
    if (mouseDownInBoard) {
        let j=Math.floor((mouse.x-board.x-board.borderSize)/32);
        let i=Math.floor((mouse.y-board.y-7*board.borderSize)/32);
        for (const row of board.tiles) {
            for (const t of row) {
                if (t==board.tiles[i][j]) {
                    t.pressed=true;
                } else {
                    t.pressed=false;
                }
            }
        }
    }
    board.draw();
})

window.addEventListener("mousedown", (e)=>{
    if (e.button===0&&mouseInBoard) {
        mouseDownInBoard=true;
        let j=Math.floor((mouse.x-board.x-board.borderSize)/32);
        let i=Math.floor((mouse.y-board.y-7*board.borderSize)/32);
        for (const row of board.tiles) {
                for (const t of row) {
                    if (t==board.tiles[i][j]) {
                        t.pressed=true;
                    } else {
                        t.pressed=false;
                    }
                }
            }
        board.draw();
    }
});

window.addEventListener("mouseup", ()=>{
    if (mouseDownInBoard) {
        let j=Math.floor((mouse.x-board.x-board.borderSize)/32);
        let i=Math.floor((mouse.y-board.y-7*board.borderSize)/32);
        board.tiles[i][j].pressed=false;
        board.tiles[i][j].revealed=true;
    }
    mouseDownInBoard=false;
    board.draw();
})

function drawSmileyFace(x, y, radius) {
    fillCircle(x, y, radius, "yellow");
    strokeCircle(x, y, radius, "black");
    if (mouseDownInBoard&&gamePhase==GamePhases.PLAYING) {
        fillCircle(x-radius/3, y-radius/3, radius/5, "black");
        fillCircle(x+radius/3, y-radius/3, radius/5, "black");
        ctx.strokeStyle="black";
        ctx.beginPath();
        strokeCircle(x, y+radius/2.5, radius*0.25)
    } else if (gamePhase==GamePhases.GAMEOVER) {
        drawX(x-radius/3, y-radius/3, radius/3, "black");
        drawX(x+radius/3, y-radius/3, radius/3, "black");
        ctx.strokeStyle="black";
        ctx.beginPath();
        ctx.arc(x, y+radius*0.9, radius*0.75, 7.25*Math.PI/6, 10.75*Math.PI/6);
        ctx.stroke();
    } else {
        fillCircle(x-radius/3, y-radius/3, radius/7, "black");
        fillCircle(x+radius/3, y-radius/3, radius/7, "black");
        ctx.strokeStyle="black";
        ctx.beginPath();
        ctx.arc(x, y-radius/10, radius*0.75, -10.75*Math.PI/6, -7.25*Math.PI/6);
        ctx.stroke();
    }
}

function shuffle(arr, length=arr.length-1) {
    for (let i=0; i<length; i++) {
        let j=Math.floor(Math.random()*(arr.length-1));
        [arr[i], arr[j]]=[arr[j], arr[i]];
    }
}

function fillCircle(x, y, radius, color) {
    ctx.fillStyle=color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2*Math.PI);
    ctx.fill();
}

function strokeCircle(x, y, radius, color) {
    ctx.strokeStyle=color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2*Math.PI);
    ctx.stroke();
}

function drawX(x, y, size, color) {
    ctx.strokeStyle=color;
    ctx.beginPath();
    ctx.moveTo(x-size/2, y-size/2);
    ctx.lineTo(x+size/2, y+size/2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x-size/2, y+size/2);
    ctx.lineTo(x+size/2, y-size/2);
    ctx.stroke();
}

function draw3D(x, y, w, h, topLeftColor, centerColor, bottomRightColor) {
    let s=0;
    if (h<w) {
        s=h;
        ctx.fillStyle=bottomRightColor;
        ctx.fillRect(x+w, y+h, -w, -3.5);
        ctx.fillStyle=topLeftColor;
        ctx.fillRect(x, y, w, 3.5);
    } else {
        s=w;
        ctx.fillStyle=bottomRightColor;
        ctx.fillRect(x+w, y+h, -3.5, -h);
        ctx.fillStyle=topLeftColor;
        ctx.fillRect(x, y, 3.5, h);
    }
    ctx.fillStyle=topLeftColor;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x+s, y);
    ctx.lineTo(x, y+s);
    ctx.lineTo(x, y);
    ctx.fill();
    ctx.fillStyle=bottomRightColor;
    ctx.beginPath();
    ctx.moveTo(x+w, y+h);
    ctx.lineTo(x+w-s, y+h);
    ctx.lineTo(x+w, y+h-s);
    ctx.lineTo(x+w, y+h);
    ctx.fill();
    ctx.fillStyle=centerColor;
    ctx.fillRect(x+3, y+3, w-6, h-6);
}

const GamePhases=Object.freeze({MENU: "menu", PLAYING: "playing", GAMEOVER: "gameover"});
const Styles=Object.freeze({LIGHT: "light", DARK: "dark"});
let lightGray="rgb(255, 255, 255)";
let gray="rgb(192, 192, 192)";
let darkGray="rgb(128, 128, 128)";
let mouse;
let mousePosInBoard;
let mouseInBoard=false;
let mouseDownInBoard=false;
let rows=9;
let columns=9;
let maxRows=16;
let maxColumns=30;
let mines=10;
let tileSize=32;
let borderSize=16;
let maxGameWidth=maxColumns*tileSize+2*borderSize;
let maxGameHeight=maxRows*tileSize+8*borderSize;
let style=Styles.LIGHT;
/** @type {string} */ let gamePhase=GamePhases.MENU;
let board=new Board(rows, columns, mines, tileSize, borderSize);
canvas.width=maxGameWidth*devicePixelRatio;
canvas.height=maxGameHeight*devicePixelRatio;
canvas.style.width=maxGameWidth+"px";
canvas.style.height=maxGameHeight+"px";
ctx.scale(devicePixelRatio, devicePixelRatio);

ctx.strokeStyle="white";
ctx.strokeRect(0, 0, maxGameWidth, maxGameHeight);
board.draw();