//@ts-check
const canvas=/** @type {HTMLCanvasElement} */ (document.getElementById("c"));
const ctx=canvas.getContext("2d");
ctx.imageSmoothingEnabled=false;

class Board {
    
    constructor (rows, columns, mines, tileSize, borderSize) {
        this.rows=rows;
        this.columns=columns;
        this.mines=mines;
        this.tileSize=tileSize;
        this.borderSize=borderSize;
        this.numFlagged=0;
        this.width=this.columns*this.tileSize+2*this.borderSize;
        this.height=this.rows*this.tileSize+8*this.borderSize;
        this.x=(window.innerWidth-this.width)/2
        this.y=(window.innerHeight-this.height)/2;
        this.tiles=[];
        for (let i=0; i<rows; i++) {
            this.tiles.push([]);
            for (let j=0; j<columns; j++) {
                this.tiles[i][j]=new Tile(j*32+this.x+this.borderSize, i*32+this.y+7*this.borderSize, tileSize);
            }
        }
    }

    reposition() {
        this.x=(window.innerWidth-this.width)/2
        this.y=(window.innerHeight-this.height)/2;
        for (let i=0; i<this.rows; i++) {
            for (let j=0; j<this.columns; j++) {
                this.tiles[i][j].x=j*32+this.x+this.borderSize;
                this.tiles[i][j].y=i*32+this.y+7*this.borderSize;
            }
        }
    }

    draw() {
        draw3D(this.x, this.y, this.width, this.height);
        draw3D(this.x+this.borderSize-3, this.y+7*this.borderSize-3, this.width-2*this.borderSize+6, this.height-8*this.borderSize+6, darkGray, gray, lightGray);
        draw3D(this.x+this.borderSize-3, this.y+this.borderSize-3, this.width-2*this.borderSize+6, 5*this.borderSize+6, darkGray, gray, lightGray);
        draw3D(this.x+this.width/2-2*this.borderSize, this.y+1.5*this.borderSize, 4*this.borderSize, 4*this.borderSize);
        drawSmileyFace(this.x+this.width/2, this.y+3.5*this.borderSize, 1.25*this.borderSize);
        for (const row of this.tiles) {
            for (const t of row) {
                if (gamePhase==GamePhases.LOST&&t.isMine) {
                    t.revealed=true;
                }
                t.drawTile();
            }
        }
    }

    resetBoard() {
        for (const row of this.tiles) {
            for (const t of row) {
                t.revealed=false;
                t.pressed=false;
                t.isMine=false;
                t.num=0;
                t.flagged=false;
                t.numColor=gray;
            }
        }
    }

    numRevealed() {
        let n=0;
        for (const row of this.tiles) {
            for (const t of row) {
                if (t.revealed) {
                    n++;
                }
            }
        }
        return n;
    }

    drawFlagCounter() {
        let num=this.mines-this.numFlagged;

    }

    createMines(x, y) {
        let mines=[];
        for (const row of this.tiles) {
            for (const t of row) {
                try {
                    if (!(t==this.tiles[x][y]||t==this.tiles[x-1][y-1]||t==this.tiles[x][y-1]||t==this.tiles[x+1][y-1]||t==this.tiles[x-1][y]||t==this.tiles[x+1][y]||t==this.tiles[x-1][y+1]||t==this.tiles[x][y+1]||t==this.tiles[x+1][y+1])) {
                        mines.push(t);
                    }
                } catch (error) {console.log(error)}
            }
        }
        mines=shuffle(mines, this.mines);
        for (let i=0; i<this.mines; i++) {
            mines[i].isMine=true;
        }
        for (let i=0; i<this.tiles.length; i++) {
            for (let j=0; j<this.tiles[i].length; j++) {
                if (this.tiles[i][j].isMine) continue;
                for (let k=-1; k<2; k++) {
                    for (let p=-1; p<2; p++) {
                        try {
                            if (this.tiles[i+k][j+p].isMine&&!(k==0&&p==0)) {
                                this.tiles[i][j].num++;
                            }
                        } catch {
                            continue;
                        }
                    }
                }
            }
        }
    }

