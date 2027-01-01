//@ts-check
const canvas=/** @type {HTMLCanvasElement} */ (document.getElementById("c"));
const ctx=canvas.getContext("2d");
history.scrollRestoration="manual";
ctx.imageSmoothingEnabled=false;
canvas.style.display="block";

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
        this.x=(canvasWidth-this.width)/2
        this.y=Math.max(0, (canvasHeight-this.height)/2-100);
        this.tiles=[];
        for (let i=0; i<rows; i++) {
            this.tiles.push([]);
            for (let j=0; j<columns; j++) {
                this.tiles[i][j]=new Tile(j*32+this.x+this.borderSize, i*32+this.y+7*this.borderSize, i, j, tileSize);
            }
        }
    }

    reposition() {
        this.x=(canvasWidth-this.width)/2;
        this.y=Math.max(0, (canvasHeight-this.height)/2-100);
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
        draw3D(this.x+1.75*this.borderSize-3, this.y+1.5*this.borderSize-3, 5.5*this.borderSize+6, 4*this.borderSize+6, darkGray, gray, lightGray);
        draw3D(this.x+this.width-7.25*this.borderSize-3, this.y+1.5*this.borderSize-3, 5.5*this.borderSize+6, 4*this.borderSize+6, darkGray, gray, lightGray);
        drawCounter(this.x+7.25*this.borderSize, this.y+1.5*this.borderSize, 5.5*this.borderSize, 4*this.borderSize, String(this.mines-this.numFlagged), 3, 36);
        drawCounter(this.x+this.width-1.75*this.borderSize, this.y+1.5*this.borderSize, 5.5*this.borderSize, 4*this.borderSize, String(t), 3, 36);
        for (const row of this.tiles) {
            for (const t of row) {
                if (gamePhase==GamePhases.LOST&&t.isMine) {
                    t.revealed=true;
                }
                t.drawTile();
            }
        }
        menuB.x=(canvasWidth-200)/2;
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
        } else if (this.numRevealed()==(this.rows*this.columns)-this.mines) {
            gamePhase=GamePhases.WON;
            for (const row of this.tiles) {
                for (const t of row) {
                    if (t.isMine&&!t.flagged) {
                        t.flagged=true;
                        this.numFlagged++;
                    }
                }
            }
            switch (gameMode) {
                case GameModes.EASY:
                    if (typeof highScores.beginner=="string"||(typeof highScores.beginner=="number"&&t<highScores.beginner)) {
                        localStorage.setItem("beginnerHighScore", String(t));
                        highScores.beginner=Number(localStorage.getItem("beginnerHighScore"));
                    } 
                    break;
                case GameModes.MEDIUM:
                    if (typeof highScores.intermediate=="string"||(typeof highScores.intermediate=="number"&&t<highScores.intermediate)) {
                        localStorage.setItem("intermediateHighScore", String(t));
                        highScores.intermediate=Number(localStorage.getItem("intermediateHighScore"));
                    }
                    break;
                case GameModes.HARD:
                    if (typeof highScores.expert=="string"||(typeof highScores.expert=="number"&&t<highScores.expert)) {
                        localStorage.setItem("expertHighScore", String(t));
                        highScores.expert=Number(localStorage.getItem("expertHighScore"));
                    }
                    break;
                case GameModes.CUSTOM:
                    if (localStorage.getItem(customRows+"x"+customColumns+"+"+customMines)==null||t<Number(localStorage.getItem(customRows+"x"+customColumns+"+"+customMines))) {
                        localStorage.setItem(customRows+"x"+customColumns+"+"+customMines, String(t));
                    }
                    break;
            }
        }
        if (this.tiles[r][c].num==0&&!this.tiles[r][c].isMine) {
            for (let k=-1; k<2; k++) {
                for (let p=-1; p<2; p++) {
                    try {
                        if (!this.tiles[r+k][c+p].revealed&&!this.tiles[r+k][c+p].isMine&&!this.tiles[r+k][c+p].flagged) {
                            this.reveal(r+k, c+p);
                        }
                    } catch {
                        continue;
                    }
                }
            }
        }
    }

}

