class EscenaJuego extends Phaser.Scene {
    
    constructor() {
    
        super({ key: 'EscenaJuego' }); //identificador
        
        // Variables de la escena
        this.score = 0;
        this.vidas = 3;
        this.estado = 'INICIO'; 
        this.arregloVidas = [];
        this.isCortando = false;

        this.coloresJugo = {
            'sandia': 0xff0000,   
            'frutilla': 0xff0077, 
            'coco': 0xffffff      
        };
    }

    preload() {
        // recursos graficos
        this.load.image('fondo', 'assets/fondo.png');
        this.load.image('sandia', 'assets/sandia.png');
        this.load.image('sandia_mitad1', 'assets/sandiamitad1.png');
        this.load.image('sandia_mitad2', 'assets/sandiamitad2.png');
        this.load.image('frutilla', 'assets/frutilla.png');
        this.load.image('frutilla_mitad1', 'assets/frutillamitad1.png');
        this.load.image('frutilla_mitad2', 'assets/frutillamitad2.png');
        this.load.image('coco', 'assets/cocos.png');
        this.load.image('coco_mitad1', 'assets/cocMit1.png');
        this.load.image('coco_mitad2', 'assets/cocMit2.png');
        this.load.image('bomba', 'assets/bomba.png');
    }

    create() {
        this.add.image(400, 300, 'fondo').setScale(1);

        //dibujamos gotitas
        let graficosGotas = this.make.graphics({x: 0, y: 0, add: false});
        graficosGotas.fillStyle(0xffffff);
        graficosGotas.fillCircle(10, 10, 10); 
        graficosGotas.generateTexture('gota', 20, 20);

        this.frutas = this.physics.add.group();

        this.add.image(40, 40, 'sandia').setScale(0.15); 
        this.scoreText = this.add.text(80, 20, '0', { 
            fontSize: '45px', fill: '#ffcc00', fontStyle: 'bold', stroke: '#000', strokeThickness: 6 
        });

        this.arregloVidas = []; 
        for (let i = 0; i < 3; i++) {
            let equis = this.add.text(650 + (i * 40), 20, 'X', { 
                fontSize: '40px', fill: '#ffffff', fontStyle: 'bold', stroke: '#000', strokeThickness: 6 
            });
            this.arregloVidas.push(equis);
        }

        this.configurarBotones();
        this.configurarEspada();

        this.timerFrutas = this.time.addEvent({
            delay: 1200,
            callback: this.lanzarObjeto,
            callbackScope: this,
            loop: true,
            paused: true 
        });
    }

    update() {
        if (this.estado !== 'JUGANDO') return; 

        this.frutas.children.iterate((objeto) => {
            if (objeto && objeto.y > 700) {
                if (!objeto.getData('esBomba')) {
                    this.perderVida(); 
                }
                objeto.destroy();
            }
        });
    }

    configurarBotones() {
        //interaccion con los botones
        this.btnPausa = this.add.text(400, 30, 'PAUSA', { 
            fontSize: '25px', fill: '#ffffff', fontStyle: 'bold', stroke: '#000', strokeThickness: 4 
        }).setOrigin(0.5).setInteractive().setVisible(false);

        this.btnPausa.on('pointerdown', () => {
            if (this.estado === 'JUGANDO') {
                this.estado = 'PAUSA';
                this.physics.pause(); 
                this.timerFrutas.paused = true; 
                this.btnPausa.setText('REANUDAR');
            } else if (this.estado === 'PAUSA') {
                this.estado = 'JUGANDO';
                this.physics.resume();
                this.timerFrutas.paused = false;
                this.btnPausa.setText('PAUSA');
            }
        });

        this.btnInicio = this.add.text(400, 300, 'INICIAR JUEGO', { 
            fontSize: '50px', fill: '#00ff00', fontStyle: 'bold', stroke: '#000', strokeThickness: 8 
        }).setOrigin(0.5).setInteractive(); 

        this.btnInicio.on('pointerdown', () => {
            this.estado = 'JUGANDO';
            this.btnInicio.setVisible(false);
            this.btnPausa.setVisible(true);
            this.timerFrutas.paused = false; 
        });
    }

    configurarEspada() {
        this.trazoCortando = this.add.graphics();
        this.lineaCorte = new Phaser.Geom.Line(0, 0, 0, 0);
        
        this.input.on('pointerdown', (pointer) => {
            if (this.estado !== 'JUGANDO') return; 
            this.isCortando = true;
            this.lineaCorte.setTo(pointer.x, pointer.y, pointer.x, pointer.y);
        });

        this.input.on('pointerup', () => {
            this.isCortando = false;
            this.trazoCortando.clear();
        });

        this.input.on('pointermove', (pointer) => {
            if (this.isCortando && this.estado === 'JUGANDO') {
                this.lineaCorte.x2 = pointer.x;
                this.lineaCorte.y2 = pointer.y;

                this.trazoCortando.clear();
                this.trazoCortando.lineStyle(6, 0xffffff, 0.8);
                this.trazoCortando.strokeLineShape(this.lineaCorte);

                this.revisarCortes();

                this.lineaCorte.x1 = pointer.x;
                this.lineaCorte.y1 = pointer.y;
            }
        });
    }

