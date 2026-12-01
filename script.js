import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

/* =====================================================
   QAZAQ 3D — СУ ЛАЛАГҮЛІ
   ===================================================== */

const container = document.getElementById('canvas-container');
const loadingMessage = document.getElementById('loadingMessage');
const modelLabel = document.getElementById('modelLabel');

if (!container) {
    throw new Error('3D модельге арналған контейнер табылмады.');
}

// Сахна
const scene = new THREE.Scene();
scene.background = new THREE.Color('#edf4e9');
scene.fog = new THREE.Fog('#edf4e9', 12, 25);

// Камера
const camera = new THREE.PerspectiveCamera(
    38,
    container.clientWidth / container.clientHeight,
    0.1,
    100
);

camera.position.set(5.5, 4.2, 7);

// Рендер
const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false
});

renderer.setSize(container.clientWidth, container.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

container.appendChild(renderer.domElement);

// Камераны басқару
const controls = new OrbitControls(camera, renderer.domElement);

controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.enablePan = true;
controls.minDistance = 2.5;
controls.maxDistance = 13;
controls.maxPolarAngle = Math.PI * 0.85;
controls.target.set(0, 0.5, 0);

// Жарық
const ambientLight = new THREE.AmbientLight('#ffffff', 1.5);
scene.add(ambientLight);

const sunlight = new THREE.DirectionalLight('#fff6dc', 3);
sunlight.position.set(5, 9, 6);
sunlight.castShadow = true;
sunlight.shadow.mapSize.set(2048, 2048);
scene.add(sunlight);

const fillLight = new THREE.DirectionalLight('#d5e9ff', 1.1);
fillLight.position.set(-5, 4, -4);
scene.add(fillLight);

const frontLight = new THREE.PointLight('#ffffff', 0.8);
frontLight.position.set(0, 5, 5);
scene.add(frontLight);

// Өсімдік бөліктері
const parts = {
    flower: new THREE.Group(),
    leaf: new THREE.Group(),
    stem: new THREE.Group(),
    bud: new THREE.Group()
};

Object.values(parts).forEach(group => scene.add(group));

// Материалдар
const materials = {
    petal: new THREE.MeshStandardMaterial({
        color: '#f8dce8',
        roughness: 0.48,
        metalness: 0
    }),

    petalLight: new THREE.MeshStandardMaterial({
        color: '#fff0f4',
        roughness: 0.42,
        side: THREE.DoubleSide
    }),

    petalPink: new THREE.MeshStandardMaterial({
        color: '#e9a9c1',
        roughness: 0.5,
        side: THREE.DoubleSide
    }),

    center: new THREE.MeshStandardMaterial({
        color: '#f2b82e',
        roughness: 0.6
    }),

    pollen: new THREE.MeshStandardMaterial({
        color: '#ffcf45',
        roughness: 0.6
    }),

    leaf: new THREE.MeshStandardMaterial({
        color: '#4e9a61',
        roughness: 0.65,
        side: THREE.DoubleSide
    }),

    leafLight: new THREE.MeshStandardMaterial({
        color: '#78b86c',
        roughness: 0.65
    }),

    stem: new THREE.MeshStandardMaterial({
        color: '#39834e',
        roughness: 0.7
    }),

    root: new THREE.MeshStandardMaterial({
        color: '#8b7650',
        roughness: 0.9
    }),

    bud: new THREE.MeshStandardMaterial({
        color: '#438d52',
        roughness: 0.55
    }),

    water: new THREE.MeshPhysicalMaterial({
        color: '#a9d6d0',
        roughness: 0.24,
        metalness: 0.05,
        transparent: true,
        opacity: 0.68,
        clearcoat: 0.7,
        clearcoatRoughness: 0.2
    })
};

/* =====================================================
   КӨМЕКШІ ФУНКЦИЯЛАР
   ===================================================== */

function addMesh(group, geometry, material, position = [0, 0, 0]) {
    const mesh = new THREE.Mesh(geometry, material);

    mesh.position.set(...position);
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    group.add(mesh);
    return mesh;
}

function createTube(group, points, radius, material, segments = 48) {
    const curve = new THREE.CatmullRomCurve3(
        points.map(point => new THREE.Vector3(...point))
    );

    const geometry = new THREE.TubeGeometry(
        curve,
        segments,
        radius,
        10,
        false
    );

    return addMesh(group, geometry, material);
}

function createSphere(group, position, scale, material, detail = 24) {
    const geometry = new THREE.SphereGeometry(1, detail, detail);
    const mesh = addMesh(group, geometry, material, position);

    mesh.scale.set(...scale);
    return mesh;
}

/* =====================================================
   ГҮЛ ЖАПЫРАҚШАСЫ
   ===================================================== */

function createPetal(group, angle, length, width, material, layer) {
    const segments = 28;
    const vertices = [];
    const indices = [];
    const uvs = [];

    for (let i = 0; i <= segments; i++) {
        const t = i / segments;

        const currentWidth =
            Math.sin(Math.PI * t) * width * (0.55 + t * 0.45);

        const y =
            Math.sin(t * Math.PI) * 0.12 +
            t * 0.08;

        for (let j = 0; j <= 8; j++) {
            const across = (j / 8 - 0.5) * 2;

            const x = across * currentWidth;
            const z = -t * length;

            const rotatedX =
                x * Math.cos(angle) - z * Math.sin(angle);

            const rotatedZ =
                x * Math.sin(angle) + z * Math.cos(angle);

            vertices.push(
                rotatedX,
                y + Math.sin(j / 8 * Math.PI) * 0.035,
                rotatedZ
            );

            uvs.push(j / 8, t);
        }
    }

    for (let i = 0; i < segments; i++) {
        for (let j = 0; j < 8; j++) {
            const a = i * 9 + j;
            const b = a + 9;

            indices.push(a, b, a + 1);
            indices.push(b, b + 1, a + 1);
        }
    }

    const geometry = new THREE.BufferGeometry();

    geometry.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(vertices, 3)
    );

    geometry.setAttribute(
        'uv',
        new THREE.Float32BufferAttribute(uvs, 2)
    );

    geometry.setIndex(indices);
    geometry.computeVertexNormals();

    const petal = addMesh(group, geometry, material);
    petal.position.y = layer;

    return petal;
}