window.addEventListener("resize", ()=>{
    if (gamePhase==GamePhases.MENU) {
        canvasWidth=Math.max(visualViewport.width, titleBoardWidth*2.5);
        canvasHeight=Math.max(visualViewport.height, 75+customButtonHeight+362.5+titleBoardHeight);
        canvas.style.width=canvasWidth+"px";
        canvas.style.height=canvasHeight+"px";
        canvasWidth=Math.max(visualViewport.width, titleBoardWidth*2.5);
        canvasHeight=Math.max(visualViewport.height, 75+customButtonHeight+362.5+titleBoardHeight);
        canvas.style.width=canvasWidth+"px";
        canvas.style.height=canvasHeight+"px";
    } else if (gamePhase==GamePhases.PLAYING||gamePhase==GamePhases.WON||gamePhase==GamePhases.LOST) {
        canvasWidth=Math.max(visualViewport.width, board.width+200);
        canvasHeight=Math.max(visualViewport.height, board.height+300);
        canvas.style.width=canvasWidth+"px";
        canvas.style.height=canvasHeight+"px";
        canvasWidth=Math.max(visualViewport.width, board.width+200);
        canvasHeight=Math.max(visualViewport.height, board.height+300);
        canvas.style.width=canvasWidth+"px";
        canvas.style.height=canvasHeight+"px";
    }
    canvas.width=canvasWidth*devicePixelRatio;
    canvas.height=canvasHeight*devicePixelRatio;
    ctx.scale(devicePixelRatio, devicePixelRatio);
    window.scrollTo((canvasWidth-visualViewport.width)/2, (canvasHeight-visualViewport.height)/2);
    titleX=(canvasWidth-titleBoardWidth)/2;
    titleY=(canvasHeight-customButtonHeight-362.5-titleBoardHeight)/2;
    drawBackground();
    if (gamePhase==GamePhases.MENU) {
        defineMenuButtons();
        drawMenuPlates();
        drawTitle();
        drawHighScores();
        drawMenuButtons();
    } else if (gamePhase==GamePhases.PLAYING||gamePhase==GamePhases.LOST||gamePhase==GamePhases.WON) {
        board.reposition();
        board.draw();
        drawMenuButton();
    }
})

