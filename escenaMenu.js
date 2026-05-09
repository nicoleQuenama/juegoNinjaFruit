class EscenaMenu extends Phaser.Scene {
    constructor() {
        super({ key: 'EscenaMenu' });
    }

    preload() {
        this.load.image('fondo', 'assets/fondo.png');
        this.load.image('sandia', 'assets/sandia.png');
        this.load.image('frutilla', 'assets/frutilla.png');
        this.load.image('coco', 'assets/cocos.png');
        
        // ⚠️ AUDIO DESACTIVADO PARA EVITAR PANTALLA NEGRA
        // Si descargas audios locales, puedes descomentar esto:
        // this.load.audio('musica_fondo', 'assets/musica.mp3');
        // this.load.audio('clic', 'assets/clic.wav');
    }

    create() {
        this.add.image(400, 300, 'fondo').setScale(1);

        // Botón de Pantalla Completa
        let btnFullscreen = this.add.text(780, 20, '🖵 PANTALLA COMPLETA', {
            fontFamily: 'Bangers', fontSize: '25px', fill: '#ffffff', stroke: '#000', strokeThickness: 4
        }).setOrigin(1, 0).setInteractive({ useHandCursor: true });

        btnFullscreen.on('pointerdown', () => {
            if (this.scale.isFullscreen) {
                this.scale.stopFullscreen();
                btnFullscreen.setText('🖵 PANTALLA COMPLETA');
            } else {
                this.scale.startFullscreen();
                btnFullscreen.setText('SALIR DE PANTALLA COMPLETA');
            }
        });

        // Títulos
        let tituloNINJA = this.add.text(400, 110, 'NINJA', {
            fontFamily: 'Bangers', fontSize: '90px', fill: '#ffffff', 
            stroke: '#555555', strokeThickness: 8, shadow: { offsetX: 3, offsetY: 3, color: '#000', fill: true }
        }).setOrigin(0.5);

        let tituloFRUIT = this.add.text(400, 190, 'FRUIT', {
            fontFamily: 'Bangers', fontSize: '80px', fill: '#ffcc00', 
            stroke: '#ff0000', strokeThickness: 8, shadow: { offsetX: 3, offsetY: 3, color: '#000', fill: true }
        }).setOrigin(0.5);

        this.tweens.add({
            targets: [tituloNINJA, tituloFRUIT], y: '-=15', duration: 2000, ease: 'Sine.easeInOut', yoyo: true, repeat: -1
        });

        // Botones Anillo
        this.crearBotonAnillo(180, 420, 0xff0000, 'frutilla', 'MULTIJUGADOR', () => { this.mostrarMensajeTemporal('Próximamente'); });
        this.crearBotonAnillo(400, 420, 0x00aaff, 'sandia', 'ORIGINAL', () => { this.iniciarJuego(); });
        this.crearBotonAnillo(620, 420, 0xffaa00, 'coco', 'OPCIONES', () => { this.mostrarMensajeTemporal('Próximamente'); });
    }

    crearBotonAnillo(x, y, color, keyFruta, textoEtiqueta, callback) {
        let anillo = this.add.graphics();
        anillo.lineStyle(12, color, 1); 
        anillo.strokeCircle(0, 0, 75); 
        anillo.setPosition(x, y);

        // 🛡️ CONTROL DE ERROR: Protegemos el efecto de Neón
        if (anillo.preFX) {
            try { anillo.preFX.addGlow(color, 4, 0, false, 0.1, 24); } catch(e) {}
        }

        this.tweens.add({ targets: anillo, angle: 360, duration: 10000, repeat: -1 });

        let fruta = this.add.image(x, y, keyFruta).setScale(0.3).setInteractive({ useHandCursor: true });
        this.tweens.add({ targets: fruta, scale: 0.33, duration: 1200, ease: 'Sine.easeInOut', yoyo: true, repeat: -1 });

        let texto = this.add.text(x, y - 110, textoEtiqueta, {
            fontFamily: 'Bangers', fontSize: '30px', fill: '#ffffff', stroke: '#000000', strokeThickness: 5
        }).setOrigin(0.5);

        fruta.on('pointerover', () => { anillo.scale = 1.1; texto.scale = 1.1; texto.setFill(this.colorToHex(color)); });
        fruta.on('pointerout', () => { anillo.scale = 1; texto.scale = 1; texto.setFill('#ffffff'); });
        fruta.on('pointerdown', () => { this.tweens.add({ targets: fruta, scale: 0.2, duration: 100, yoyo: true, onComplete: callback }); });
    }

    colorToHex(color) { return '#' + color.toString(16).padStart(6, '0'); }

    iniciarJuego() {
        this.cameras.main.fade(500, 0, 0, 0);
        this.cameras.main.once('camerafadeoutcomplete', () => { this.scene.start('EscenaJuego'); });
    }

    mostrarMensajeTemporal(mensaje) {
        let textoAviso = this.add.text(400, 550, mensaje, {
            fontFamily: 'Bangers', fontSize: '35px', fill: '#ffff00', stroke: '#000000', strokeThickness: 5
        }).setOrigin(0.5).setAlpha(0);
        this.tweens.add({ targets: textoAviso, alpha: 1, y: 520, duration: 300, yoyo: true, hold: 1000, onComplete: () => textoAviso.destroy() });
    }
}