    lanzarObjeto() {
        // Generador de entidades físicas con propiedades aleatorias
        let x = Phaser.Math.Between(100, 700);
        let y = 650;
        
        let esBomba = Phaser.Math.Between(0, 100) > 85;
        let tiposDeFruta = ['sandia', 'frutilla', 'coco'];
        let frutaElegida = Phaser.Math.RND.pick(tiposDeFruta);
        
        let tipo = esBomba ? 'bomba' : frutaElegida;
        let objeto = this.frutas.create(x, y, tipo);
        
        objeto.setData('esBomba', esBomba); 
        objeto.setData('tipoFruta', tipo);
        
        let escalaAleatoria = Phaser.Math.FloatBetween(0.15, 0.45);
        let escala = esBomba ? 0.3 : escalaAleatoria; 
        objeto.setScale(escala); 
        
        objeto.setCircle(objeto.width / 2.5); 
        
        let velocidadY = Phaser.Math.Between(-650, -800);
        let velocidadX = Phaser.Math.Between(-150, 150);
        
        objeto.setVelocity(velocidadX, velocidadY);
        objeto.setAngularVelocity(Phaser.Math.Between(-300, 300));
    }

    revisarCortes() {
        // Algoritmo de detección de colisiones entre línea geométrica y rectángulos delimitadores
        let objetosArray = this.frutas.getChildren();
        let frutasACortar = [];
        
        for (let i = 0; i < objetosArray.length; i++) {
            let objeto = objetosArray[i];
            if (Phaser.Geom.Intersects.LineToRectangle(this.lineaCorte, objeto.getBounds())) {
                frutasACortar.push(objeto);
            }
        }

        frutasACortar.forEach((objeto) => {
            if (objeto.getData('esBomba')) {
                this.cameras.main.shake(300, 0.03); 
                this.perderVida(); 
                
                let explosionBomba = this.add.particles(objeto.x, objeto.y, 'gota', {
                    speed: { min: 200, max: 700 }, 
                    angle: { min: 0, max: 360 },
                    scale: { start: 1.5, end: 0 },
                    tint: [0xff8800, 0xff0000, 0xffff00, 0x222222], 
                    lifespan: 600,
                    blendMode: 'ADD',
                    emitting: false 
                });
                
                explosionBomba.explode(40); 
                this.time.delayedCall(1000, () => { explosionBomba.destroy(); });
                
            } else {
                this.score += 10;
                this.scoreText.setText(this.score);
                
                let tipoOriginal = objeto.getData('tipoFruta');
                let colorJugo = this.coloresJugo[tipoOriginal]; 

                let mancha = this.add.image(objeto.x, objeto.y, 'gota');
                mancha.setScale(Phaser.Math.FloatBetween(2, 4)); 
                mancha.setTint(colorJugo);
                mancha.setAlpha(0.7);
                mancha.setDepth(-1); 

                this.tweens.add({
                    targets: mancha,
                    alpha: 0,
                    duration: 2000,
                    delay: 1500,
                    onComplete: () => { mancha.destroy(); }
                });

                let gotasFruta = this.add.particles(objeto.x, objeto.y, 'gota', {
                    speed: { min: 100, max: 300 },
                    angle: { min: 0, max: 360 },
                    scale: { start: 0.5, end: 0 },
                    tint: colorJugo,
                    lifespan: 500,
                    gravityY: 400,
                    emitting: false
                });
                
                gotasFruta.explode(15); 
                this.time.delayedCall(1000, () => { gotasFruta.destroy(); });

                let mitadIzq = this.physics.add.image(objeto.x - 15, objeto.y, tipoOriginal + '_mitad1');
                let mitadDer = this.physics.add.image(objeto.x + 15, objeto.y, tipoOriginal + '_mitad2');

                mitadIzq.setScale(objeto.scaleX);
                mitadDer.setScale(objeto.scaleX);

                mitadIzq.setVelocity(-150, -100);
                mitadIzq.setAngularVelocity(-300);

                mitadDer.setVelocity(150, -100);
                mitadDer.setAngularVelocity(300);

                this.time.delayedCall(2000, () => {
                    mitadIzq.destroy();
                    mitadDer.destroy();
                });
            }
            
            objeto.destroy(); 
        });
    }

    perderVida() {
        // Administrador de estado de penalización
        this.vidas--;
        
        if (this.vidas >= 0) {
            this.arregloVidas[this.vidas].setColor('#ff0000');
        }

        this.cameras.main.flash(300, 255, 0, 0);

        if (this.vidas <= 0) {
            this.gameOver();
        }
    }

    gameOver() {
        // Detiene procesos y prepara la escena para reiniciar
        this.estado = 'GAMEOVER';
        this.physics.pause(); 
        this.timerFrutas.paused = true;
        this.btnPausa.setVisible(false);
        
        this.cameras.main.flash(800, 255, 0, 0);

        this.add.text(400, 250, 'GAME OVER', { 
            fontSize: '70px', fill: '#ff0000', fontStyle: 'bold', stroke: '#000', strokeThickness: 8 
        }).setOrigin(0.5);

        let btnReiniciar = this.add.text(400, 350, 'VOLVER A JUGAR', { 
            fontSize: '40px', fill: '#ffffff', stroke: '#000', strokeThickness: 6 
        }).setOrigin(0.5).setInteractive();

        btnReiniciar.on('pointerdown', () => {
            this.scene.restart(); 
        });
    }
}