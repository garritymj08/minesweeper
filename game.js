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
                this.tiles[i][j]=new Tile(j*32+this.x+this.borderSize, i*32+this.y+7*this.borderSize, i, j, tileSize);
            }
        }
    }

    reposition() {
        this.x=(window.innerWidth-this.width)/2;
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
        drawCounter(this.x+7*this.borderSize, this.y+1.5*this.borderSize, 5*this.borderSize, 4*this.borderSize, String(this.mines-this.numFlagged), 2, 48);
        drawCounter(this.x+this.width-1.75*this.borderSize, this.y+1.5*this.borderSize, 5.5*this.borderSize, 4*this.borderSize, String(t), 3, 36);
        for (const row of this.tiles) {
            for (const t of row) {
                if (gamePhase==GamePhases.LOST&&t.isMine) {
                    t.revealed=true;
                }
                t.drawTile();
            }
        }
        menuB.x=(window.innerWidth-200)/2;
        menuB.y=this.y+this.height+50;
        drawMenuButton();
    }

    resetBoard() {
        t=0;
        this.numFlagged=0;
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

    createMines(r, c) {
        let mines=[];
        for (let row=0; row<this.rows; row++) {
            for (let col=0; col<this.columns; col++) {
                if (Math.abs(c-col)>1||Math.abs(r-row)>1) {
                    mines.push(this.tiles[row][col]);
                }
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

    reveal(r, c) {
        this.tiles[r][c].pressed=false;
        this.tiles[r][c].revealed=true;
        if (this.tiles[r][c].isMine) {
            gamePhase=GamePhases.LOST;
        }
        if (this.tiles[r][c].num==0&&!this.tiles[r][c].isMine) {
            for (let k=-1; k<2; k++) {
                for (let p=-1; p<2; p++) {
                    try {
                        if (!this.tiles[r+k][c+p].revealed&&!this.tiles[r+k][c+p].isMine) {
                            this.reveal(r+k, c+p);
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
    e.preventDefault();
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
    } else if (gamePhase==GamePhases.PLAYING||gamePhase==GamePhases.LOST||gamePhase==GamePhases.WON) {
        board.reposition();
        board.draw();
        drawMenuButton();
    }
})

window.addEventListener("mousemove", (e)=>{
    mouse={x: e.clientX, y: e.clientY};
    if (gamePhase==GamePhases.MENU) {
        o.fill(false);
        if (contains(mouse.x, mouse.y, customB.x+customB.width*0.9/16+1, customB.y+customB.height/1.48, customB.width/8-2, customB.width/8-2)) {
            o1a=true;
        } else if (contains(mouse.x, mouse.y, customB.x+customB.width*0.9/16+1, customB.y+customB.height/1.20875, customB.width/8-2, customB.width/8-2)) {
            o1b=true;
        } else if (contains(mouse.x, mouse.y, customB.x+customB.width*3.1/16+1, customB.y+customB.height/1.48, customB.width/8-2, customB.width/8-2)) {
            o2a=true;
        } else if (contains(mouse.x, mouse.y, customB.x+customB.width*3.1/16+1, customB.y+customB.height/1.20875, customB.width/8-2, customB.width/8-2)) {
            o2b=true;
        } else if (contains(mouse.x, mouse.y, customB.x+customB.width*5.9/16+1, customB.y+customB.height/1.48, customB.width/8-2, customB.width/8-2)) {
            o3a=true;
        } else if (contains(mouse.x, mouse.y, customB.x+customB.width*5.9/16+1, customB.y+customB.height/1.20875, customB.width/8-2, customB.width/8-2)) {
            o3b=true;
        } else if (contains(mouse.x, mouse.y, customB.x+customB.width*8.1/16+1, customB.y+customB.height/1.48, customB.width/8-2, customB.width/8-2)) {
            o4a=true;
        } else if (contains(mouse.x, mouse.y, customB.x+customB.width*8.1/16+1, customB.y+customB.height/1.20875, customB.width/8-2, customB.width/8-2)) {
            o4b=true;
        } else if (contains(mouse.x, mouse.y, customB.x+customB.width*10.9/16+1, customB.y+customB.height/1.48, customB.width/8-2, customB.width/8-2)) {
            o5a=true;
        } else if (contains(mouse.x, mouse.y, customB.x+customB.width*10.9/16+1, customB.y+customB.height/1.20875, customB.width/8-2, customB.width/8-2)) {
            o5b=true;
        } else if (contains(mouse.x, mouse.y, customB.x+customB.width*13.1/16+1, customB.y+customB.height/1.48, customB.width/8-2, customB.width/8-2)) {
            o6a=true;
        } else if (contains(mouse.x, mouse.y, customB.x+customB.width*13.1/16+1, customB.y+customB.height/1.20875, customB.width/8-2, customB.width/8-2)) {
            o6b=true;
        }
        mouseOnButtonM=false;
        for (const b of mbuttons) {
            if (mouse.x>b.x&&mouse.x<b.x+b.width&&mouse.y>b.y&&mouse.y<b.y+b.height) {
                b.o=true;
                mouseOver=b;
                mouseOnButtonM=true;
            }
        }
    } else if (gamePhase==GamePhases.PLAYING||gamePhase==GamePhases.LOST||gamePhase==GamePhases.WON) {
        if (mouse.x>menuB.x&&mouse.x<menuB.x+menuB.width&&mouse.y>menuB.y&&mouse.y<menuB.y+menuB.height) {
            mouseOnMenuButton=true;
        } else {
            mouseOnMenuButton=false;
        }
        if (gamePhase==GamePhases.PLAYING) {
            if (mouse.x>board.x&&mouse.x<board.x+board.width&&mouse.y>board.y&&mouse.y<board.y+board.height) {
                board.draw();
            }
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
                board.draw();
            }
        }
    }
})

window.addEventListener("mousedown", (e)=>{
    mouse={x: e.clientX, y: e.clientY};
    if (gamePhase==GamePhases.MENU) {
        if (o1a&&contains(mouse.x, mouse.y, customB.x+customB.width*0.9/16+1, customB.y+customB.height/1.48, customB.width/8-2, customB.width/8-2)) {
            p1a=true;
        } else if (o1b&&contains(mouse.x, mouse.y, customB.x+customB.width*0.9/16+1, customB.y+customB.height/1.20875, customB.width/8-2, customB.width/8-2)) {
            p1b=true;
        } else if (o2a&&contains(mouse.x, mouse.y, customB.x+customB.width*3.1/16+1, customB.y+customB.height/1.48, customB.width/8-2, customB.width/8-2)) {
            p2a=true;
        } else if (o2b&&contains(mouse.x, mouse.y, customB.x+customB.width*3.1/16+1, customB.y+customB.height/1.20875, customB.width/8-2, customB.width/8-2)) {
            p2b=true;
        } else if (o3a&&contains(mouse.x, mouse.y, customB.x+customB.width*5.9/16+1, customB.y+customB.height/1.48, customB.width/8-2, customB.width/8-2)) {
            p3a=true;
        } else if (o3b&&contains(mouse.x, mouse.y, customB.x+customB.width*5.9/16+1, customB.y+customB.height/1.20875, customB.width/8-2, customB.width/8-2)) {
            p3b=true;
        } else if (o4a&&contains(mouse.x, mouse.y, customB.x+customB.width*8.1/16+1, customB.y+customB.height/1.48, customB.width/8-2, customB.width/8-2)) {
            p4a=true;
        } else if (o4b&&contains(mouse.x, mouse.y, customB.x+customB.width*8.1/16+1, customB.y+customB.height/1.20875, customB.width/8-2, customB.width/8-2)) {
            p4b=true;
        } else if (o5a&&contains(mouse.x, mouse.y, customB.x+customB.width*10.9/16+1, customB.y+customB.height/1.48, customB.width/8-2, customB.width/8-2)) {
            p5a=true;
        } else if (o5b&&contains(mouse.x, mouse.y, customB.x+customB.width*10.9/16+1, customB.y+customB.height/1.20875, customB.width/8-2, customB.width/8-2)) {
            p5b=true;
        } else if (o6a&&contains(mouse.x, mouse.y, customB.x+customB.width*13.1/16+1, customB.y+customB.height/1.48, customB.width/8-2, customB.width/8-2)) {
            p6a=true;
        } else if (o6b&&contains(mouse.x, mouse.y, customB.x+customB.width*13.1/16+1, customB.y+customB.height/1.20875, customB.width/8-2, customB.width/8-2)) {
            p6b=true;
        } else if (contains(mouse.x, mouse.y, customB.x, customB.y, customB.width, 50)) {
            rows=customRows;
            columns=customColumns;
            mines=customMines;
            startPlaying();
        }
        let buttonPressed=true;
        if (mouseOnButtonM) {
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
                default:
                    buttonPressed=false;
                    break;
            }
            if (buttonPressed) {
                startPlaying();
            }
        }
        drawMenuButtons();
    } else if (gamePhase==GamePhases.PLAYING||gamePhase==GamePhases.LOST||gamePhase==GamePhases.WON) {
        if (mouseOnMenuButton) {
            board.resetBoard();
            goToMenu();
        }
        if (gamePhase==GamePhases.PLAYING) {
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
            } else if (e.button===2&&mouseInBoard&&board.numRevealed()>0) {
                let j=Math.floor((mouse.x-board.x-board.borderSize)/32);
                let i=Math.floor((mouse.y-board.y-7*board.borderSize)/32);
                if (!board.tiles[i][j].flagged&&!board.tiles[i][j].revealed) {
                    board.tiles[i][j].flagged=true;
                    board.numFlagged++;
                } else if (!board.tiles[i][j].revealed) {
                    board.tiles[i][j].flagged=false;
                    board.numFlagged--;
                }
            }
        }
    }
});

window.addEventListener("mouseup", ()=>{
    if (gamePhase==GamePhases.MENU) {
        if (p1a&&contains(mouse.x, mouse.y, customB.x+customB.width*0.9/16+1, customB.y+customB.height/1.48, customB.width/8-2, customB.width/8-2)) {
            customRows+=10;
            p1a=false;
        } else if (p1b&&contains(mouse.x, mouse.y, customB.x+customB.width*0.9/16+1, customB.y+customB.height/1.20875, customB.width/8-2, customB.width/8-2)) {
            customRows-=10;
            p1b=false;
        } else if (p2a&&contains(mouse.x, mouse.y, customB.x+customB.width*3.1/16+1, customB.y+customB.height/1.48, customB.width/8-2, customB.width/8-2)) {
            customRows++;
            p2a=false;
        } else if (p2b&&contains(mouse.x, mouse.y, customB.x+customB.width*3.1/16+1, customB.y+customB.height/1.20875, customB.width/8-2, customB.width/8-2)) {
            customRows--;
            p2b=false;
        } else if (p3a&&contains(mouse.x, mouse.y, customB.x+customB.width*5.9/16+1, customB.y+customB.height/1.48, customB.width/8-2, customB.width/8-2)) {
            customColumns+=10;
            p3a=false;
        } else if (p3b&&contains(mouse.x, mouse.y, customB.x+customB.width*5.9/16+1, customB.y+customB.height/1.20875, customB.width/8-2, customB.width/8-2)) {
            customColumns-=10;
            p3b=false;
        } else if (p4a&&contains(mouse.x, mouse.y, customB.x+customB.width*8.1/16+1, customB.y+customB.height/1.48, customB.width/8-2, customB.width/8-2)) {
            customColumns++;
            p4a=false;
        } else if (p4b&&contains(mouse.x, mouse.y, customB.x+customB.width*8.1/16+1, customB.y+customB.height/1.20875, customB.width/8-2, customB.width/8-2)) {
            customColumns--;
            p4b=false;
        } else if (p5a&&contains(mouse.x, mouse.y, customB.x+customB.width*10.9/16+1, customB.y+customB.height/1.48, customB.width/8-2, customB.width/8-2)) {
            customMines+=10;
            p5a=false;
        } else if (p5b&&contains(mouse.x, mouse.y, customB.x+customB.width*10.9/16+1, customB.y+customB.height/1.20875, customB.width/8-2, customB.width/8-2)) {
            customMines-=10;
            p5b=false;
        } else if (p6a&&contains(mouse.x, mouse.y, customB.x+customB.width*13.1/16+1, customB.y+customB.height/1.48, customB.width/8-2, customB.width/8-2)) {
            customMines++;
            p6a=false;
        } else if (p6b&&contains(mouse.x, mouse.y, customB.x+customB.width*13.1/16+1, customB.y+customB.height/1.20875, customB.width/8-2, customB.width/8-2)) {
            customMines--;
            p6b=false;
        }
        customColumns=Math.min(maxColumns, Math.max(minColumns, customColumns));
        customRows=Math.min(maxRows, Math.max(minRows, customRows));
        customMines=Math.max(minMines, Math.min(Math.min(maxMines, customRows*customColumns-9), customMines));
        drawMenuButtons();
    } else if (gamePhase==GamePhases.PLAYING) {
        if (mouseDownInBoard) {
            let c=Math.floor((mouse.x-board.x-board.borderSize)/32);
            let r=Math.floor((mouse.y-board.y-7*board.borderSize)/32);
            board.tiles[r][c].pressed=false;
            if (board.numRevealed()==0) {
                board.createMines(r, c);
                requestAnimationFrame(startTimer);
                requestAnimationFrame(timer);
            }
            if (!board.tiles[r][c].flagged) {
                board.reveal(r, c);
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
            backgroundTiles[i][j]=new Tile(j*backgroundTileSize+(window.innerWidth%backgroundTileSize)/2-backgroundTileSize, i*backgroundTileSize+(window.innerHeight%backgroundTileSize)/2-backgroundTileSize, j, i, backgroundTileSize);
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

function shuffle(arr, length=arr.length) {
    for (let i=0; i<length; i++) {
        let j=Math.floor(Math.random()*(arr.length-i)+i);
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
    ctx.font="42px 'Press Start 2P'";
    ctx.textAlign="center";
    ctx.textBaseline="middle";
    ctx.fillText("MINESWEEPER", window.innerWidth/2, titleBoardHeight);
}

async function loadSegmentedFont() {
    const segFont=new FontFace("DSEG7", "url(https://cdn.jsdelivr.net/npm/dseg@0.46.0/fonts/DSEG7-Classic/DSEG7Classic-Bold.woff2)");
    await segFont.load();
    document.fonts.add(segFont);
    fontReady=true;
}

//(x, y) should be top right corner of rectangle
function drawCounter(x, y, width, height, num, digits, size) {
    ctx.fillStyle="black";
    ctx.fillRect(x, y, -width, height);
    if (!fontReady) {
        setTimeout(()=>drawCounter(x, y, width, height, num, digits, size), 50);
        return;
    }
    ctx.font=size+"px DSEG7";
    ctx.textAlign="right";
    ctx.textBaseline="middle";
    ctx.fillStyle="rgba(235, 0, 0, 0.175)";
    let digs="";
    for (let i=0; i<digits; i++) {
        digs+="8";
    }
    ctx.fillText(digs, x, y+height/2);
    ctx.fillStyle="rgb(235, 0, 0)"
    ctx.fillText(num, x, y+height/2);
}

function drawMenuButtons() {
    if (gamePhase==GamePhases.MENU) {
        for (const b of mbuttons) {
            b.x=(window.innerWidth-200)/2
            draw3D(b.x, b.y, b.width, b.height);
            ctx.fillStyle="black";
            ctx.font="27px 'Press Start 2P'";
            ctx.textAlign="center";
            ctx.textBaseline="middle";
            ctx.fillText(b.t, window.innerWidth/2, b.y+b.height/2);
        }
        drawCustomButton();
    }
}

function drawPlusOrMinusButton(x, y, w, h, t="", p=false) {
    if (p) {
        draw3D(x, y, w, h, darkGray, gray, lightGray);
    } else {
        draw3D(x, y, w, h);
    }
    ctx.strokeStyle="black";
    ctx.beginPath();
    if (t=="plus") {
        ctx.moveTo(x+w/2, y+5);
        ctx.lineTo(x+w/2, y+h-5);
    }
    ctx.moveTo(x+4.5, y+h/2);
    ctx.lineTo(x+w-4.5, y+h/2);
    ctx.stroke();
}

function drawCustomButton() {
    customB.x=(window.innerWidth-200)/2
    if (customB.p) {
        draw3D(customB.x, customB.y, customB.width, customB.height, darkGray, gray, lightGray);
    } else {
        draw3D(customB.x, customB.y, customB.width, customB.height);
    }
    ctx.fillStyle="black";
    ctx.font="27px 'Press Start 2P'";
    ctx.textAlign="center";
    ctx.textBaseline="middle";
    ctx.fillText(customB.t, window.innerWidth/2, customB.y+customB.height/7);
    draw3D(customB.x+customB.width*1/16-3.5, customB.y+customB.height/2.6-3.5, customB.width/4+7, customB.height/4+7, darkGray, gray, lightGray);
    draw3D(customB.x+customB.width*6/16-3.5, customB.y+customB.height/2.6-3.5, customB.width/4+7, customB.height/4+7, darkGray, gray, lightGray);
    draw3D(customB.x+customB.width*11/16-3.5, customB.y+customB.height/2.6-3.5, customB.width/4+7, customB.height/4+7, darkGray, gray, lightGray);
    drawCounter(customB.x+customB.width*5/16, customB.y+customB.height/2.6, customB.width/4, customB.height/4, customRows, 2, 31);
    drawCounter(customB.x+customB.width*10/16, customB.y+customB.height/2.6, customB.width/4, customB.height/4, customColumns, 2, 31);
    drawCounter(customB.x+customB.width*15/16, customB.y+customB.height/2.6, customB.width/4, customB.height/4, customMines, 2, 31);
    ctx.fillStyle="black";
    ctx.font="13px 'Press Start 2P'";
    ctx.textAlign="center";
    ctx.textBaseline="middle";
    ctx.fillText("Rows", customB.x+customB.width*3.1/16, customB.y+customB.height/3.3);
    ctx.fillText("Cols", customB.x+customB.width*8.1/16, customB.y+customB.height/3.3);
    ctx.font="11px 'Press Start 2P'";
    ctx.fillText("Mines", customB.x+customB.width*13.1/16, customB.y+customB.height/3.25);
    drawPlusOrMinusButton(customB.x+customB.width*0.9/16+1, customB.y+customB.height/1.48, customB.width/8-2, customB.width/8-2, "plus", p1a);
    drawPlusOrMinusButton(customB.x+customB.width*0.9/16+1, customB.y+customB.height/1.20875, customB.width/8-2, customB.width/8-2, "", p1b);
    drawPlusOrMinusButton(customB.x+customB.width*3.1/16+1, customB.y+customB.height/1.48, customB.width/8-2, customB.width/8-2, "plus", p2a);
    drawPlusOrMinusButton(customB.x+customB.width*3.1/16+1, customB.y+customB.height/1.20875, customB.width/8-2, customB.width/8-2, "", p2b);
    drawPlusOrMinusButton(customB.x+customB.width*5.9/16+1, customB.y+customB.height/1.48, customB.width/8-2, customB.width/8-2, "plus", p3a);
    drawPlusOrMinusButton(customB.x+customB.width*5.9/16+1, customB.y+customB.height/1.20875, customB.width/8-2, customB.width/8-2, "", p3b);
    drawPlusOrMinusButton(customB.x+customB.width*8.1/16+1, customB.y+customB.height/1.48, customB.width/8-2, customB.width/8-2, "plus", p4a);
    drawPlusOrMinusButton(customB.x+customB.width*8.1/16+1, customB.y+customB.height/1.20875, customB.width/8-2, customB.width/8-2, "", p4b);
    drawPlusOrMinusButton(customB.x+customB.width*10.9/16+1, customB.y+customB.height/1.48, customB.width/8-2, customB.width/8-2, "plus", p5a);
    drawPlusOrMinusButton(customB.x+customB.width*10.9/16+1, customB.y+customB.height/1.20875, customB.width/8-2, customB.width/8-2, "", p5b);
    drawPlusOrMinusButton(customB.x+customB.width*13.1/16+1, customB.y+customB.height/1.48, customB.width/8-2, customB.width/8-2, "plus", p6a);
    drawPlusOrMinusButton(customB.x+customB.width*13.1/16+1, customB.y+customB.height/1.20875, customB.width/8-2, customB.width/8-2, "", p6b);
}

function contains(px, py, x, y, w, h) {
    if (px>x&&px<x+w&&py>y&&py<y+h) {
        return true;
    } else {
        return false;
    }
}

function drawMenuButton() {
        menuB.x=(window.innerWidth-200)/2;
        draw3D(menuB.x, menuB.y, menuB.width, menuB.height);
        ctx.fillStyle="black";
        ctx.font="27px 'Press Start 2P'";
        ctx.textAlign="center";
        ctx.textBaseline="middle";
        ctx.fillText(menuB.t, window.innerWidth/2, menuB.y+menuB.height/2);
}

function goToMenu() {
    gamePhase=GamePhases.MENU;
    customRows=minRows;
    customColumns=minColumns;
    customMines=minMines;
    drawBackground();
    document.fonts.load("56px 'Press Start 2P'").then(()=>{
        drawTitle();
        drawMenuButtons();
    })
}

function startPlaying() {
    drawBackground();
    board=new Board(rows, columns, mines, tileSize, borderSize);
    gamePhase=GamePhases.PLAYING;
    board.draw();
}

function startTimer(time) {
    startTime=time/1000;
}

function timer(time) {
    if (gamePhase!=GamePhases.PLAYING||t===999) return;
    if ((time/1000-startTime)-t>0.9){
        t=Math.floor(time/1000-startTime);
        board.draw();
    }
    requestAnimationFrame(timer)
}

const GamePhases=Object.freeze({MENU: "menu", PLAYING: "playing", LOST: "lost", WON: "won"});
const Styles=Object.freeze({LIGHT: "light", DARK: "dark"});
const GameModes=Object.freeze({EASY: "easy", MEDIUM: "medium", HARD: "hard", CUSTOM: "custom"});
const lightGray="rgb(255, 255, 255)";
const gray="rgb(192, 192, 192)";
const darkGray="rgb(128, 128, 128)";
const easyB={width: 200, height: 75, x: (window.innerWidth-200)/2, y: 200, t: "Easy", p: false, o: false};
const mediumB={width: 200, height: 75, x: (window.innerWidth-200)/2, y: 300, t: "Medium", p: false, o: false};
const hardB={width: 200, height: 75, x: (window.innerWidth-200)/2, y: 400, t: "Expert", p: false, o: false};
const customB={width: 200, height: 185, x: (window.innerWidth-200)/2, y: 500, t: "Custom", p: false, o: false};
const mbuttons=[easyB, mediumB, hardB];
let p1a, p1b, p2a, p2b, p3a, p3b, p4a, p4b, p5a, p5b, p6a, p6b, o1a, o1b, o2a, o2b, o3a, o3b, o4a, o4b, o5a, o5b, o6a, o6b;
let p=[];
let o=[];
let customRows=1;
let customColumns=1;
let customMines=1;
let fontReady=false;
let startTime=0;
let t=0;
let mouse;
let mouseOver;
let mouseOnButtonM=true;
let mouseOnMenuButton=false;
let mouseInBoard=false;
let mouseDownInBoard=false;
let rows=0;
let columns=0;
let maxRows=16;
let maxColumns=30;
let maxMines=99;
let minRows=4;
let minColumns=9;
let minMines=1;
let mines=0;
let tileSize=32;
let backgroundTileSize=24;
let borderSize=16;
let titleBoardWidth=500;
let titleBoardHeight=100;
let style=Styles.LIGHT;
/** @type {string} */ let gamePhase=GamePhases.MENU;
/** @type {string} */ let gameMode;
let board=new Board(rows, columns, mines, tileSize, borderSize);
let menuB={width: 200, height: 75, x: (window.innerWidth-200)/2, y:board.y+board.height+50, t: "Menu", p: false, o: false};
canvas.width=window.innerWidth*devicePixelRatio;
canvas.height=window.innerHeight*devicePixelRatio;
canvas.style.width=window.innerWidth+"px";
canvas.style.height=window.innerHeight+"px";
ctx.scale(devicePixelRatio, devicePixelRatio);

loadSegmentedFont();
goToMenu();