window.addEventListener("mousemove", (e)=>{
    mouse.x=e.offsetX;
    mouse.y=e.offsetY;
    if (gamePhase==GamePhases.MENU) {
        o.fill(false);
        if (contains(mouse.x, mouse.y, customB.x+customB.width*0.9/16+1, customB.y+customB.height/1.48, customB.width/8-2, customB.width/8-2)) {
            o[0]=true;
        } else if (contains(mouse.x, mouse.y, customB.x+customB.width*0.9/16+1, customB.y+customB.height/1.20875, customB.width/8-2, customB.width/8-2)) {
            o[1]=true;
        } else if (contains(mouse.x, mouse.y, customB.x+customB.width*3.1/16+1, customB.y+customB.height/1.48, customB.width/8-2, customB.width/8-2)) {
            o[2]=true;
        } else if (contains(mouse.x, mouse.y, customB.x+customB.width*3.1/16+1, customB.y+customB.height/1.20875, customB.width/8-2, customB.width/8-2)) {
            o[3]=true;
        } else if (contains(mouse.x, mouse.y, customB.x+customB.width*5.9/16+1, customB.y+customB.height/1.48, customB.width/8-2, customB.width/8-2)) {
            o[4]=true;
        } else if (contains(mouse.x, mouse.y, customB.x+customB.width*5.9/16+1, customB.y+customB.height/1.20875, customB.width/8-2, customB.width/8-2)) {
            o[5]=true;
        } else if (contains(mouse.x, mouse.y, customB.x+customB.width*8.1/16+1, customB.y+customB.height/1.48, customB.width/8-2, customB.width/8-2)) {
            o[6]=true;
        } else if (contains(mouse.x, mouse.y, customB.x+customB.width*8.1/16+1, customB.y+customB.height/1.20875, customB.width/8-2, customB.width/8-2)) {
            o[7]=true;
        } else if (contains(mouse.x, mouse.y, customB.x+customB.width*10.9/16+1, customB.y+customB.height/1.48, customB.width/8-2, customB.width/8-2)) {
            o[8]=true;
        } else if (contains(mouse.x, mouse.y, customB.x+customB.width*10.9/16+1, customB.y+customB.height/1.20875, customB.width/8-2, customB.width/8-2)) {
            o[9]=true;
        } else if (contains(mouse.x, mouse.y, customB.x+customB.width*13.1/16+1, customB.y+customB.height/1.48, customB.width/8-2, customB.width/8-2)) {
            o[10]=true;
        } else if (contains(mouse.x, mouse.y, customB.x+customB.width*13.1/16+1, customB.y+customB.height/1.20875, customB.width/8-2, customB.width/8-2)) {
            o[11]=true;
        } else {
            p.fill(false);
        }
        for (const b of mbuttons) {
            if (contains(mouse.x, mouse.y, b.x, b.y, b.width, b.height)) {
                b.o=true;
            } else {
                b.o=false;
                b.p=false;
            }
        }
        if (contains(mouse.x, mouse.y, customB.x, customB.y, customB.width, customB.height/4)) {
            customB.o=true;
        } else {
            customB.o=false;
            customB.p=false;
        }
        drawMenuButtons();
    } else if (gamePhase==GamePhases.PLAYING||gamePhase==GamePhases.LOST||gamePhase==GamePhases.WON) {
        if (contains(mouse.x, mouse.y, menuB.x, menuB.y, menuB.width, menuB.height)) {
            menuB.o=true;
        } else {
            menuB.o=false;
            menuB.p=false;
        }
        drawMenuButton();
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
    mouse.x=e.offsetX;
    mouse.y=e.offsetY;
    if (e.button===0&&gamePhase==GamePhases.MENU) {
        p.fill(false);
        for (let i=0; i<12; i++) {
            if (o[i]) {
                p[i]=true;
            }
        }
        for (const b of mbuttons) {
            if (contains(mouse.x, mouse.y, b.x, b.y, b.width, b.height)) {
                b.o=true;
            }
            if (b.o) {
                b.p=true;
            }
        }
        if (contains(mouse.x, mouse.y, customB.x, customB.y, customB.width, customB.height/4)) {
            customB.o=true;
        }
        if (customB.o) {
            customB.p=true;
        }
        drawMenuButtons();
    } else if (gamePhase==GamePhases.PLAYING||gamePhase==GamePhases.LOST||gamePhase==GamePhases.WON) {
        if (e.button===0&&menuB.o) {
            menuB.p=true;
            drawMenuButton();
        }
        if (gamePhase==GamePhases.PLAYING) {
            if (contains(mouse.x, mouse.y, board.x+board.borderSize, board.y+7*board.borderSize, board.width-2*board.borderSize, board.height-8*board.borderSize)) {
                mouseInBoard=true;
            }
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
                    board.draw();
                } else if (!board.tiles[i][j].revealed) {
                    board.tiles[i][j].flagged=false;
                    board.numFlagged--;
                    board.draw();
                }
            }
        }
    }
});

