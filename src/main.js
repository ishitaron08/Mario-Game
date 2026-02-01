import platform from "./img/platform.png";
import heill from "./img/hills.png";
import background from "./img/background.png";
import platformSmallTall from "./img/platformSmallTall.png";

import spriteRunRight from "./img/spriteRunRight.png";
import spriteRunLeft from "./img/spriteRunLeft.png";
import spriteStandRight from "./img/spriteStandRight.png";
import spriteStandLeft from "./img/spriteStandLeft.png";

const canvas = document.querySelector("canvas");
const c = canvas.getContext("2d");
canvas.width = 1024;
canvas.height = 576;
const gravity = 0.5;
class Player {
  constructor() {
    this.speed = 10;
    this.position = {
      x: 100,
      y: 100,
    };
    this.velocity = {
      x: 0,
      y: 0,
    };
    this.width = 66;
    this.height = 150;
    this.image = CreateImage(spriteStandRight);
    this.frame = 0;

    this.spites = {
      stand: {
        right: CreateImage(spriteStandRight),
        left: CreateImage(spriteStandLeft),
        cropWidth: 177,
        widths: 66,
      },
      run: {
        right: CreateImage(spriteRunRight),
        left: CreateImage(spriteRunLeft),
        cropWidth: 341,
        widths: 127.875,
      },
    };
    this.currentSprite = this.spites.stand.right;
    this.currentCropWidth = this.spites.stand.cropWidth;
    this.currentWidth = this.spites.stand.widths;
  }
  draw() {
    c.drawImage(
      this.currentSprite,
      this.currentCropWidth * this.frame,
      0,
      this.currentCropWidth,
      400,
      this.position.x,
      this.position.y,
      this.currentWidth,
      this.height,
    );
  }
  update() {
    this.frame++;
    if (
      (this.frame > 59 && this.currentSprite === this.spites.stand.right) ||
      (this.frame > 59 && this.currentSprite === this.spites.stand.left)
    ) {
      this.frame = 0;
    } else if (
      (this.frame > 29 && this.currentSprite === this.spites.run.right) ||
      (this.frame > 29 && this.currentSprite === this.spites.run.left)
    ) {
      this.frame = 0;
    }
    this.draw();
    this.position.x += this.velocity.x;
    this.position.y += this.velocity.y;

    if (this.position.y + this.height + this.velocity.y <= canvas.height) {
      this.velocity.y += gravity;
    }
  }
}

class Platform {
  constructor({ x, y, image }) {
    this.position = {
      x,
      y,
    };
    this.image = image;
    this.width = image.width;
    this.height = image.height;
  }
  draw() {
    c.drawImage(this.image, this.position.x, this.position.y);
  }
}

class GenericObject {
  constructor({ x, y, image }) {
    this.position = {
      x,
      y,
    };
    this.image = image;
    this.width = image.width;
    this.height = image.height;
  }
  draw() {
    c.drawImage(this.image, this.position.x, this.position.y);
  }
}

function CreateImage(imageSrc) {
  const image = new Image();
  image.src = imageSrc;
  return image;
}
let plateformImage = CreateImage(platform);
let plateformSmallTallImage = CreateImage(platformSmallTall);
let player = new Player();
let platforms = [];

let genericObject = [];
let heills = [];
let lastKey='';
const keys = {
  right: {
    pressed: false,
  },
  left: {
    pressed: false,
  },
};
let scrollOffset = 0;

