'use client';
import * as THREE from 'three';

/** Locally generated PBR maps: restrained stone speckle and real directional wood grain. */
export function hospitalTextures() {
  let seed = 197;
  const random = () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const texture = (draw: (c: CanvasRenderingContext2D) => void, x: number, y: number) => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 512;
    draw(canvas.getContext('2d')!);
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(x, y);
    map.anisotropy = 4;
    return map;
  };
  const stone = texture(
    (c) => {
      c.fillStyle = '#dadbd8';
      c.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 26000; i++) {
        const v = Math.floor(185 + random() * 60);
        c.fillStyle = `rgba(${v},${v},${v - 2},${random() * 0.23})`;
        c.fillRect(random() * 512, random() * 512, random() * 2 + 0.3, random() * 2 + 0.3);
      }
      c.strokeStyle = '#bfc2bf';
      c.lineWidth = 1.5;
      c.strokeRect(0, 0, 512, 512);
    },
    7,
    17,
  );
  const oak = texture(
    (c) => {
      c.fillStyle = '#b69b7e';
      c.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 900; i++) {
        c.strokeStyle = `rgba(${70 + random() * 65},${45 + random() * 50},${25 + random() * 40},${0.03 + random() * 0.14})`;
        c.lineWidth = 0.2 + random() * 1.5;
        const x = random() * 512;
        c.beginPath();
        c.moveTo(x, 0);
        c.bezierCurveTo(x + random() * 10, 150, x - random() * 8, 300, x + random() * 9, 512);
        c.stroke();
      }
    },
    4,
    1,
  );
  const fabric = texture(
    (c) => {
      c.fillStyle = '#6e8189';
      c.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 512; i += 3) {
        c.strokeStyle = i % 2 ? '#7f919730' : '#4a667830';
        c.beginPath();
        c.moveTo(i, 0);
        c.lineTo(i, 512);
        c.moveTo(0, i);
        c.lineTo(512, i);
        c.stroke();
      }
    },
    2,
    2,
  );
  const paint = texture(
    (c) => {
      c.fillStyle = '#eeeeea';
      c.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 28000; i++) {
        const v = Math.floor(211 + random() * 35);
        c.fillStyle = `rgba(${v},${v},${v - 2},.12)`;
        c.fillRect(random() * 512, random() * 512, 1, 1);
      }
    },
    2,
    2,
  );
  const stoneRoughness = texture(
    (c) => {
      c.fillStyle = '#b7b7b7';
      c.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 8000; i++) {
        const v = Math.floor(130 + random() * 75);
        c.fillStyle = `rgba(${v},${v},${v},.18)`;
        c.fillRect(random() * 512, random() * 512, 3, 3);
      }
      c.strokeStyle = '#eeeeee';
      c.lineWidth = 2;
      c.strokeRect(0, 0, 512, 512);
    },
    7,
    17,
  );
  stoneRoughness.colorSpace = THREE.NoColorSpace;
  return { stone, oak, fabric, paint, stoneRoughness };
}