/* =====================================================
   ГҮЛДІ ЖАСАУ
   ===================================================== */

function createFlower() {
    const flower = parts.flower;

    const flowerBase = new THREE.Group();
    flowerBase.position.set(0, 1.48, 0);
    flower.add(flowerBase);

    // Сыртқы гүл жапырақшалары
    for (let i = 0; i < 9; i++) {
        const angle = (i / 9) * Math.PI * 2;

        createPetal(
            flowerBase,
            angle,
            1.05,
            0.25,
            materials.petalPink,
            0
        );
    }

    // Ортаңғы жапырақшалар
    for (let i = 0; i < 11; i++) {
        const angle = (i / 11) * Math.PI * 2 + 0.15;

        createPetal(
            flowerBase,
            angle,
            0.82,
            0.22,
            materials.petal,
            0.035
        );
    }

    // Ішкі жапырақшалар
    for (let i = 0; i < 9; i++) {
        const angle = (i / 9) * Math.PI * 2 + 0.3;

        createPetal(
            flowerBase,
            angle,
            0.58,
            0.17,
            materials.petalLight,
            0.075
        );
    }

    // Гүлдің ортасы
    createSphere(
        flowerBase,
        [0, 0.12, 0],
        [0.24, 0.13, 0.24],
        materials.center
    );

    // Аталықтар
    for (let i = 0; i < 28; i++) {
        const angle = Math.random() * Math.PI * 2;
        const radius = 0.06 + Math.random() * 0.16;

        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;

        createTube(
            flowerBase,
            [
                [x, 0.12, z],
                [x * 1.05, 0.25 + Math.random() * 0.08, z * 1.05]
            ],
            0.012,
            materials.center,
            8
        );

        createSphere(
            flowerBase,
            [x * 1.05, 0.27 + Math.random() * 0.08, z * 1.05],
            [0.025, 0.035, 0.025],
            materials.pollen,
            10
        );
    }

    // Гүлдің төменгі жасыл бөлігі
    const calyx = new THREE.Mesh(
        new THREE.SphereGeometry(0.27, 24, 16),
        materials.stem
    );

    calyx.scale.set(1, 0.45, 1);
    calyx.position.y = -0.04;
    calyx.castShadow = true;

    flowerBase.add(calyx);
}

