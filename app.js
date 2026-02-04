const videoElement = document.getElementById('input_video');
const statusText = document.getElementById('gesture-status');

// --- THREE.JS SETUP ---
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const count = 10000;
const geometry = new THREE.BufferGeometry();
const positions = new Float32Array(count * 3);
const velocities = new Float32Array(count * 3); // For fireworks
const colors = new Float32Array(count * 3);

const templates = {
    sphere: new Float32Array(count * 3),
    heart: new Float32Array(count * 3),
    saturn: new Float32Array(count * 3)
};

// --- SHAPE GENERATION ---
for (let i = 0; i < count; i++) {
    const i3 = i * 3;

    // Sphere
    const phi = Math.acos(-1 + (2 * i) / count);
    const theta = Math.sqrt(count * Math.PI) * phi;
    templates.sphere[i3] = 5 * Math.cos(theta) * Math.sin(phi);
    templates.sphere[i3 + 1] = 5 * Math.sin(theta) * Math.sin(phi);
    templates.sphere[i3 + 2] = 5 * Math.cos(phi);

    // Heart
    const t = Math.random() * Math.PI * 2;
    templates.heart[i3] = 0.35 * (16 * Math.pow(Math.sin(t), 3));
    templates.heart[i3 + 1] = 0.35 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    templates.heart[i3 + 2] = (Math.random() - 0.5) * 2;

    // Saturn
    if (i < count * 0.7) {
        const p = Math.acos(-1 + (2 * i) / (count * 0.7));
        const th = Math.sqrt(count * 0.7 * Math.PI) * p;
        templates.saturn[i3] = 3.5 * Math.cos(th) * Math.sin(p);
        templates.saturn[i3 + 1] = 3.5 * Math.sin(th) * Math.sin(p);
        templates.saturn[i3 + 2] = 3.5 * Math.cos(p);
    } else {
        const angle = Math.random() * Math.PI * 2;
        const r = 6 + Math.random() * 3;
        templates.saturn[i3] = r * Math.cos(angle);
        templates.saturn[i3 + 1] = (Math.random() - 0.5) * 0.3;
        templates.saturn[i3 + 2] = r * Math.sin(angle);
    }

    positions[i3] = templates.sphere[i3];
    positions[i3 + 1] = templates.sphere[i3 + 1];
    positions[i3 + 2] = templates.sphere[i3 + 2];

    colors[i3] = 0.5 + Math.random() * 0.5;
    colors[i3 + 1] = Math.random();
    colors[i3 + 2] = 1.0;
}

geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

const material = new THREE.PointsMaterial({ size: 0.04, vertexColors: true, blending: THREE.AdditiveBlending });
const points = new THREE.Points(geometry, material);
scene.add(points);
camera.position.z = 20;

// --- INTERACTION STATE ---
let currentTarget = templates.sphere;
let handPos = new THREE.Vector3(0, 0, 0);
let isExploding = false;
let explosionStrength = 0;
let lastPinch = 0;
let shapeIndex = 0;
const shapes = [templates.sphere, templates.heart, templates.saturn];

// --- MEDIAPIPE LOGIC ---
function onResults(results) {
    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        const hand = results.multiHandLandmarks[0];
        handPos.x = (hand[9].x - 0.5) * -30;
        handPos.y = (hand[9].y - 0.5) * -30;

        // Pinch Detection (Change Shape)
        const pinchDist = Math.hypot(hand[4].x - hand[8].x, hand[4].y - hand[8].y);
        if (pinchDist < 0.04 && Date.now() - lastPinch > 1000) {
            shapeIndex = (shapeIndex + 1) % shapes.length;
            currentTarget = shapes[shapeIndex];
            lastPinch = Date.now();
            statusText.innerText = "Shape Morphed!";
        }

        // Open Palm Detection (Fireworks)
        // Check distance between wrist (0) and middle finger tip (12)
        const palmOpenDist = Math.hypot(hand[0].x - hand[12].x, hand[0].y - hand[12].y);
        if (palmOpenDist > 0.45 && !isExploding) {
            triggerFireworks();
        }
    }
}

function triggerFireworks() {
    isExploding = true;
    explosionStrength = 1.5;
    statusText.innerText = "FIREWORKS!";

    const pos = geometry.attributes.position.array;
    for (let i = 0; i < count; i++) {
        velocities[i * 3] = (Math.random() - 0.5) * 2;
        velocities[i * 3 + 1] = (Math.random() - 0.5) * 2;
        velocities[i * 3 + 2] = (Math.random() - 0.5) * 2;
    }

    setTimeout(() => {
        isExploding = false;
        statusText.innerText = "Idle";
    }, 1500);
}

const hands = new Hands({ locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}` });
hands.setOptions({ maxNumHands: 1, modelComplexity: 1, minDetectionConfidence: 0.5 });
hands.onResults(onResults);

const cam = new Camera(videoElement, {
    onFrame: async () => { await hands.send({ image: videoElement }); },
    width: 640, height: 480
});
cam.start();

// --- ANIMATION LOOP ---
function animate() {
    requestAnimationFrame(animate);
    const posArr = geometry.attributes.position.array;

    for (let i = 0; i < count; i++) {
        const i3 = i * 3;

        if (isExploding) {
            // Apply explosion force
            posArr[i3] += velocities[i3] * explosionStrength;
            posArr[i3 + 1] += velocities[i3 + 1] * explosionStrength;
            posArr[i3 + 2] += velocities[i3 + 2] * explosionStrength;
            explosionStrength *= 0.999; // Damping
        } else {
            // Smoothly return to shape and follow hand
            posArr[i3] += (currentTarget[i3] + handPos.x - posArr[i3]) * 0.06;
            posArr[i3 + 1] += (currentTarget[i3 + 1] + handPos.y - posArr[i3 + 1]) * 0.06;
            posArr[i3 + 2] += (currentTarget[i3 + 2] - posArr[i3 + 2]) * 0.06;
        }
    }

    geometry.attributes.position.needsUpdate = true;
    points.rotation.y += 0.003;
    renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});