class EscenaMenu extends Phaser.Scene {
    constructor() {
        super({ key: 'EscenaMenu' });
    }

    preload() {
        this.load.image('fondo', 'assets/fondo.png');
        this.load.image('sandia', 'assets/sandia.png');
        this.load.image('frutilla', 'assets/frutilla.png');
        this.load.image('coco', 'assets/cocos.png');
    }

    create() {
        // 1. Fondo
        this.add.image(400, 300, 'fondo').setScale(1);

        // 2. Título estilo Logo (Dos partes separadas para darle diferentes estilos)
        let tituloNINJA = this.add.text(400, 110, 'NINJA', {
            fontFamily: 'Bangers', fontSize: '90px', fill: '#ffffff', 
            stroke: '#555555', strokeThickness: 8, shadow: { offsetX: 3, offsetY: 3, color: '#000', fill: true }
        }).setOrigin(0.5);

        let tituloFRUIT = this.add.text(400, 190, 'FRUIT', {
            fontFamily: 'Bangers', fontSize: '80px', fill: '#ffcc00', 
            stroke: '#ff0000', strokeThickness: 8, shadow: { offsetX: 3, offsetY: 3, color: '#000', fill: true }
        }).setOrigin(0.5);

        // Animación de flotación para el logo
        this.tweens.add({
            targets: [tituloNINJA, tituloFRUIT],
            y: '-=15', // Sube 15 píxeles desde su posición original
            duration: 2000,
            ease: 'Sine.easeInOut',
            yoyo: true,
            repeat: -1
        });

        // 3. Creación de los 3 botones en anillo (Izquierda, Centro, Derecha)
        // Parámetros: X, Y, Color Hex, Imagen, Texto, Función al hacer clic
        
        // Botón Izquierdo (Frutilla / Multijugador)
        this.crearBotonAnillo(180, 420, 0xff0000, 'frutilla', 'MULTIJUGADOR', () => {
            this.mostrarMensajeTemporal('Próximamente');
        });

        // Botón Central (Sandía / Iniciar Juego)
        this.crearBotonAnillo(400, 420, 0x00aaff, 'sandia', 'ORIGINAL', () => {
            this.iniciarJuego();
        });

        // Botón Derecho (Coco / Opciones)
        this.crearBotonAnillo(620, 420, 0xffaa00, 'coco', 'OPCIONES', () => {
            this.mostrarMensajeTemporal('Próximamente');
        });
    }

    // --- FUNCIÓN MODULAR PARA CREAR BOTONES ESTILO ANILLO ---
    crearBotonAnillo(x, y, color, keyFruta, textoEtiqueta, callback) {
        
        // A. El Anillo Gráfico
        let anillo = this.add.graphics();
        anillo.lineStyle(12, color, 1); // Grosor 12, color dinámico, opacidad 100%
        anillo.strokeCircle(0, 0, 75); // Dibuja un círculo de radio 75
        anillo.setPosition(x, y);

        // B. Efecto de Brillo de Neón (Requiere Phaser 3.60+)
        if (anillo.preFX) {
            anillo.preFX.addGlow(color, 4, 0, false, 0.1, 24);
        }

        // Animación de rotación eterna para el anillo
        this.tweens.add({
            targets: anillo,
            angle: 360,
            duration: 10000,
            repeat: -1
        });

        // C. La Fruta Central
        let fruta = this.add.image(x, y, keyFruta).setScale(0.3).setInteractive({ useHandCursor: true });

        // Animación de latido (respiración) para la fruta
        let latido = this.tweens.add({
            targets: fruta,
            scale: 0.33,
            duration: 1200,
            ease: 'Sine.easeInOut',
            yoyo: true,
            repeat: -1
        });

        // D. El Texto superior
        let texto = this.add.text(x, y - 110, textoEtiqueta, {
            fontFamily: 'Bangers', fontSize: '30px', fill: '#ffffff', 
            stroke: '#000000', strokeThickness: 5
        }).setOrigin(0.5);

        // E. Eventos de interacción (Hover y Clic)
        
        // Al pasar el ratón (o mantener presionado en móvil)
        fruta.on('pointerover', () => {
            anillo.scale = 1.1; // El anillo crece
            texto.scale = 1.1;  // El texto crece
            texto.setFill(this.colorToHex(color)); // El texto toma el color del anillo
        });

        // Al quitar el ratón
        fruta.on('pointerout', () => {
            anillo.scale = 1;
            texto.scale = 1;
            texto.setFill('#ffffff');
        });

        // Al hacer clic o tocar
        fruta.on('pointerdown', () => {
            // Pequeño efecto de rebote al presionar
            this.tweens.add({
                targets: fruta,
                scale: 0.2,
                duration: 100,
                yoyo: true,
                onComplete: callback // Ejecuta la acción correspondiente
            });
        });
    }

    // --- FUNCIONES AUXILIARES ---

    // Convierte un número de color de Phaser a formato '#rrggbb' para el texto
    colorToHex(color) {
        return '#' + color.toString(16).padStart(6, '0');
    }

    iniciarJuego() {
        // Oscurece la pantalla en medio segundo
        this.cameras.main.fade(500, 0, 0, 0);
        // Cuando termina de oscurecer, lanza la escena del juego
        this.cameras.main.once('camerafadeoutcomplete', () => {
            this.scene.start('EscenaJuego');
        });
    }

    mostrarMensajeTemporal(mensaje) {
        let textoAviso = this.add.text(400, 550, mensaje, {
            fontFamily: 'Bangers', fontSize: '35px', fill: '#ffff00', 
            stroke: '#000000', strokeThickness: 5
        }).setOrigin(0.5).setAlpha(0);

        // Animación que hace aparecer el texto, flota hacia arriba y desaparece
        this.tweens.add({
            targets: textoAviso,
            alpha: 1, // Se hace visible
            y: 520,   // Sube un poco
            duration: 300,
            yoyo: true, // Vuelve a desaparecer
            hold: 1000, // Se mantiene visible 1 segundo antes de desaparecer
            onComplete: () => textoAviso.destroy() // Se borra de la memoria
        });
    }
}