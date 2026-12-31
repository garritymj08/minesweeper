//@ts-check
class Tile {

    constructor(x, y, row, column, size) {
        this.x=x;
        this.y=y;
        this.row=row;
        this.column=column
        this.size=size;
        this.isMine=false;
        this.num=0;
        this.pressed=false;
        this.revealed=false;
        this.flagged=false;
    }

    drawTile() {
        if (this.revealed) {
            this.drawEmptyTile();
            if (this.num!==0||this.isMine) {
                this.drawTileContents();
            }
        } else if (this.pressed) {
            this.drawEmptyTile();
        } else if (this.flagged) {
            this.drawFreshTile();
            this.drawFlag();
        } else {
            this.drawFreshTile();
        }
    }

    drawFreshTile(center="rgb(192, 192, 192)", topLeftEdge="rgb(255, 255, 255)", bottomRightEdge="rgb(128, 128, 128)") {
        draw3D(this.x, this.y, this.size, this.size, topLeftEdge, center, bottomRightEdge);
    }

    drawFlag() {
        ctx.fillStyle="red";
        ctx.beginPath();
        ctx.arc(this.x+this.size/2, this.y+this.size/2, this.size/3, 0, 2*Math.PI);
        ctx.fill();
    }

    drawEmptyTile(center="rgb(192, 192, 192)", edge="rgb(128, 128, 128)") {
        ctx.fillStyle=center;
        ctx.fillRect(this.x, this.y, this.size, this.size);
        ctx.strokeStyle=edge;
        ctx.strokeRect(this.x, this.y, this.size, this.size);
    }

    drawTileContents() {
        if (this.isMine) {
            ctx.fillStyle="black";
            ctx.beginPath();
            ctx.arc(this.x+this.size/2, this.y+this.size/2, this.size/3, 0, 2*Math.PI);
            ctx.fill();
        } else {
            switch (this.num) {
                case 1:
                    ctx.fillStyle="rgb(0, 0, 255)"
                    break;
                case 2:
                    ctx.fillStyle="rgb(0, 128, 0)"
                    break;
                case 3:
                    ctx.fillStyle="rgb(255, 0, 0)"
                    break;
                case 4:
                    ctx.fillStyle="rgb(0, 0, 128)"
                    break;
                case 5:
                    ctx.fillStyle="rgb(128, 0, 0)"
                    break;
                case 6:
                    ctx.fillStyle="rgb(0, 128, 128)"
                    break;
                case 7:
                    ctx.fillStyle="rgb(0, 0, 0)"
                    break;
                case 8:
                    ctx.fillStyle="rgb(128, 128, 128)"
                    break;
            }
            ctx.font="bold 24px 'Press Start 2P'";
            ctx.textAlign="center";
            ctx.textBaseline="middle";
            ctx.fillText(String(this.num), this.x+this.size/2, this.y+this.size/2);
        }
        
    }

}