/* =====================================================
   ЖАПЫРАҚ ЖАСАУ
   ===================================================== */

function createLeafMesh(group, x, z, rotation = 0, size = 1) {
    const leafGroup = new THREE.Group();

    leafGroup.position.set(x, 0.88, z);
    leafGroup.rotation.y = rotation;
    leafGroup.scale.setScalar(size);

    group.add(leafGroup);

    const shape = new THREE.Shape();

    shape.moveTo(0, 0);
    shape.bezierCurveTo(-0.55, 0.15, -0.85, 0.75, -0.55, 1.05);
    shape.bezierCurveTo(-0.25, 1.32, 0.25, 1.32, 0.55, 1.05);
    shape.bezierCurveTo(0.85, 0.75, 0.55, 0.15, 0, 0);

    const geometry = new THREE.ShapeGeometry(shape, 24);
    const leaf = addMesh(leafGroup, geometry, materials.leaf);

    leaf.rotation.x = -Math.PI / 2;
    leaf.position.y = 0.015;

    // Жапырақтың орталық жүйкесі
    createTube(
        leafGroup,
        [
            [0, 0.035, 0],
            [0, 0.035, 0.5],
            [0, 0.035, 1.1]
        ],
        0.012,
        materials.leafLight,
        20
    );

    // Бүйір жүйкелері
    for (let i = 1; i <= 5; i++) {
        const t = i / 6;
        const z = t * 0.95;
        const width = Math.sin(t * Math.PI) * 0.52;

        createTube(
            leafGroup,
            [
                [0, 0.032, z],
                [width * 0.55, 0.035, z + 0.1],
                [width, 0.025, z + 0.2]
            ],
            0.006,
            materials.leafLight,
            10
        );

        createTube(
            leafGroup,
            [
                [0, 0.032, z],
                [-width * 0.55, 0.035, z + 0.1],
                [-width, 0.025, z + 0.2]
            ],
            0.006,
            materials.leafLight,
            10
        );
    }

    // Жапырақтың ортасындағы ойық
    createSphere(
        leafGroup,
        [0, 0.02, 0],
        [0.035, 0.025, 0.035],
        materials.stem,
        10
    );

    return leafGroup;
}

function createLeaves() {
    createLeafMesh(parts.leaf, 0.95, 0.1, -0.45, 1.05);
    createLeafMesh(parts.leaf, -1.05, -0.15, 0.7, 0.92);
    createLeafMesh(parts.leaf, 0.15, -1.05, 2.4, 0.8);
}

/* =====================================================
   САБАҚ ПЕН ТАМЫР
   ===================================================== */

