namespace SpriteKind {
    export const Coin = SpriteKind.create()
    export const Goal = SpriteKind.create()
}
sprites.onOverlap(SpriteKind.Player, SpriteKind.Goal, function (player2, goal) {
    game.over(true, effects.confetti)
})
// Hit Question Blocks from Below
scene.onHitWall(SpriteKind.Player, function (sprite, location) {
    if (sprite.isHittingTile(CollisionDirection.Top)) {
        if (tiles.tileAtLocationEquals(location, questionTile)) {
            tiles.setTileAt(location, brickTile)
            info.changeScoreBy(100)
            music.baDing.play()
        }
    }
})
// Jump Controls (A button or Up arrow when on ground)
function tryJump () {
    if (mario.isHittingTile(CollisionDirection.Bottom)) {
        mario.vy = -230
        music.playTone(523, 80)
    }
}
// Stomp Enemies vs. Take Damage
sprites.onOverlap(SpriteKind.Player, SpriteKind.Enemy, function (player2, enemy) {
    if (player2.vy > 0 && player2.bottom <= enemy.y + 4) {
        enemy.destroy(effects.disintegrate, 150)
        // Bounce off enemy
        player2.vy = -160
        info.changeScoreBy(200)
        music.pewPew.play()
    } else {
        enemy.destroy()
        info.changeLifeBy(-1)
        scene.cameraShake(4, 200)
        music.wawawawaa.play()
    }
})
// Variable Jump Height (release button early for short hop)
controller.A.onEvent(ControllerButtonEvent.Released, function () {
    if (mario.vy < -80) {
        mario.vy = -80
    }
})
function spawnGoomba (col: number, row: number) {
    goomba = sprites.create(goombaImg, SpriteKind.Enemy)
    tiles.placeOnTile(goomba, tiles.getTileLocation(col, row))
    goomba.ay = 500
    goomba.vx = -35
    goomba.setBounceOnWall(true)
}
sprites.onOverlap(SpriteKind.Player, SpriteKind.Coin, function (player2, coin) {
    coin.destroy()
    info.changeScoreBy(50)
    music.baDing.play()
})
let goomba: Sprite = null
let goombaImg: Image = null
let coin: Sprite = null
let mario: Sprite = null
let questionTile: Image = null
let brickTile: Image = null
// 1. Setup Sky & HUD
scene.setBackgroundColor(9)
info.setScore(0)
info.setLife(3)
// 2. Define Pixel Art Tiles (16x16)
let groundTile = assets.image`Floor tile`
brickTile = assets.image`Brick`
questionTile = assets.image`Lucky block`
let pipeTile = assets.image`Pipe`
// 3. Build Tilemap Programmatically (40 columns wide x 8 rows tall)
// Colors: 0=sky, 1=ground, 2=brick, 3=question block, 4=pipe
let levelMap = image.create(40, 8)
levelMap.fill(0)
// Floor with two pits (columns 14-15 and 27-28)
for (let col = 0; col <= 39; col++) {
    if (col != 14 && col != 15 && (col != 27 && col != 28)) {
        levelMap.setPixel(col, 7, 1)
    }
}
// Platforms, Question Blocks, and Pipes
levelMap.setPixel(6, 4, 2)
levelMap.setPixel(7, 4, 3)
levelMap.setPixel(8, 4, 2)
levelMap.setPixel(9, 4, 3)
levelMap.setPixel(10, 4, 2)
levelMap.setPixel(12, 6, 4)
levelMap.setPixel(18, 4, 2)
levelMap.setPixel(19, 4, 3)
levelMap.setPixel(20, 4, 2)
levelMap.setPixel(23, 6, 4)
levelMap.setPixel(32, 6, 4)
scene.setTileMap(levelMap, TileScale.Sixteen)
scene.setTile(1, groundTile, true)
scene.setTile(2, brickTile, true)
scene.setTile(3, questionTile, true)
scene.setTile(4, pipeTile, true)
// 4. Create Mario Player Sprite
let marioImg = assets.image`Mario from temu`
mario = sprites.create(marioImg, SpriteKind.Player)
mario.setPosition(24, 80)
// Gravity
mario.ay = 500
// Horizontal movement only
controller.moveSprite(mario, 100, 0)
scene.cameraFollowSprite(mario)
controller.A.onEvent(ControllerButtonEvent.Pressed, tryJump)
controller.up.onEvent(ControllerButtonEvent.Pressed, tryJump)
// 5. Spawn Coins
let coinImg = assets.image`Coin`
let coinCols = [
7,
8,
9,
18,
19,
20,
27,
28,
34,
35
]
for (let c of coinCols) {
    coin = sprites.create(coinImg, SpriteKind.Coin)
    tiles.placeOnTile(coin, tiles.getTileLocation(c, 3))
}
// 6. Spawn Goomba-style Enemies
goombaImg = assets.image`Gumba`
spawnGoomba(10, 6)
spawnGoomba(21, 6)
spawnGoomba(30, 6)
// 7. Flagpole Goal at End of Level
let flagImg = assets.image`Flag pole`
let flag = sprites.create(flagImg, SpriteKind.Goal)
tiles.placeOnTile(flag, tiles.getTileLocation(38, 6))
// 8. Pit Fall Check
game.onUpdate(function () {
    if (mario.y > scene.screenHeight() + 16) {
        info.changeLifeBy(-1)
        mario.setPosition(24, 60)
        mario.vy = 0
        music.wawawawaa.play()
    }
})