    reveal(x, y) {
        this.tiles[x][y].pressed=false;
        this.tiles[x][y].revealed=true;
        if (this.tiles[x][y].isMine) {
            gamePhase=GamePhases.LOST;
        }
        if (this.tiles[x][y].num==0&&!this.tiles[x][y].isMine) {
            for (let k=-1; k<2; k++) {
                for (let p=-1; p<2; p++) {
                    try {
                        if (!this.tiles[x+k][y+p].revealed&&!this.tiles[x+k][y+p].isMine) {
                            this.reveal(x+k, y+p);
                        }
                    } catch {
                        continue;
                    }
                }
            }
        }
        if (this.numRevealed()==(this.rows*this.columns)-this.mines) {
            gamePhase=GamePhases.WON;
        }
    }

}

canvas.addEventListener("contextmenu", (e)=>{
    //e.preventDefault();
})

window.addEventListener("resize", ()=>{
    canvas.width=window.innerWidth*devicePixelRatio;
    canvas.height=window.innerHeight*devicePixelRatio;
    canvas.style.width=window.innerWidth+"px";
    canvas.style.height=window.innerHeight+"px";
    ctx.scale(devicePixelRatio, devicePixelRatio);
    drawBackground();
    if (gamePhase==GamePhases.MENU) {
        drawTitle();
        drawMenuButtons();
    } else if (gamePhase==GamePhases.PLAYING) {
        board.reposition();
        board.draw();
    }
})

window.addEventListener("mousemove", (e)=>{
    mouse={x: e.clientX, y: e.clientY};
    if (gamePhase==GamePhases.MENU) {
        mouseOnButton=false;
        for (const b of buttons) {
            if (mouse.x>b.x&&mouse.x<b.x+b.width&&mouse.y>b.y&&mouse.y<b.y+b.height) {
                mouseOver=b;
                mouseOnButton=true;
            }
        }
    } else if (gamePhase==GamePhases.PLAYING) {
        if (mouse.x>board.x+board.borderSize&&mouse.x<board.x+board.width-board.borderSize&&mouse.y>board.y+7*board.borderSize&&mouse.y<board.y+board.height-board.borderSize) {
            mouseInBoard=true;
        } else {
            mouseInBoard=false;
            mouseDownInBoard=false;
            for (const row of board.tiles) {
                for (const t of row) {
                    t.pressed=false;
                }
            }
        }
        if (mouseDownInBoard) {
            let j=Math.floor((mouse.x-board.x-board.borderSize)/32);
            let i=Math.floor((mouse.y-board.y-7*board.borderSize)/32);
            for (const row of board.tiles) {
                for (const t of row) {
                    if (t==board.tiles[i][j]&&!t.flagged) {
                        t.pressed=true;
                    } else {
                        t.pressed=false;
                    }
                }
            }
        }
        board.draw();
    }
})

