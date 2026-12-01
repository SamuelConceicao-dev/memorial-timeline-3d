import * as THREE from 'three';
import { OrbitControls } from
'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { gsap } from "gsap";

import { criarCamera, criarCena, criarRenderer, comodosCoord } from './initizalizer';
import { capituloIntroducao, capituloUm, capituloDois, ativarCapitulo } from './capitulos';
import { atualizarRenderer } from './initizalizer';
import { criarLuzes } from './luzes';
import { apagarLuzes } from './luzes';

const canvas = document.querySelector('.webgl');
const capa = document.querySelector('.vazio-1');
const capitulo = document.querySelector('#chapter-1');
const canvasContainer = document.querySelector(".canvas-container");

const camera = criarCamera();
const scene = criarCena();
const renderer = criarRenderer(canvas);
const luzes = criarLuzes(scene);
const coords = comodosCoord();

let teto = new THREE.Object3D();
let grade = new THREE.Object3D();
let telhado = new THREE.Object3D();

const loadingManager = new THREE.LoadingManager();
const loader = new GLTFLoader(loadingManager);

// Cria os controles da camera com mouse
const controls = new OrbitControls(camera, renderer.domElement);
controls.enabled = false;

loadingManager.onStart = (url, loaded, total) => {
    console.log("Começou:", url);
};

loadingManager.onProgress = function(url, loaded, total) {

    const progress = loaded / total;
    const percentage = progress * 100;

    document.querySelector("#loading-progress").style.width =
    `${percentage}%`;

    //document.querySelector("#loading-percentage").textContent =
        //`${Math.round(percentage)}%`;

};



loadingManager.onLoad = () => {
    console.log("Todos os modelos carregados!");

    /* Remover depois porque não faz sentido atualizar assim que os modelos carregam 
    atualizarRenderer(camera, renderer, canvasContainer); */
    

    const loadingScreen = document.querySelector("#loading-screen");
    gsap.to(loadingScreen, {
        opacity: 0,
        duration: 1,
        delay: 1,
        onComplete: () => {
            document.body.classList.remove("loading");
            loadingScreen.remove();
        }
    });

    capituloIntroducao(teto, grade, telhado, camera, capa, renderer, canvasContainer);
    capituloUm(camera, capitulo, renderer, canvasContainer, luzes, sol);
    ativarCapitulo(camera, "#chapter-2", luzes.jardim, luzes.sala, 0, 0.8, coords.sala);
    ativarCapitulo(camera, "#chapter-3", luzes.sala, luzes.escritorio, 0, 2, coords.escritorio);
    ativarCapitulo(camera, "#chapter-4", luzes.escritorio, luzes.sala, 0, 0.8, coords.sala);
    ativarCapitulo(camera, "#chapter-5", luzes.sala, luzes.escritorio, 0, 2, coords.escritorio);
    ativarCapitulo(camera, "#chapter-6", luzes.escritorio, luzes.quartoMP, 0, 3, coords.MP);
    ativarCapitulo(camera, "#chapter-7", luzes.quartoMP, luzes.escritorio, 0, 3, coords.escritorio);
    ativarCapitulo(camera, "#chapter-8", luzes.escritorio, luzes.quartoMP, 0, 3, coords.MP);
    ativarCapitulo(camera, "#chapter-9", luzes.quartoMP, luzes.cozinha, 0, 0.9, coords.cozinha);
    ativarCapitulo(camera, "#chapter-10", luzes.cozinha, luzes.quartoMP, 0, 3, coords.MP);
    ativarCapitulo(camera, "#chapter-11", luzes.cozinha, luzes.quartoMP, 0, 3, coords.MP);
    ativarCapitulo(camera, "#chapter-12", luzes.quartoMP, luzes.quintal, 0, 0.7, coords.quintal);
};

/* Ele observa um objeto e executa uma função sempre que esse objeto muda */
const resizeObserver = new ResizeObserver(() => {

    atualizarRenderer(
        camera,
        renderer,
        canvasContainer
    );

});

resizeObserver.observe(canvasContainer);

atualizarRenderer(
    camera,
    renderer,
    canvasContainer
);

// CARREGAMENTO DOS OBJETOS //
loader.load(`${import.meta.env.BASE_URL}assets/Casa_Maria_da_Penha.glb`, (glb) => {
    //console.log(gltf);
    glb.scene.traverse((child) => {
    if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        /* Mudar a cor da textura */
        child.material = new THREE.MeshStandardMaterial({
                color: 0xffffff
        });
    }
});
    const casa = glb.scene;
    casa.scale.setScalar(0.03);
    casa.rotation.y = THREE.MathUtils.degToRad(-90);
    scene.add(casa);
});

loader.load(`${import.meta.env.BASE_URL}assets/Teto_Maria_da_Penha.glb`, (glb) => {
    teto = glb.scene;
    teto.rotation.y = THREE.MathUtils.degToRad(-90);
    teto.scale.setScalar(0.03);
    scene.add(teto);
    
});

loader.load(`${import.meta.env.BASE_URL}assets/Grade_Maria_da_Penha.glb`, (glb) => {
    grade = glb.scene;
    grade.rotation.y = THREE.MathUtils.degToRad(-90);
    grade.scale.setScalar(0.03);
    scene.add(grade);
});

loader.load(`${import.meta.env.BASE_URL}assets/Telhado_Maria_da_Penha.glb`, (glb) => {
    telhado = glb.scene;
    telhado.rotation.y = THREE.MathUtils.degToRad(-90);
    telhado.scale.setScalar(0.03);
    scene.add(telhado);
});

//////

///// LUZES /////

// Cria luz (cor do céu, cor do chão e intensidade)
const hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 0.6);
hemiLight.position.set(0, 20, 0);
scene.add(hemiLight);

// Luz direcional
const sol = new THREE.DirectionalLight(0xffffff, 2);

sol.position.set(5, 10, 3);

sol.castShadow = true;

scene.add(sol);


// Cria o loop de renderização
function animate(){
    requestAnimationFrame(animate);
    //controls.update()

    // Pede pro renderizador renderizar a cena criada com a camera criada
    renderer.render(scene, camera);
    
};

window.addEventListener("resize", () => {

    atualizarRenderer(
        camera,
        renderer,
        canvasContainer
    );
    getSizeRenderer()
});

apagarLuzes(luzes);


function getSizeRenderer(){
    // 1. Create a Vector2 target object
    const sizeVector = new THREE.Vector2();

    // 2. Pass the target vector to the method
    renderer.getSize(sizeVector);

    // 3. Access your width and height
    console.log("Width:", sizeVector.x);
    console.log("Height:", sizeVector.y);
}

  (function () {
    const nav = document.getElementById('siteNav');
    const toggle = document.getElementById('siteNavToggle');

    toggle.addEventListener('click', function () {
      const isOpen = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(isOpen));
      toggle.setAttribute('aria-label', isOpen ? 'Fechar menu' : 'Abrir menu');
    });

    // fecha o menu automaticamente se a tela crescer de novo e passar o breakpoint
    window.addEventListener('resize', function () {
      if (window.innerWidth > 760 && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Abrir menu');
      }
    });
  })();
getSizeRenderer()
animate();