import * as THREE from 'three';
import type { GameState, Thing } from './state';

// Draws a GameState. Holds no rules: everything it shows comes from the state.
export class GameScene {
  readonly renderer = new THREE.WebGLRenderer({ antialias: true });
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(65, 1, 0.1, 200);
  private readonly player: THREE.Mesh;
  private readonly grid: THREE.GridHelper;
  private readonly meshes = new Map<number, THREE.Mesh>();
  private readonly blockGeo = new THREE.BoxGeometry(2, 2, 2);
  private readonly orbGeo = new THREE.IcosahedronGeometry(0.5, 1);
  private readonly blockMat = new THREE.MeshStandardMaterial({ color: 0x2b0a5e, emissive: 0x7b2cff, emissiveIntensity: 0.6 });
  private readonly orbMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x2cf6ff, emissiveIntensity: 1.2 });

  constructor() {
    this.scene.background = new THREE.Color(0x05010f);
    this.scene.fog = new THREE.Fog(0x05010f, 30, 90);
    this.camera.position.set(0, 4, -8);
    this.camera.lookAt(0, 0.5, 12);

    this.scene.add(new THREE.HemisphereLight(0xb08cff, 0x05010f, 1.2));
    const sun = new THREE.DirectionalLight(0xffffff, 1);
    sun.position.set(3, 10, -5);
    this.scene.add(sun);

    this.grid = new THREE.GridHelper(200, 100, 0xff4fd8, 0x3a1470);
    this.scene.add(this.grid);

    this.player = new THREE.Mesh(
      new THREE.ConeGeometry(0.6, 1.6, 4),
      new THREE.MeshStandardMaterial({ color: 0xff4fd8, emissive: 0xff4fd8, emissiveIntensity: 0.8 }),
    );
    this.player.rotation.x = Math.PI / 2;
    this.player.position.y = 0.6;
    this.scene.add(this.player);

    this.resize();
    addEventListener('resize', () => this.resize());
  }

  render(state: GameState, time: number): void {
    this.player.position.x = state.playerX;
    this.player.rotation.z = Math.sin(time * 4) * 0.1;
    this.grid.position.z = -(state.distance % 2);

    const seen = new Set<number>();
    for (const t of state.things) {
      seen.add(t.id);
      const mesh = this.meshes.get(t.id) ?? this.add(t);
      mesh.position.set(t.x, t.kind === 'orb' ? 0.8 : 1, t.z);
      if (t.kind === 'orb') mesh.rotation.y = time * 3;
    }
    for (const [id, mesh] of this.meshes) {
      if (seen.has(id)) continue;
      this.scene.remove(mesh);
      this.meshes.delete(id);
    }

    this.renderer.render(this.scene, this.camera);
  }

  private add(t: Thing): THREE.Mesh {
    const mesh = t.kind === 'orb' ? new THREE.Mesh(this.orbGeo, this.orbMat) : new THREE.Mesh(this.blockGeo, this.blockMat);
    this.scene.add(mesh);
    this.meshes.set(t.id, mesh);
    return mesh;
  }

  private resize(): void {
    this.camera.aspect = innerWidth / innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.renderer.setSize(innerWidth, innerHeight);
  }
}