window.addEventListener("mousedown", (e)=>{
    if (gamePhase==GamePhases.MENU) {
        let buttonPressed=true;
        if (mouseOnButton) {
            switch (mouseOver) {
                case easyB:
                    rows=9;
                    columns=9;
                    mines=10;
                    break;
                case mediumB:
                    rows=16;
                    columns=16;
                    mines=40;
                    break;
                case hardB:
                    rows=16;
                    columns=30;
                    mines=99;
                    break;
                case customB:

                    break;
                default:
                    buttonPressed=false;
                    break;
            }
            if (buttonPressed) {
                startPlaying();
            }
        }
    } else if (gamePhase==GamePhases.PLAYING) {
        if (e.button===0&&mouseInBoard) {
            mouseDownInBoard=true;
            let j=Math.floor((mouse.x-board.x-board.borderSize)/32);
            let i=Math.floor((mouse.y-board.y-7*board.borderSize)/32);
            for (const row of board.tiles) {
                    for (const t of row) {
                        if (t==board.tiles[i][j]&&!t.flagged) {
                            t.pressed=true;
                        } else {
                            t.pressed=false;
                        }
                    }
                }
            board.draw();
        } else if (e.button===2&&mouseInBoard) {
            let j=Math.floor((mouse.x-board.x-board.borderSize)/32);
            let i=Math.floor((mouse.y-board.y-7*board.borderSize)/32);
            if (!board.tiles[i][j].flagged) {
                board.tiles[i][j].flagged=true;
                board.numFlagged++;
            } else {
                board.tiles[i][j].flagged=false;
                board.numFlagged--;
            }
        }
    }
});

window.addEventListener("mouseup", ()=>{
    if (gamePhase==GamePhases.PLAYING) {
        if (mouseDownInBoard) {
            console.log("s")
            let j=Math.floor((mouse.x-board.x-board.borderSize)/32);
            let i=Math.floor((mouse.y-board.y-7*board.borderSize)/32);
            board.tiles[i][j].pressed=false;
            if (board.numRevealed()==0) {
                board.createMines(i, j);
            }
            if (!board.tiles[i][j].flagged) {
                board.reveal(i, j);
            }
        }
        mouseDownInBoard=false;
        board.draw();
    }
})

function drawSmileyFace(x, y, radius) {
    fillCircle(x, y, radius, "yellow");
    strokeCircle(x, y, radius, "black");
    if (mouseDownInBoard&&gamePhase==GamePhases.PLAYING) {
        fillCircle(x-radius/3, y-radius/3, radius/5, "black");
        fillCircle(x+radius/3, y-radius/3, radius/5, "black");
        strokeCircle(x, y+radius/2.5, radius*0.25, "black");
    } else if (gamePhase==GamePhases.LOST) {
        drawX(x-radius/3, y-radius/3, radius/3, "black");
        drawX(x+radius/3, y-radius/3, radius/3, "black");
        ctx.strokeStyle="black";
        ctx.beginPath();
        ctx.arc(x, y+radius*0.9, radius*0.75, 7.25*Math.PI/6, 10.75*Math.PI/6);
        ctx.stroke();
    } else if (gamePhase==GamePhases.WON) {
        fillCircle(x-radius/3, y-radius/3, radius/5, "black");
        fillCircle(x+radius/3, y-radius/3, radius/5, "black");
        ctx.strokeStyle="black";
        ctx.fillStyle="white";
        ctx.beginPath();
        ctx.arc(x, y+radius/6, radius/2, 0, Math.PI);
        ctx.lineTo(x+radius/2, y+radius/6)
        ctx.arc(x, y+radius/7, radius/2, 0, Math.PI/6);
        ctx.lineTo(x-Math.sqrt(3)*radius/4, y+11*radius/28);
        ctx.fill();
        ctx.stroke();
    } else {
        fillCircle(x-radius/3, y-radius/3, radius/7, "black");
        fillCircle(x+radius/3, y-radius/3, radius/7, "black");
        ctx.strokeStyle="black";
        ctx.beginPath();
        ctx.arc(x, y-radius/7, radius*0.7, -10.75*Math.PI/6, -7.25*Math.PI/6);
        ctx.stroke();
    }
}

function drawBackground() {
    let backgroundTiles=[];
    for (let i=0; i<=window.innerHeight/backgroundTileSize+backgroundTileSize/2; i++) {
        backgroundTiles.push([]);
        for (let j=0; j<=window.innerWidth/backgroundTileSize+backgroundTileSize/2; j++) {
            backgroundTiles[i][j]=new Tile(j*backgroundTileSize+(window.innerWidth%backgroundTileSize)/2-backgroundTileSize, i*backgroundTileSize+(window.innerHeight%backgroundTileSize)/2-backgroundTileSize, backgroundTileSize);
        }
    }
    for (const row of backgroundTiles) {
        for (const b of row) {
            b.drawFreshTile();
        }
    }
    ctx.fillStyle="rgb(5, 5, 5, 0.7)";
    ctx.fillRect(0, 0, window.innerWidth, window.innerHeight);
}

