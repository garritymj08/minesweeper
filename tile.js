//@ts-check
class Tile {

    constructor(x, y, size) {
        this.x=x;
        this.y=y;
        this.size=size;
        this.isMine=false;
        this.num=0;
        this.numColor="gray";
        this.pressed=false;
        this.revealed=false;
        this.flagged=false;
    }

    drawTile() {
        if (this.revealed) {
            this.drawEmptyTile();
            if (this.num!==0) {
                this.drawTileContents();
            }
        } else if (this.pressed) {
            this.drawEmptyTile();
        } else if (this.flagged) {
            this.drawFreshTile();
        } else {
            this.drawFreshTile();
        }
    }

    drawFreshTile(center="rgb(192, 192, 192)", topLeftEdge="rgb(255, 255, 255)", bottomRightEdge="rgb(128, 128, 128)") {
        draw3D(this.x, this.y, this.size, this.size, topLeftEdge, center, bottomRightEdge);
    }

    drawFlag() {
        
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
            ctx.arc(this.x+this.size/2, this.y+this.size/2, this.size*1/3, 0, 2*Math.PI);
        } else {
            ctx.fillStyle=this.numColor;
            ctx.textAlign="center";
            ctx.textBaseline="middle";
            ctx.fillText(String(this.num), this.x+this.size/2, this.y+this.size/2);
        }
        
    }

}