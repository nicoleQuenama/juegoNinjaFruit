const config = {
    type: Phaser.AUTO,
    scale: {
        mode: Phaser.Scale.FIT, 
        autoCenter: Phaser.Scale.CENTER_BOTH, 
        width: 800,
        height: 600
    },
    backgroundColor: '#000000',
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 600 },
            debug: false
        }
    },
    // Añadimos ambas escenas aquí. La primera (EscenaMenu) arranca automáticamente.
    scene: [EscenaMenu, EscenaJuego] 
};

const game = new Phaser.Game(config);