function shuffle(arr, length=arr.length-1) {
    for (let i=0; i<length; i++) {
        let j=Math.floor(Math.random()*(arr.length-1));
        [arr[i], arr[j]]=[arr[j], arr[i]];
    }
    return arr;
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

function draw3D(x, y, w, h, topLeftColor=lightGray, centerColor=gray, bottomRightColor=darkGray) {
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

function drawTitle() {
    let titleX=(window.innerWidth-titleBoardWidth)/2;
    let titleY=titleBoardHeight/2;
    draw3D(titleX, titleY, titleBoardWidth, titleBoardHeight);
    ctx.fillStyle="black";
    ctx.font="37px 'Press Start 2P'";
    ctx.textAlign="center";
    ctx.textBaseline="middle";
    ctx.fillText("Minesweeper", window.innerWidth/2, titleBoardHeight);
}

function drawMenuButtons() {
    for (const b of buttons) {
        draw3D(b.x, b.y, b.width, b.height);
        ctx.fillStyle="black";
        ctx.font="27px 'Press Start 2P'";
        ctx.textAlign="center";
        ctx.textBaseline="middle";
        ctx.fillText(b.t, window.innerWidth/2, b.y+b.height/2);
    }
}

function goToMenu() {
    gamePhase=GamePhases.MENU;

}

function startPlaying() {
    drawBackground();
    board=new Board(rows, columns, mines, tileSize, borderSize);
    gamePhase=GamePhases.PLAYING;
    board.draw();
}

const GamePhases=Object.freeze({MENU: "menu", PLAYING: "playing", LOST: "lost", WON: "won"});
const Styles=Object.freeze({LIGHT: "light", DARK: "dark"});
const GameModes=Object.freeze({EASY: "easy", MEDIUM: "medium", HARD: "hard", CUSTOM: "custom"});
const lightGray="rgb(255, 255, 255)";
const gray="rgb(192, 192, 192)";
const darkGray="rgb(128, 128, 128)";
const easyB={width: 200, height: 75, x: (window.innerWidth-200)/2, y: 200, t: "Easy"};
const mediumB={width: 200, height: 75, x: (window.innerWidth-200)/2, y: 325, t: "Medium"};
const hardB={width: 200, height: 75, x: (window.innerWidth-200)/2, y: 450, t: "Expert"};
const customB={width: 200, height: 75, x: (window.innerWidth-200)/2, y: 575, t: "Custom"};
const buttons=[easyB, mediumB, hardB, customB];
let mouse;
let mouseOver;
let mouseOnButton=true;
let mouseInBoard=false;
let mouseDownInBoard=false;
let rows=0;
let columns=0;
let maxRows=16;
let maxColumns=30;
let mines=0;
let tileSize=32;
let backgroundTileSize=24;
let borderSize=16;
let titleBoardWidth=450;
let titleBoardHeight=100;
let style=Styles.LIGHT;
/** @type {string} */ let gamePhase=GamePhases.MENU;
/** @type {string} */ let gameMode;
let board=new Board(rows, columns, mines, tileSize, borderSize);
canvas.width=window.innerWidth*devicePixelRatio;
canvas.height=window.innerHeight*devicePixelRatio;
canvas.style.width=window.innerWidth+"px";
canvas.style.height=window.innerHeight+"px";
ctx.scale(devicePixelRatio, devicePixelRatio);

drawBackground();
document.fonts.load("56px 'Press Start 2P'").then(()=>{
    drawTitle();
    drawMenuButtons();
})