function createStems() {
    const stem = parts.stem;

    // Негізгі сабақ
    createTube(
        stem,
        [
            [0, 1.4, 0],
            [0.06, 0.8, 0.03],
            [0.1, 0.1, 0.05],
            [0, -0.65, 0.1],
            [-0.1, -1.4, 0.08],
            [0, -1.8, 0]
        ],
        0.055,
        materials.stem,
        55
    );

    // Жапырақтарға жалғасатын сабақтар
    const stemPaths = [
        [
            [0, 0.85, 0],
            [0.35, 0.75, 0.05],
            [0.75, 0.82, 0.1],
            [0.95, 0.88, 0.1]
        ],
        [
            [0, 0.6, 0],
            [-0.35, 0.72, -0.05],
            [-0.8, 0.82, -0.12],
            [-1.05, 0.88, -0.15]
        ],
        [
            [0, 0.3, 0.05],
            [0.1, 0.55, -0.3],
            [0.13, 0.8, -0.75],
            [0.15, 0.88, -1.05]
        ]
    ];

    stemPaths.forEach(path => {
        createTube(stem, path, 0.035, materials.stem, 35);
    });

    // Тамырсабақ
    createTube(
        stem,
        [
            [-0.65, -1.65, 0],
            [-0.3, -1.78, 0.05],
            [0.1, -1.8, 0],
            [0.55, -1.72, -0.05],
            [0.9, -1.65, 0.05]
        ],
        0.12,
        materials.root,
        35
    );

    // Ұсақ тамырлар
    for (let i = 0; i < 9; i++) {
        const x = -0.5 + i * 0.13;
        const z = (Math.random() - 0.5) * 0.18;

        createTube(
            stem,
            [
                [x, -1.72, z],
                [x + (Math.random() - 0.5) * 0.2, -1.9, z + 0.08],
                [x + (Math.random() - 0.5) * 0.3, -2.05, z + 0.12]
            ],
            0.018,
            materials.root,
            15
        );
    }

    // Тамырдың топыраққа жалғасатын ұсақ бұтақтары
    for (let i = 0; i < 5; i++) {
        const x = -0.35 + i * 0.18;

        createTube(
            stem,
            [
                [x, -1.78, 0],
                [x + 0.1, -1.9, 0.12],
                [x + 0.16, -2.02, 0.2]
            ],
            0.012,
            materials.root,
            12
        );
    }
}

/* =====================================================
   БҮРШІК
   ===================================================== */

function createBud() {
    const bud = parts.bud;

    const budGroup = new THREE.Group();
    budGroup.position.set(1.2, 1.05, -0.8);
    budGroup.rotation.z = -0.25;

    bud.add(budGroup);

    // Бүршіктің негізгі бөлігі
    const budBody = new THREE.Mesh(
        new THREE.SphereGeometry(0.25, 32, 24),
        materials.bud
    );

    budBody.scale.set(0.75, 1.55, 0.75);
    budBody.castShadow = true;

    budGroup.add(budBody);

    // Бүршіктің үшкір ұшы
    const tip = new THREE.Mesh(
        new THREE.ConeGeometry(0.17, 0.35, 24),
        materials.bud
    );

    tip.position.y = 0.4;
    tip.castShadow = true;

    budGroup.add(tip);

    // Сыртқы тостағанша жапырақшалары
    for (let i = 0; i < 5; i++) {
        const angle = (i / 5) * Math.PI * 2;

        const sepal = createSphere(
            budGroup,
            [
                Math.cos(angle) * 0.13,
                -0.05,
                Math.sin(angle) * 0.13
            ],
            [0.09, 0.3, 0.055],
            materials.leaf,
            16
        );

        sepal.rotation.z = Math.cos(angle) * 0.25;
        sepal.rotation.x = Math.sin(angle) * 0.25;
        sepal.rotation.y = -angle;
    }

    // Бүршіктің сабағы
    createTube(
        budGroup,
        [
            [0, -0.3, 0],
            [0.02, -0.55, 0],
            [0.08, -0.85, 0]
        ],
        0.035,
        materials.stem,
        20
    );
}

/* =====================================================
   СУ БЕТІ
   ===================================================== */

function createWater() {
    const waterGroup = new THREE.Group();
    scene.add(waterGroup);

    const waterGeometry = new THREE.CircleGeometry(5, 96);

    const water = new THREE.Mesh(
        waterGeometry,
        materials.water
    );

    water.rotation.x = -Math.PI / 2;
    water.position.y = 0.72;
    water.receiveShadow = true;

    waterGroup.add(water);

    // Су бетіндегі жұмсақ толқындар
    const ringMaterial = new THREE.MeshBasicMaterial({
        color: '#d8f0e9',
        transparent: true,
        opacity: 0.45,
        side: THREE.DoubleSide
    });

    const ringPositions = [
        [0, 0.735, 0],
        [1.55, 0.738, 0.3],
        [-1.5, 0.738, -0.2]
    ];

    ringPositions.forEach((position, index) => {
        const ring = new THREE.Mesh(
            new THREE.RingGeometry(
                index === 0 ? 0.65 : 0.35,
                index === 0 ? 0.68 : 0.38,
                64
            ),
            ringMaterial
        );

        ring.rotation.x = -Math.PI / 2;
        ring.position.set(...position);
        waterGroup.add(ring);
    });

    // Су астындағы түбі
    const bottom = new THREE.Mesh(
        new THREE.CircleGeometry(5, 64),
        new THREE.MeshStandardMaterial({
            color: '#b6a98b',
            roughness: 1
        })
    );

    bottom.rotation.x = -Math.PI / 2;
    bottom.position.y = -2.15;
    waterGroup.add(bottom);

    return waterGroup;
}