window.addEventListener("mouseup", (e)=>{
    mouse.x=e.offsetX;
    mouse.y=e.offsetY;
    if (e.button===0&&gamePhase==GamePhases.MENU) {
        if (p[0]) {
            customRows+=10;
        } else if (p[1]) {
            customRows-=10;
        } else if (p[2]) {
            customRows++;
        } else if (p[3]) {
            customRows--;
        } else if (p[4]) {
            customColumns+=10;
        } else if (p[5]) {
            customColumns-=10;
        } else if (p[6]) {
            customColumns++;
        } else if (p[7]) {
            customColumns--;
        } else if (p[8]) {
            customMines+=10;
        } else if (p[9]) {
            customMines-=10;
        } else if (p[10]) {
            customMines++;
        } else if (p[11]) {
            customMines--;
        }
        p.fill(false);
        customColumns=Math.min(maxColumns, Math.max(minColumns, customColumns));
        customRows=Math.min(maxRows, Math.max(minRows, customRows));
        customMines=Math.max(minMines, Math.min(Math.min(maxMines, Math.min(Math.floor(customRows*customColumns*0.85), customRows*customColumns-9)), customMines));
        for (const b of mbuttons) {
            if (b.p) {
                rows=b.r;
                columns=b.c;
                mines=b.m;
                b.o=false;
                b.p=false;
                gameMode=b.gm;
                startPlaying();
            }
        }
        if (customB.p) {
            rows=customRows;
            columns=customColumns;
            mines=customMines;
            customB.o=false;
            customB.p=false;
            gameMode=customB.gm;
            startPlaying();
        }
        drawMenuButtons();
    } else if (e.button===0&&gamePhase==GamePhases.PLAYING||gamePhase==GamePhases.WON||gamePhase==GamePhases.LOST) {
        if (menuB.p) {
            menuB.o=false;
            menuB.p=false;
            board.resetBoard();
            goToMenu();
        }
        if (gamePhase==GamePhases.PLAYING) {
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
    for (let i=0; i<=canvasHeight/backgroundTileSize+backgroundTileSize/2; i++) {
        backgroundTiles.push([]);
        for (let j=0; j<=canvasWidth/backgroundTileSize+backgroundTileSize/2; j++) {
            backgroundTiles[i][j]=new Tile(j*backgroundTileSize+(canvasWidth%backgroundTileSize)/2-backgroundTileSize, i*backgroundTileSize+(canvasHeight%backgroundTileSize)/2-backgroundTileSize, j, i, backgroundTileSize);
        }
    }
    for (const row of backgroundTiles) {
        for (const b of row) {
            b.drawFreshTile();
        }
    }
    ctx.fillStyle="rgb(0, 0, 0, 0.7)";
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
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
    draw3D(titleX-12, titleY-12, titleBoardWidth+24, titleBoardHeight+24);
    draw3D(titleX-9, titleY-9, titleBoardWidth+18, titleBoardHeight+18);
    draw3D(titleX-6, titleY-6, titleBoardWidth+12, titleBoardHeight+12);
    draw3D(titleX-3, titleY-3, titleBoardWidth+6, titleBoardHeight+6);
    draw3D(titleX, titleY, titleBoardWidth, titleBoardHeight);
    ctx.fillStyle="black";
    ctx.font="42px 'Press Start 2P'";
    ctx.textAlign="center";
    ctx.textBaseline="middle";
    ctx.fillText("MINESWEEPER", canvasWidth/2, titleY+titleBoardHeight/2);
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
    ctx.fillStyle="rgba(235, 0, 0, 0.15)";
    let digs="";
    for (let i=0; i<digits; i++) {
        digs+="8";
    }
    ctx.fillText(digs, x, y+height/2);
    ctx.fillStyle="rgb(235, 0, 0)"
    ctx.fillText(num, x, y+height/2);
}

function defineMenuButtons() {
    easyB={width: buttonWidth, height: 75, x: (canvasWidth-buttonWidth)/2, y: titleY+titleBoardHeight+62.5, t: "Beginner", p: false, o: false, r: 9, c: 9, m: 10, s: 27, gm: GameModes.EASY};
    mediumB={width: buttonWidth, height: 75, x: (canvasWidth-buttonWidth)/2, y: easyB.y+100, t: "Intermediate", p: false, o: false, r: 16, c: 16, m: 40, s:20, gm: GameModes.MEDIUM};
    hardB={width: buttonWidth, height: 75, x: (canvasWidth-buttonWidth)/2, y: easyB.y+200, t: "Expert", p: false, o: false, r: 16, c: 30, m: 99, s:28, gm: GameModes.HARD};
    customB={width: buttonWidth, height: customButtonHeight, x: (canvasWidth-buttonWidth)/2, y: easyB.y+300, t: "Custom", p: false, o: false, r: customRows, c: customColumns, m: customMines, s:28, gm: GameModes.CUSTOM};
    mbuttons=[easyB, mediumB, hardB];
}

function drawMenuButtons() {
    if (gamePhase==GamePhases.MENU) {
        drawHighScores();
        drawMenuPlates();
        drawTitle();
        for (const b of mbuttons) {
            b.x=(canvasWidth-buttonWidth)/2
            if (b.p) {
                draw3D(b.x-3, b.y-3, b.width+6, b.height+6, darkGray, gray, lightGray);
                draw3D(b.x, b.y, b.width, b.height, darkGray, gray, lightGray);
            } else {
                draw3D(b.x-3, b.y-3, b.width+6, b.height+6);
                draw3D(b.x, b.y, b.width, b.height);
            }
            ctx.fillStyle="black";
            ctx.font=b.s+"px 'Press Start 2P'";
            ctx.textAlign="center";
            ctx.textBaseline="middle";
            ctx.fillText(b.t, canvasWidth/2, b.y+b.height/2);
        }
        drawCustomButton();
    }
}

function drawPlusOrMinusButton(x, y, w, h, t, p=false) {
    if (p) {
        draw3D(x, y, w, h, darkGray, gray, lightGray);
    } else {
        draw3D(x, y, w, h);
    }
    ctx.fillStyle="black";
    ctx.font="8px 'Press Start 2P'";
    ctx.textAlign="center";
    ctx.textBaseline="middle";
    ctx.fillText(t, x+w/2, y+h/2);
    
}

function drawCustomButton() {
    customB.x=(canvasWidth-buttonWidth)/2
    if (customB.p) {
        draw3D(customB.x-3, customB.y-3, customB.width+6, customB.height+6, darkGray, gray, lightGray);
        draw3D(customB.x, customB.y, customB.width, customB.height, darkGray, gray, lightGray);
    } else {
        draw3D(customB.x-3, customB.y-3, customB.width+6, customB.height+6);
        draw3D(customB.x, customB.y, customB.width, customB.height);
    }
    ctx.fillStyle="black";
    ctx.font=customB.s+"px 'Press Start 2P'";
    ctx.textAlign="center";
    ctx.textBaseline="middle";
    ctx.fillText(customB.t, canvasWidth/2, customB.y+customB.height/7.5);
    draw3D(customB.x+customB.width*1/16-3.5, customB.y+customB.height/2.6-3.5, customB.width/4+7, customB.height/4+7, darkGray, gray, lightGray);
    draw3D(customB.x+customB.width*6/16-3.5, customB.y+customB.height/2.6-3.5, customB.width/4+7, customB.height/4+7, darkGray, gray, lightGray);
    draw3D(customB.x+customB.width*11/16-3.5, customB.y+customB.height/2.45-3.5, customB.width/4+7, customB.height/5+7, darkGray, gray, lightGray);
    drawCounter(customB.x+customB.width*5/16, customB.y+customB.height/2.6, customB.width/4, customB.height/4, customRows, 2, 37.5);
    drawCounter(customB.x+customB.width*10/16, customB.y+customB.height/2.6, customB.width/4, customB.height/4, customColumns, 2, 37.5);
    drawCounter(customB.x+customB.width*15/16, customB.y+customB.height/2.45, customB.width/4, customB.height/5, customMines, 3, 25);
    ctx.fillStyle="black";
    ctx.font="16px 'Press Start 2P'";
    ctx.textAlign="center";
    ctx.textBaseline="middle";
    ctx.fillText("Rows", customB.x+customB.width*3.1/16, customB.y+customB.height/3.3);
    ctx.fillText("Cols", customB.x+customB.width*8.1/16, customB.y+customB.height/3.3);
    ctx.font="14px 'Press Start 2P'";
    ctx.fillText("Mines", customB.x+customB.width*13.1/16, customB.y+customB.height/3.25);
    for (let i=0; i<3; i++) {
        drawPlusOrMinusButton(customB.x+customB.width*(0.9+5*i)/16+1, customB.y+customB.height/1.48, customB.width/8-2, customB.width/8-2, "+10", p[4*i]);
        drawPlusOrMinusButton(customB.x+customB.width*(0.9+5*i)/16+1, customB.y+customB.height/1.20875, customB.width/8-2, customB.width/8-2, "-10", p[1+4*i]);
        drawPlusOrMinusButton(customB.x+customB.width*(3.1+5*i)/16+1, customB.y+customB.height/1.48, customB.width/8-2, customB.width/8-2, "+1", p[2+4*i]);
        drawPlusOrMinusButton(customB.x+customB.width*(3.1+5*i)/16+1, customB.y+customB.height/1.20875, customB.width/8-2, customB.width/8-2, "-1", p[3+4*i]);
    }
}

function contains(px, py, x, y, w, h) {
    if (px>x&&px<x+w&&py>y&&py<y+h) {
        return true;
    } else {
        return false;
    }
}

function drawMenuButton() {
    menuB.x=(canvasWidth-200)/2;
    if (menuB.p) {
        draw3D(menuB.x-3, menuB.y-3, menuB.width+6, menuB.height+6, darkGray, gray, lightGray);
        draw3D(menuB.x, menuB.y, menuB.width, menuB.height, darkGray, gray, lightGray);
    } else {
        draw3D(menuB.x-3, menuB.y-3, menuB.width+6, menuB.height+6);
        draw3D(menuB.x, menuB.y, menuB.width, menuB.height);
    }
    ctx.fillStyle="black";
    ctx.font="27px 'Press Start 2P'";
    ctx.textAlign="center";
    ctx.textBaseline="middle";
    ctx.fillText(menuB.t, canvasWidth/2, menuB.y+menuB.height/2);
}

function drawMenuPlates() {
    draw3D((canvasWidth-buttonWidth)/2-15, easyB.y-15, buttonWidth+30, customB.y+customB.height-easyB.y+30);
    draw3D((canvasWidth-buttonWidth)/2-12, easyB.y-12, buttonWidth+24, customB.y+customB.height-easyB.y+24);
}

function drawHighScores() {
    let baseX=titleX-1.1*highscoreBoardWidth;
    let baseY=titleY+titleBoardHeight+40;
    draw3D(baseX-3, baseY-3, highscoreBoardWidth+6, highscoreBoardHeight+6);
    draw3D(baseX, baseY, highscoreBoardWidth, highscoreBoardHeight);
    draw3D(baseX+9, baseY+9, highscoreBoardWidth-18, 100);
    draw3D(baseX+12, baseY+12, highscoreBoardWidth-24, 94);
    for (let i=0; i<4; i++) {
        draw3D(baseX+12, baseY+119+112.5*i, highscoreBoardWidth-24, 105);
    }
    ctx.font="34px 'Press Start 2P'";
    ctx.fillStyle="black";
    ctx.textAlign="center";
    ctx.textBaseline="middle";
    ctx.fillText("HIGH", baseX+highscoreBoardWidth/2, baseY+40);
    ctx.fillText("SCORES", baseX+highscoreBoardWidth/2, baseY+80);
    ctx.font="23px 'Press Start 2P'";
    ctx.fillText("BEGINNER", baseX+highscoreBoardWidth/2, baseY+137.5);
    ctx.font="18px 'Press Start 2P'";
    ctx.fillText("INTERMEDIATE", baseX+highscoreBoardWidth/2, baseY+252.5);
    ctx.font="23px 'Press Start 2P'";
    ctx.fillText("EXPERT", baseX+highscoreBoardWidth/2, baseY+365);
    ctx.fillText("CUSTOM:", baseX+highscoreBoardWidth/2-25, baseY+477.5);
    ctx.fillText(customRows+"x"+customColumns, baseX+highscoreBoardWidth/2-50, baseY+507.5);
    ctx.fillText(String(customMines), baseX+highscoreBoardWidth/2-50, baseY+537.5);
    draw3D(baseX+highscoreBoardWidth/2-58, baseY+155, 116, 60, darkGray, gray, lightGray);
    drawCounter(baseX+highscoreBoardWidth/2+55, baseY+158, 110, 54, highScores.beginner, 3, 45);
    draw3D(baseX+highscoreBoardWidth/2-58, baseY+267.5, 116, 60, darkGray, gray, lightGray);
    drawCounter(baseX+highscoreBoardWidth/2+55, baseY+270.5, 110, 54, highScores.intermediate, 3, 45);
    draw3D(baseX+highscoreBoardWidth/2-58, baseY+380, 116, 60, darkGray, gray, lightGray);
    drawCounter(baseX+highscoreBoardWidth/2+55, baseY+383, 110, 54, highScores.expert, 3, 45);
    draw3D(baseX+highscoreBoardWidth/2+10, baseY+495, 95, 57.5, darkGray, gray, lightGray);
    drawCounter(baseX+highscoreBoardWidth/2+102, baseY+498, 89, 51.5, localStorage.getItem(customRows+"x"+customColumns+"+"+customMines)==null?"---":Number(localStorage.getItem(customRows+"x"+customColumns+"+"+customMines)), 3, 36.5);
}

function goToMenu() {
    gameMode=GameModes.NONE;
    gamePhase=GamePhases.MENU;
    window.dispatchEvent(new Event("resize"));
    drawBackground();
    drawMenuPlates();
    defineMenuButtons();
    document.fonts.load("56px 'Press Start 2P'").then(()=>{
        drawTitle();
        drawMenuButtons();
    })
}

function startPlaying() {
    customB.o=false;
    customB.p=false;
    gamePhase=GamePhases.PLAYING;
    drawBackground();
    board.width=columns*board.tileSize+2*board.borderSize;
    board.height=rows*board.tileSize+8*board.borderSize;
    window.dispatchEvent(new Event("resize"));
    board=new Board(rows, columns, mines, tileSize, borderSize);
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
function sizeCanvas() {

}

canvas.addEventListener("contextmenu", (e)=>{
    e.preventDefault();
})

const GamePhases=Object.freeze({MENU: "menu", PLAYING: "playing", LOST: "lost", WON: "won"});
const Styles=Object.freeze({LIGHT: "light", DARK: "dark"});
const GameModes=Object.freeze({NONE: "none", EASY: "easy", MEDIUM: "medium", HARD: "hard", CUSTOM: "custom"});
const lightGray="rgb(255, 255, 255)";
const gray="rgb(192, 192, 192)";
const darkGray="rgb(128, 128, 128)";

let highScores={beginner: localStorage.getItem("beginnerHighScore")!=null?Number(localStorage.getItem("beginnerHighScore")):"---", intermediate: localStorage.getItem("intermediateHighScore")!=null?Number(localStorage.getItem("intermediateHighScore")):"---", expert: localStorage.getItem("expertHighScore")!=null?Number(localStorage.getItem("expertHighScore")):"---"};
let customRows=9;
let customColumns=9;
let customMines=10;
let fontReady=false;
let startTime=0;
let t=0;
let mouse={x: 0, y: 0};
let mouseOver;
let mouseOnMenuButton=false;
let mouseInBoard=false;
let mouseDownInBoard=false;
let rows=0;
let columns=0;
let maxRows=50;
let maxColumns=50;
let maxMines=999;
let minRows=4;
let minColumns=9;
let minMines=1;
let mines=0;
let tileSize=32;
let buttonWidth=250;
let buttonHeight=75;
let customButtonHeight=225;
let backgroundTileSize=32;
let borderSize=16;
let style=Styles.LIGHT;
/** @type {string} */ let gamePhase=GamePhases.MENU;
/** @type {string} */ let gameMode;
let titleBoardWidth=500;
let titleBoardHeight=100;
let canvasWidth=Math.max(visualViewport.width, titleBoardWidth*2.5);
let canvasHeight=Math.max(visualViewport.height, 75+customButtonHeight+362.5+titleBoardHeight);
let titleX=(canvasWidth-titleBoardWidth)/2;
let titleY=(800-customButtonHeight-362.5-titleBoardHeight)/2;
let highscoreBoardWidth=250;
let highscoreBoardHeight=575;
let easyB={width: buttonWidth, height: 75, x: (canvasWidth-buttonWidth)/2, y: titleY+titleBoardHeight+62.5, t: "Beginner", p: false, o: false, r: 9, c: 9, m: 10, s: 27, gm: GameModes.EASY};
let mediumB={width: buttonWidth, height: 75, x: (canvasWidth-buttonWidth)/2, y: easyB.y+100, t: "Intermediate", p: false, o: false, r: 16, c: 16, m: 40, s:20, gm: GameModes.MEDIUM};
let hardB={width: buttonWidth, height: 75, x: (canvasWidth-buttonWidth)/2, y: easyB.y+200, t: "Expert", p: false, o: false, r: 16, c: 30, m: 99, s:28, gm: GameModes.HARD};
let customB={width: buttonWidth, height: customButtonHeight, x: (canvasWidth-buttonWidth)/2, y: easyB.y+300, t: "Custom", p: false, o: false, r: customRows, c: customColumns, m: customMines, s:28, gm: GameModes.CUSTOM};
let mbuttons=[easyB, mediumB, hardB];
let p1a=false, p1b=false, p2a=false, p2b=false, p3a=false, p3b=false, p4a=false, p4b=false, p5a=false, p5b=false, p6a=false, p6b=false, o1a=false, o1b=false, o2a=false, o2b=false, o3a=false, o3b=false, o4a=false, o4b=false, o5a=false, o5b=false, o6a=false, o6b=false;
let p=[p1a, p1b, p2a, p2b, p3a, p3b, p4a, p4b, p5a, p5b, p6a, p6b];
let o=[o1a, o1b, o2a, o2b, o3a, o3b, o4a, o4b, o5a, o5b, o6a, o6b];
canvas.style.width=canvasWidth+"px";
canvas.style.height=canvasHeight+"px";
canvasWidth=Math.max(visualViewport.width, titleBoardWidth*2.5);
canvasHeight=Math.max(visualViewport.height, 75+customButtonHeight+362.5+titleBoardHeight);
canvas.width=canvasWidth*devicePixelRatio;
canvas.height=canvasHeight*devicePixelRatio;
canvas.style.width=canvasWidth+"px";
canvas.style.height=canvasHeight+"px";
ctx.scale(devicePixelRatio, devicePixelRatio);
window.scrollTo((canvasWidth-visualViewport.width)/2, (canvasHeight-visualViewport.height)/2);
let board=new Board(rows, columns, mines, tileSize, borderSize);
let menuB={width: 200, height: 75, x: (canvasWidth-200)/2, y:board.y+board.height+50, t: "Menu", p: false, o: false};

loadSegmentedFont();
goToMenu();