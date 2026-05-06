const config = {
    type: Phaser.AUTO,
    scale: {
        //responsividad
        mode: Phaser.Scale.FIT, 
        autoCenter: Phaser.Scale.CENTER_BOTH, 
        width: 800,
        height: 600
    },
    backgroundColor: '#000000',
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 600 }, // gravedad empujando
            debug: false
        }
    },
    scene: EscenaJuego //llamamos a la clase
};

const game = new Phaser.Game(config);