/* =====================================================
   ӨСІМДІКТІ ҚҰРАСТЫРУ
   ===================================================== */

createWater();
createStems();
createLeaves();
createFlower();
createBud();

/* =====================================================
   БӨЛІМДЕРДІ ТАҢДАУ
   ===================================================== */

const labels = {
    all: 'Су лалагүлі — толық көрінісі',
    flower: 'Гүл — гүл бөлігі',
    leaf: 'Жапырақ — жапырақ бөлігі',
    stem: 'Сабақ — сабақ пен тамыр',
    bud: 'Бүршік — гүл бүршігі'
};

const cameraPositions = {
    all: [5.5, 4.2, 7],
    flower: [0, 3.2, 4.5],
    leaf: [3.5, 2.5, 3.5],
    stem: [3, 1.5, 4],
    bud: [2.5, 2.5, 3]
};

const cameraTargets = {
    all: [0, 0.3, 0],
    flower: [0, 1.5, 0],
    leaf: [0, 0.9, 0],
    stem: [0, -0.3, 0],
    bud: [1.2, 1.05, -0.8]
};

function selectPart(name) {
    if (!Object.prototype.hasOwnProperty.call(parts, name) && name !== 'all') {
        return;
    }

    const showAll = name === 'all';

    // Жалпы көріністе барлық төрт бөлік көрсетіледі
    Object.entries(parts).forEach(([partName, group]) => {
        group.visible = showAll || partName === name;
    });

    // Таңдалған батырманы белгілеу
    document.querySelectorAll('.part-button').forEach(button => {
        button.classList.toggle(
            'active',
            button.dataset.part === name
        );
    });

    // Камераны қажетті орынға ауыстыру
    const position = cameraPositions[name];
    const target = cameraTargets[name];

    if (position && target) {
        camera.position.set(...position);
        controls.target.set(...target);
        controls.update();
    }

    if (modelLabel) {
        modelLabel.textContent = labels[name] || labels.all;
    }
}

// Бөлім батырмалары
document.querySelectorAll('.part-button').forEach(button => {
    button.addEventListener('click', () => {
        selectPart(button.dataset.part);
    });
});

/* =====================================================
   КӨРІНІСТІ ҚАЛПЫНА КЕЛТІРУ
   ===================================================== */

const resetButton = document.getElementById('resetView');

if (resetButton) {
    resetButton.addEventListener('click', () => {
        selectPart('all');
    });
}

/* =====================================================
   ӨЛШЕМДІ ӨЗГЕРТУ
   ===================================================== */

function resizeRenderer() {
    const width = container.clientWidth;
    const height = container.clientHeight;

    if (!width || !height) return;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
}

const resizeObserver = new ResizeObserver(resizeRenderer);
resizeObserver.observe(container);

window.addEventListener('resize', resizeRenderer);

/* =====================================================
   АНИМАЦИЯ
   ===================================================== */

const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);

    const elapsed = clock.getElapsedTime();

    // Гүлдің өте баяу табиғи қозғалысы
    parts.flower.rotation.y = Math.sin(elapsed * 0.35) * 0.025;

    // Бүршіктің аздап тербелуі
    parts.bud.rotation.y = Math.sin(elapsed * 0.5) * 0.035;

    controls.update();
    renderer.render(scene, camera);
}

animate();

// Бастапқы көрініс — бүкіл өсімдік
selectPart('all');

// Жүктелу хабарламасын жасыру
if (loadingMessage) {
    loadingMessage.classList.add('hidden');
}