function init() {
  plateformImage = CreateImage(platform);

  player = new Player();
  platforms = [
    new Platform({
      x: plateformImage.width * 6 + 300 - 3 - plateformSmallTallImage.width,
      y: 300,
      image: plateformSmallTallImage,
    }),
    new Platform({ x: -1, y: 470, image: plateformImage }),
    new Platform({
      x: plateformImage.width - 3,
      y: 470,
      image: plateformImage,
    }),
    new Platform({
      x: plateformImage.width * 2 + 100,
      y: 470,
      image: plateformImage,
    }),
    new Platform({
      x: plateformImage.width * 3 + 100 - 3,
      y: 470,
      image: plateformImage,
    }),
    new Platform({
      x: plateformImage.width * 4 + 300,
      y: 470,
      image: plateformImage,
    }),
    new Platform({
      x: plateformImage.width * 5 + 300 - 3,
      y: 470,
      image: plateformImage,
    }),
    new Platform({
      x: plateformImage.width * 6 + 800 - 3,
      y: 470,
      image: plateformImage,
    }),
  ];

  genericObject = [
    new GenericObject({ x: -1, y: -1, image: CreateImage(background) }),
  ];
  heills = [new GenericObject({ x: -1, y: -1, image: CreateImage(heill) })];

  scrollOffset = 0;
}
init();
function animate() {
  requestAnimationFrame(animate);
  c.fillStyle = "white";
  c.fillRect(0, 0, canvas.width, canvas.height);

  genericObject.forEach((genericObject) => {
    genericObject.draw();
  });
  heills.forEach((heills) => {
    heills.draw();
  });
  platforms.forEach((platform) => {
    platform.draw();
  });
  player.update();
  if (keys.right.pressed && player.position.x < 410) {
    player.velocity.x = player.speed;
  } else if (
    (keys.left.pressed && player.position.x > 100) ||
    (keys.left.pressed && scrollOffset === 0 && player.position.x > 0)
  ) {
    player.velocity.x = -player.speed;
  } else {
    player.velocity.x = 0;
    if (keys.right.pressed) {
      scrollOffset += player.speed;
      platforms.forEach((platform) => {
        platform.position.x -= player.speed;
      });
      heills.forEach((heills) => {
        heills.position.x -= player.speed * 0.66;
      });
    } else if (keys.left.pressed && scrollOffset > 0) {
      scrollOffset -= player.speed;
      platforms.forEach((platform) => {
        platform.position.x += player.speed;
      });
      heills.forEach((heills) => {
        heills.position.x += player.speed * 0.66;
      });
    }
  }

  //platform collision detection
  platforms.forEach((platform) => {
    if (
      player.position.y + player.height <= platform.position.y &&
      player.position.y + player.height + player.velocity.y >=
        platform.position.y &&
      player.position.x + player.width >= platform.position.x &&
      player.position.x <= platform.position.x + platform.width
    ) {
      player.velocity.y = 0;
    }
  });
  //sprites Switching Conditions
  if(keys.right.pressed && lastKey ==='right' && player.currentSprite != player.spites.run.right){
    player.frame=1;
    player.currentSprite= player.spites.run.right;
      player.currentCropWidth = player.spites.run.cropWidth;
      player.currentWidth = player.spites.run.widths;
  }
  else if(keys.left.pressed && lastKey ==='left' && player.currentSprite != player.spites.run.left){
    player.currentSprite = player.spites.run.left;
      player.currentCropWidth = player.spites.run.cropWidth;
      player.currentWidth = player.spites.run.widths;
  }
  else if(!keys.left.pressed && lastKey ==='left' && player.currentSprite != player.spites.stand.left){
    player.currentSprite = player.spites.stand.left;
      player.currentCropWidth = player.spites.stand.cropWidth;
      player.currentWidth = player.spites.stand.widths;
  }
  else if(!keys.right.pressed && lastKey ==='right' && player.currentSprite != player.spites.stand.right){
    player.currentSprite = player.spites.stand.right;
      player.currentCropWidth = player.spites.stand.cropWidth;
      player.currentWidth = player.spites.stand.widths;
  }
  //win condition
  if (scrollOffset >= plateformImage.width * 6 + 400 - 3) {
    let win = document.createElement("h1");
    win.textContent = "🎉 You Win!";
    win.style.position = "absolute";
    win.style.top = "40%";
    win.style.left = "50%";
    win.style.transform = "translate(-50%, -50%)";
    win.style.fontSize = "48px";
    win.style.color = "green";

    document.body.appendChild(win);

    setTimeout(() => {
      win.remove();
      window.location.href = window.location.href;
      // init();
    },2000);
  }
  //loos condition
  if (player.position.y > canvas.height) {
    init();
  }
}
animate();

addEventListener("keydown", ({ keyCode }) => {
  switch (keyCode) {
    case 65:
    case 37:
      console.log("left");
      keys.left.pressed = true;
      lastKey='left';
      break;

    case 68:
    case 39:
      console.log("right");
      keys.right.pressed = true;
      lastKey = 'right';
      break;

    case 87:
    case 32:
    case 38:
      console.log("up");
      player.velocity.y = -13;
      break;

    case 83:
    case 40:
      console.log("down");
      break;
  }
});

addEventListener("keyup", ({ keyCode }) => {
  switch (keyCode) {
    case 65:
    case 37:
      console.log("left");
      keys.left.pressed = false;
      
      break;

    case 68:
    case 39:
      console.log("right");
      keys.right.pressed = false;
      
      break;

    case 87:
    case 32:
    case 38:
      console.log("up");
      break;

    case 83:
    case 40:
      console.log("down");
      break;
  }
});
