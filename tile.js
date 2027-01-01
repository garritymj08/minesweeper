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
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.scale(this.size, this.size);
        ctx.fillStyle="red";
        ctx.beginPath();
        for (let i=0.22; i<=0.55; i+=0.01) {
            let y=0.225+0.0175*Math.sin(i*20*Math.PI/3)
            ctx.lineTo(i, y);
        }
        for (let i=0.54; i>=0.21; i-=0.01) {
            let y=0.475+0.0175*Math.sin(i*20*Math.PI/3)
            ctx.lineTo(i, y);
        }
        ctx.lineTo(0.22, 0.225);
        ctx.fill();
        ctx.fillStyle="black";
        ctx.fillRect(0.535, 0.19, 0.1, 0.6);
        ctx.beginPath();
        ctx.arc(0.585, 0.19, 0.05, Math.PI, 0);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0.5, 1.05, 0.35, 7*Math.PI/6, 11*Math.PI/6)
        ctx.fill();
        ctx.restore();
    }

    drawMine() {
        ctx.fillStyle="black";
        ctx.beginPath();
        ctx.ellipse(this.x+this.size/2, this.y+this.size/2, this.size/20, this.size*0.425, 0, 0, 2*Math.PI);
        ctx.ellipse(this.x+this.size/2, this.y+this.size/2, this.size/20, this.size*0.425, Math.PI/4, 0, 2*Math.PI)
        ctx.ellipse(this.x+this.size/2, this.y+this.size/2, this.size/20, this.size*0.425, 3*Math.PI/4, 0, 2*Math.PI)
        ctx.ellipse(this.x+this.size/2, this.y+this.size/2, this.size/20, this.size*0.425, Math.PI/2, 0, 2*Math.PI);
        ctx.fill();
        let grad=ctx.createRadialGradient(this.x+this.size/2.5, this.y+this.size/2.5, 0, this.x+this.size/2, this.y+this.size/2, this.size/3.5);
        grad.addColorStop(0, "rgb(160, 160, 160)");
        grad.addColorStop(0.4, "rgb(100, 100, 100)")
        grad.addColorStop(0.85, "rgb(20, 20, 20)")
        grad.addColorStop(1, "rgb(2, 2, 2)");
        ctx.fillStyle=grad;
        ctx.beginPath();
        ctx.arc(this.x+this.size/2, this.y+this.size/2, this.size/3.5, 0, 2*Math.PI);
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
            this.drawMine();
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