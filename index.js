// ============================================
// VARIABLES GLOBALES Y CONFIGURACIÓN
// ============================================

let currentExperiment = 1; // Experimentos: 1, 2, 3
let canvas;
let lastFrameTime = 0;

// Variables compartidas entre experimentos
let draggingBlock = null;
let draggingIcon = null;

// ============================================
// EXPERIMENTO 1: TRANSFERENCIA DE CALOR
// ============================================

// Variables específicas del experimento 1
let block1, block2;
let fireIcon, iceIcon;
let heatTransferRate = 0.02;
let entropy = 0;
let lastEntropyUpdate = 0;
let initialTemp1 = 350; // K
let initialTemp2 = 250; // K

// Clase para bloques del experimento 1
class Block {
    constructor(x, y, width, height, temp, color, id) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.temp = temp;
        this.initialTemp = temp;
        this.color = color;
        this.id = id;
        this.isDragging = false;
        this.offsetX = 0;
        this.offsetY = 0;
    }
    
    display() {
        // Calcular color basado en temperatura (de azul a rojo)
        let colorRatio = (this.temp - 200) / 200;
        colorRatio = constrain(colorRatio, 0, 1);
        
        // Interpolar entre azul (frío) y rojo (caliente)
        let r = 50 + colorRatio * 200;
        let g = 100;
        let b = 200 - colorRatio * 150;
        
        fill(r, g, b);
        stroke(255);
        strokeWeight(2);
        rect(this.x, this.y, this.width, this.height, 5);
        
        // Mostrar temperatura dentro del bloque
        fill(255);
        noStroke();
        textSize(16);
        textAlign(CENTER, CENTER);
        text(`T${this.id} = ${Math.round(this.temp)} K`, 
             this.x + this.width/2, 
             this.y + this.height/2);
    }
    
    contains(mx, my) {
        return mx > this.x && mx < this.x + this.width &&
               my > this.y && my < this.y + this.height;
    }
    
    updateTemp(change) {
        this.temp += change;
        this.temp = constrain(this.temp, 200, 400);
    }
    
    reset() {
        this.temp = this.initialTemp;
    }
    
    setPosition(x, y) {
        this.x = x;
        this.y = y;
    }
}

// ============================================
// EXPERIMENTO 2: MOTOR STIRLING
// ============================================

// Variables específicas del experimento 2
let stirlingEngine;
let flameIcon;
let isFlameHeating = false;
let engineRunning = false;
let engineStartTime = 0;
let engineRunningTime = 0;
let totalWorkDone = 0;
let heatInput = 0;
let heatOutput = 0;
let engineEfficiency = 0;

// Clase para el motor Stirling
class StirlingEngine {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.angle = 0;
        this.speed = 0;
        this.maxSpeed = 0.05;
        this.acceleration = 0.001;
        this.deceleration = 0.0005;
        this.pistonOffset = 0;
        this.heatExchangerTemp = 300;
        this.coolerTemp = 280;
        this.workingGasTemp = 290;
        this.cylinderPressure = 100;
        this.pistonRadius = 40;
        this.connectingRodLength = 120;
        this.flywheelRadius = 60;
        this.isHeated = false;
    }
    
    update() {
        // Actualizar velocidad del motor
        if (this.isHeated) {
            this.speed = min(this.speed + this.acceleration, this.maxSpeed);
        } else {
            this.speed = max(this.speed - this.deceleration, 0);
        }
        
        // Actualizar ángulo de rotación
        this.angle += this.speed;
        this.pistonOffset = this.flywheelRadius * cos(this.angle);
        
        // Simular transferencia de calor
        if (this.isHeated) {
            this.heatExchangerTemp = min(this.heatExchangerTemp + 0.1, 500);
            this.workingGasTemp = min(this.workingGasTemp + 0.05, 450);
            
            if (sin(this.angle) > 0.7) {
                this.cylinderPressure = min(this.cylinderPressure + 0.5, 150);
            }
        } else {
            this.heatExchangerTemp = max(this.heatExchangerTemp - 0.05, 300);
            this.coolerTemp = max(this.coolerTemp - 0.02, 280);
            this.workingGasTemp = max(this.workingGasTemp - 0.03, 290);
            this.cylinderPressure = max(this.cylinderPressure - 0.1, 100);
        }
        
        // Simular ciclo térmico
        this.simulateThermodynamicCycle();
    }
    
    simulateThermodynamicCycle() {
        let deltaT = this.heatExchangerTemp - this.coolerTemp;
        let cycleWork = deltaT * 0.01 * this.speed;
        
        if (this.isHeated) {
            heatInput += deltaT * 0.02;
            heatOutput += this.coolerTemp * 0.01;
        }
        
        if (this.speed > 0) {
            totalWorkDone += cycleWork;
        }
        
        if (heatInput > 0) {
            engineEfficiency = (totalWorkDone / heatInput) * 100;
            engineEfficiency = constrain(engineEfficiency, 0, 100);
        }
    }
    
    display() {
        push();
        translate(this.x, this.y);
        
        // Dibujar base del motor
        fill(100, 100, 120);
        stroke(150);
        strokeWeight(2);
        rect(-150, 50, 300, 30, 5);
        
        // Intercambiador caliente
        let hotColor = map(this.heatExchangerTemp, 300, 500, 100, 255);
        fill(255, hotColor, 50);
        rect(-120, -80, 80, 130, 5);
        fill(0);
        textSize(14);
        textAlign(CENTER);
        text("Caliente", -80, -100);
        text(`${Math.round(this.heatExchangerTemp)} K`, -80, -20);
        
        // Intercambiador frío
        let coldColor = map(this.coolerTemp, 280, 300, 100, 200);
        fill(50, coldColor, 255);
        rect(40, -80, 80, 130, 5);
        text("Frío", 80, -100);
        text(`${Math.round(this.coolerTemp)} K`, 80, -20);
        
        // Cilindro y pistón
        fill(180, 180, 200);
        rect(-30, -100, 60, 200, 10);
        
        fill(220, 220, 230);
        let pistonY = -80 + this.pistonOffset;
        rect(-25, pistonY, 50, 30, 5);
        
        // Biela
        stroke(100);
        strokeWeight(4);
        line(0, pistonY + 15, 0, 0);
        
        // Volante
        fill(80, 80, 100);
        stroke(120);
        strokeWeight(3);
        ellipse(0, 0, this.flywheelRadius * 2);
        
        // Radio del volante
        stroke(200, 100, 50);
        strokeWeight(3);
        let crankX = this.flywheelRadius * cos(this.angle);
        let crankY = this.flywheelRadius * sin(this.angle);
        line(0, 0, crankX, crankY);
        
        // Punto en el borde
        fill(255, 50, 50);
        noStroke();
        ellipse(crankX, crankY, 10, 10);
        
        // Indicador de presión
        fill(255, 200, 50);
        let pressureHeight = map(this.cylinderPressure, 100, 150, 0, 60);
        rect(50, -60 - pressureHeight, 20, pressureHeight, 3);
        
        fill(0);
        textSize(12);
        text("Presión", 60, 10);
        text(`${Math.round(this.cylinderPressure)} kPa`, 60, 25);
        
        pop();
    }
    
    isNearHotExchanger(mx, my) {
        let hotExchangerX = this.x - 80;
        let hotExchangerY = this.y - 15;
        let d = dist(mx, my, hotExchangerX, hotExchangerY);
        return d < 60;
    }
    
    setHeated(heated) {
        this.isHeated = heated;
    }
    
    reset() {
        this.angle = 0;
        this.speed = 0;
        this.heatExchangerTemp = 300;
        this.coolerTemp = 280;
        this.workingGasTemp = 290;
        this.cylinderPressure = 100;
        this.isHeated = false;
    }
}

// ============================================
// EXPERIMENTO 3: CICLO DE CARNOT
// ============================================

// Variables específicas del experimento 3
let carnotCycles = [];
let cycleFlameIcon;
let isCycleHeating = false;
let idealEfficiency = 100; // Siempre 100% para ciclo ideal
let realEfficiency = 0;    // Comienza en 0% para ciclo real
let idealWork = 0;
let realWork = 0;
let cycleEntropy = 0;
let cycleRunning = false;
let cycleStartTime = 0;
let cycleTime = 0;
let lastIdealParticleTime = 0;
let lastRealParticleTime = 0;

// Clase para ciclos de Carnot - COMPLETAMENTE CORREGIDA
class CarnotCycle {
    constructor(x, y, width, height, isIdeal = false) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.isIdeal = isIdeal;
        this.hotReservoirTemp = 500;
        this.coldReservoirTemp = 300;
        this.heatInput = 0;
        this.workOutput = 0;
        this.heatWaste = 0;
        this.efficiency = isIdeal ? 0 : 0; // Comienza en 0, se incrementa hasta el objetivo
        this.targetEfficiency = isIdeal ? 100 : 30; // Objetivo final
        this.particles = [];
        this.cycleProgress = 0;
        this.cycleSpeed = 0.01;
        this.isHeated = false;
        this.lastParticleTime = 0;
        this.particleInterval = isIdeal ? 300 : 500; // ms entre partículas (más frecuentes en ideal)
        
        // Posiciones fijas para el ciclo
        this.hotCenterX = x + width/2;
        this.hotCenterY = y + 40;
        this.machineCenterX = x + width/2;
        this.machineCenterY = y + height/2;
        this.coldCenterX = x + width/2;
        this.coldCenterY = y + height - 40;
        this.workStartX = x + width/2 + 30;
        this.workEndX = x + width - 30;
    }
    
    update() {
        // Actualizar progreso del ciclo
        if (this.isHeated) {
            this.cycleProgress += this.cycleSpeed;
            if (this.cycleProgress > 1) {
                this.cycleProgress = 0;
            }
            
            // Incrementar eficiencia hacia el objetivo si está siendo calentado
            if (this.efficiency < this.targetEfficiency) {
                this.efficiency = min(this.efficiency + 0.5, this.targetEfficiency);
            }
            
            // Generar partículas
            let currentTime = millis();
            if (currentTime - this.lastParticleTime > this.particleInterval) {
                this.generateParticles();
                this.lastParticleTime = currentTime;
            }
        } else {
            // Si no está siendo calentado, la eficiencia disminuye gradualmente
            if (this.efficiency > 0) {
                this.efficiency = max(this.efficiency - 0.2, 0);
            }
        }
        
        // Actualizar partículas
        for (let i = this.particles.length - 1; i >= 0; i--) {
            let p = this.particles[i];
            p.update();
            
            // Eliminar partículas que hayan completado su ciclo
            if (p.isFinished()) {
                this.particles.splice(i, 1);
            }
        }
        
        // Actualizar trabajo basado en eficiencia
        if (this.isHeated) {
            // Calor de entrada aumenta con el tiempo
            this.heatInput += 0.5;
            
            // Trabajo = calor de entrada * eficiencia
            this.workOutput = this.heatInput * (this.efficiency / 100);
            
            // Calor residual = calor de entrada - trabajo
            this.heatWaste = max(0, this.heatInput - this.workOutput);
        }
    }
    
    generateParticles() {
        // Para ambos ciclos: partículas de calor (rojas) desde el foco caliente a la máquina
        let heatParticle = new CycleParticle(
            this.hotCenterX, this.hotCenterY,
            this.machineCenterX, this.machineCenterY,
            'heat',
            this.isIdeal
        );
        this.particles.push(heatParticle);
        
        // Partículas de trabajo (verdes) desde la máquina hacia la derecha
        // Ciclo ideal: más partículas
        // Ciclo real: menos partículas
        let workParticleCount = this.isIdeal ? 3 : 1;
        
        for (let i = 0; i < workParticleCount; i++) {
            let workParticle = new CycleParticle(
                this.workStartX, this.machineCenterY,
                this.workEndX, this.machineCenterY,
                'work',
                this.isIdeal
            );
            this.particles.push(workParticle);
        }
        
        // Partículas de calor residual (azules) desde la máquina al foco frío (solo ciclo real)
        if (!this.isIdeal) {
            let wasteParticle = new CycleParticle(
                this.machineCenterX, this.machineCenterY,
                this.coldCenterX, this.coldCenterY,
                'waste',
                this.isIdeal
            );
            this.particles.push(wasteParticle);
        }
    }
    
    display() {
        // Contenedor del ciclo
        stroke(this.isIdeal ? 100 : 150);
        strokeWeight(2);
        noFill();
        rect(this.x, this.y, this.width, this.height, 10);
        
        // Título
        fill(255);
        noStroke();
        textSize(18);
        textAlign(CENTER);
        text(this.isIdeal ? "Ciclo Ideal" : "Ciclo Real", 
             this.x + this.width/2, this.y - 10);
        
        // Foco caliente
        fill(255, 100, 50, 150);
        stroke(255, 150, 50);
        strokeWeight(2);
        rect(this.x + 20, this.y + 20, this.width - 40, 40, 5);
        
        fill(255);
        textSize(14);
        text("FOCO CALIENTE", this.x - 50 + this.width/2, this.y + 40);
        textSize(14);
        text(`Tc = ${this.hotReservoirTemp} K`, this.x  + 70 + this.width/2, this.y + 40);
        
        // Foco frío
        fill(50, 150, 255, 150);
        stroke(100, 180, 255);
        rect(this.x + 20, this.y + this.height - 60, this.width - 40, 40, 5);
        
        fill(255);
        textSize(16);
        text("FOCO FRÍO", this.x - 50 + this.width/2, this.y + this.height - 40);
        textSize(14);
        text(`Tf = ${this.coldReservoirTemp} K`, this.x + 70 + this.width/2, this.y + this.height - 40);
        
        // Máquina térmica
        fill(200, 200, 220, 200);
        stroke(150);
        rect(this.x + this.width/2 - 50, this.y + this.height/2 - 40, 100, 80, 8);
        
        fill(0);
        textSize(16);
        text("MÁQUINA", this.x + this.width/2, this.y + this.height/2 - 10);
        text("TÉRMICA", this.x + this.width/2, this.y + this.height/2 + 10);
        
        // Flechas
        this.drawArrows();
        
        // Partículas (dibujar después de todo lo estático)
        for (let particle of this.particles) {
            particle.display();
        }
    }
    
    drawArrows() {
        // Flecha de calor de entrada (Qc) - roja
        this.drawArrow(
            this.hotCenterX, this.hotCenterY + 30,
            this.machineCenterX, this.machineCenterY - 40,
            color(255, 50, 50),
            "Qc"
        );
        
        // Flecha de trabajo (W) - verde
        this.drawArrow(
            this.workStartX, this.machineCenterY,
            this.workEndX, this.machineCenterY,
            color(50, 255, 50),
            "W"
        );
        
        // Flecha de calor residual (Qf) - azul (solo ciclo real)
        if (!this.isIdeal) {
            this.drawArrow(
                this.machineCenterX, this.machineCenterY + 40,
                this.coldCenterX, this.coldCenterY - 30,
                color(50, 100, 255),
                "Qf"
            );
        }
    }
    
    drawArrow(x1, y1, x2, y2, arrowColor, label) {
        stroke(arrowColor);
        strokeWeight(3);
        line(x1, y1, x2, y2);
        
        let angle = atan2(y2 - y1, x2 - x1);
        push();
        translate(x2, y2);
        rotate(angle);
        fill(arrowColor);
        noStroke();
        triangle(0, 0, -10, -5, -10, 5);
        pop();
        
        fill(arrowColor);
        noStroke();
        textSize(14);
        textAlign(CENTER);
        text(label, (x1 + x2) / 2, (y1 + y2) / 2 - (y1 < y2 ? -10 : 10));
    }
    
    isNearHotReservoir(mx, my) {
        return dist(mx, my, this.hotCenterX, this.hotCenterY) < 50;
    }
    
    setHeated(heated) {
        this.isHeated = heated;
        this.cycleSpeed = heated ? 0.01 : 0.001;
    }
    
    reset() {
        this.heatInput = 0;
        this.workOutput = 0;
        this.heatWaste = 0;
        this.efficiency = 0;
        this.particles = [];
        this.cycleProgress = 0;
        this.cycleSpeed = 0.01;
        this.isHeated = false;
        this.lastParticleTime = 0;
    }
}

// Clase para partículas del ciclo de Carnot - SIMPLIFICADA Y FUNCIONAL
class CycleParticle {
    constructor(startX, startY, endX, endY, type, isIdeal) {
        this.startX = startX;
        this.startY = startY;
        this.endX = endX;
        this.endY = endY;
        this.x = startX;
        this.y = startY;
        this.type = type;
        this.isIdeal = isIdeal;
        this.progress = 0;
        this.speed = random(0.008, 0.015);
        this.size = type === 'work' ? random(8, 12) : random(6, 10);
        this.trail = [];
        this.maxTrail = 6;
        
        // Colores según tipo
        if (type === 'heat') {
            this.color = color(255, 50, 50); // Rojo
        } else if (type === 'work') {
            this.color = color(50, 255, 50); // Verde
        } else if (type === 'waste') {
            this.color = color(50, 100, 255); // Azul
        }
    }
    
    update() {
        // Guardar posición actual en el rastro
        this.trail.push({x: this.x, y: this.y});
        if (this.trail.length > this.maxTrail) {
            this.trail.shift();
        }
        
        // Avanzar progreso
        this.progress += this.speed;
        
        // Calcular nueva posición (interpolación lineal)
        this.x = lerp(this.startX, this.endX, this.progress);
        this.y = lerp(this.startY, this.endY, this.progress);
        
        // Para partículas de trabajo, añadir un poco de movimiento aleatorio
        if (this.type === 'work') {
            this.y += sin(this.progress * PI * 2) * 3;
        }
    }
    
    display() {
        // Dibujar rastro
        for (let i = 0; i < this.trail.length; i++) {
            let alpha = map(i, 0, this.trail.length, 30, 100);
            let size = map(i, 0, this.trail.length, this.size * 0.3, this.size * 0.6);
            fill(red(this.color), green(this.color), blue(this.color), alpha);
            noStroke();
            ellipse(this.trail[i].x, this.trail[i].y, size, size);
        }
        
        // Dibujar partícula principal
        fill(this.color);
        noStroke();
        ellipse(this.x, this.y, this.size, this.size);
        
        // Para partículas de trabajo, hacer un efecto brillante
        if (this.type === 'work') {
            fill(255, 255, 255, 100);
            ellipse(this.x, this.y, this.size * 0.6, this.size * 0.6);
        }
    }
    
    isFinished() {
        return this.progress >= 1.0;
    }
}

// ============================================
// CLASE PARA ICONOS INTERACTIVOS
// ============================================

class Icon {
    constructor(x, y, size, type) {
        this.x = x;
        this.y = y;
        this.size = size;
        this.type = type; // 'fire', 'ice', 'flame', 'cycle-flame'
        this.isDragging = false;
        this.offsetX = 0;
        this.offsetY = 0;
    }
    
    display() {
        // Dibujar icono según tipo
        if (this.type === 'fire') {
            fill(255, 100, 0);
            textSize(this.size);
            textAlign(CENTER, CENTER);
            text('🔥', this.x, this.y);
        } else if (this.type === 'ice') {
            fill(100, 150, 255);
            textSize(this.size);
            textAlign(CENTER, CENTER);
            text('❄️', this.x, this.y);
        } else if (this.type === 'flame') {
            fill(255, 100, 0, 200);
            textSize(this.size);
            textAlign(CENTER, CENTER);
            text('🔥', this.x, this.y);
            
            // Efecto de llama parpadeante
            if (currentExperiment === 2 && isFlameHeating) {
                let flicker = random(-5, 5);
                let flameSize = this.size + sin(frameCount * 0.2) * 5 + flicker;
                textSize(flameSize);
                text('🔥', this.x, this.y + flicker * 0.5);
            }
        } else if (this.type === 'cycle-flame') {
            fill(255, 100, 0, 200);
            textSize(this.size);
            textAlign(CENTER, CENTER);
            text('🔥', this.x, this.y);
            
            // Efecto de llama parpadeante
            if (currentExperiment === 3 && isCycleHeating) {
                let flicker = random(-5, 5);
                let flameSize = this.size + sin(frameCount * 0.2) * 5 + flicker;
                textSize(flameSize);
                text('🔥', this.x, this.y + flicker * 0.5);
            }
        }
        
        // Área de arrastre
        noFill();
        stroke(255, 200);
        strokeWeight(2);
        ellipse(this.x, this.y, this.size * 1.5);
    }
    
    contains(mx, my) {
        return dist(mx, my, this.x, this.y) < this.size * 0.8;
    }
    
    setPosition(x, y) {
        this.x = x;
        this.y = y;
    }
}

// ============================================
// FUNCIONES DE CONFIGURACIÓN Y DIBUJO
// ============================================

function setup() {
    canvas = createCanvas(800, 400);
    canvas.parent('simulation-container');
    
    // Inicializar el experimento 1 por defecto
    setupExperiment1();
    
    // Inicializar tiempo
    lastFrameTime = millis();
}

function draw() {
    // Calcular delta time
    let currentTime = millis();
    let deltaTime = (currentTime - lastFrameTime) / 1000;
    lastFrameTime = currentTime;
    
    // Actualizar tiempos según experimento
    if (currentExperiment === 2 && engineRunning) {
        engineRunningTime = (currentTime - engineStartTime) / 1000;
    }
    if (currentExperiment === 3 && cycleRunning) {
        cycleTime = (currentTime - cycleStartTime) / 1000;
    }
    
    // Dibujar experimento activo
    if (currentExperiment === 1) {
        drawExperiment1();
    } else if (currentExperiment === 2) {
        drawExperiment2(deltaTime);
    } else if (currentExperiment === 3) {
        drawExperiment3(deltaTime);
    }
}

// ============================================
// FUNCIONES DEL EXPERIMENTO 1
// ============================================

function setupExperiment1() {
    // Crear bloques
    block1 = new Block(150, 150, 120, 100, initialTemp1, [200, 50, 50], 1);
    block2 = new Block(530, 150, 120, 100, initialTemp2, [50, 100, 200], 2);
    
    // Crear iconos
    fireIcon = new Icon(700, 80, 40, 'fire');
    iceIcon = new Icon(700, 160, 40, 'ice');
    
    // Actualizar interfaz
    updateExperimentUI("Transferencia de Calor entre Bloques",
                      "Calienta o enfría los bloques y obsérvalos interactuar para ver cómo fluye el calor del más caliente al más frío.",
                      1);
    
    // Inicializar entropía
    entropy = calculateEntropy(block1.temp, block2.temp);
    lastEntropyUpdate = entropy;
    updateExperiment1Metrics();
}

function drawExperiment1() {
    // Fondo
    background(26, 38, 57);
    
    // Título e instrucciones
    drawExperimentHeader("Experimento 1: Transferencia de Calor entre Bloques");
                        
    drawExperimentFooter("Arrastra los bloques para ponerlos en contacto. Usa 🔥 y ❄️ para cambiar temperaturas.");
                            
    // Transferencia de calor si están en contacto
    if (blocksInContact()) {
        transferHeat();
        let newEntropy = calculateEntropy(block1.temp, block2.temp);
        if (newEntropy !== lastEntropyUpdate) {
            entropy = newEntropy;
            lastEntropyUpdate = entropy;
            updateExperiment1Metrics();
        }
    }
    
    // Mostrar elementos
    block1.display();
    block2.display();
    fireIcon.display();
    iceIcon.display();
    
    // Efectos visuales
    if (blocksInContact()) {
        showHeatTransfer();
    }
    
    // Manejar arrastre
    handleDragging();
    
    // Línea de conexión si están cerca
    if (blocksAreClose()) {
        stroke(255, 150);
        strokeWeight(2);
        line(block1.x + block1.width, block1.y + block1.height/2, 
             block2.x, block2.y + block2.height/2);
    }
}

function blocksInContact() {
    let block1Right = block1.x + block1.width;
    let block2Left = block2.x;
    let horizontalOverlap = block1Right >= block2Left - 5 && block1.x <= block2.x + block2.width + 5;
    let verticalOverlap = block1.y + block1.height >= block2.y && block1.y <= block2.y + block2.height;
    return horizontalOverlap && verticalOverlap;
}

function blocksAreClose() {
    let distance = dist(block1.x + block1.width, block1.y + block1.height/2,
                       block2.x, block2.y + block2.height/2);
    return distance < 150 && distance > 10;
}

function transferHeat() {
    if (block1.temp > block2.temp) {
        let heatFlow = heatTransferRate * (block1.temp - block2.temp);
        block1.updateTemp(-heatFlow * 0.5);
        block2.updateTemp(heatFlow * 0.5);
    } else if (block2.temp > block1.temp) {
        let heatFlow = heatTransferRate * (block2.temp - block1.temp);
        block2.updateTemp(-heatFlow * 0.5);
        block1.updateTemp(heatFlow * 0.5);
    }
    updateExperiment1Metrics();
}

function showHeatTransfer() {
    let heatDirection, fromBlock, toBlock;
    
    if (block1.temp > block2.temp) {
        fromBlock = block1;
        toBlock = block2;
        heatDirection = 1;
    } else if (block2.temp > block1.temp) {
        fromBlock = block2;
        toBlock = block1;
        heatDirection = -1;
    } else {
        return;
    }
    
    let x1 = fromBlock.x + (heatDirection > 0 ? fromBlock.width : 0);
    let y1 = fromBlock.y + fromBlock.height/2;
    let x2 = toBlock.x + (heatDirection > 0 ? 0 : toBlock.width);
    let y2 = toBlock.y + toBlock.height/2;
    
    for (let i = 0; i < 5; i++) {
        let offset = (frameCount + i * 20) % 60;
        let progress = offset / 60;
        let x = lerp(x1, x2, progress);
        let y = lerp(y1, y2, progress) + sin(progress * PI) * 10;
        
        let particleSize = 8 + sin(progress * PI) * 4;
        let heatIntensity = (fromBlock.temp - 200) / 200;
        let r = 255;
        let g = 150 - heatIntensity * 100;
        let b = 50;
        
        fill(r, g, b, 200);
        noStroke();
        ellipse(x, y, particleSize);
    }
}

function calculateEntropy(temp1, temp2) {
    let deltaT = abs(temp1 - temp2);
    let avgT = (temp1 + temp2) / 2;
    let entropyValue = 100 * (1 - deltaT / (2 * avgT));
    return parseFloat(entropyValue.toFixed(2));
}

function updateExperiment1Metrics() {
    document.getElementById('temp1').textContent = Math.round(block1.temp) + " K";
    document.getElementById('temp2').textContent = Math.round(block2.temp) + " K";
    document.getElementById('entropy').textContent = entropy.toFixed(2);
}

// ============================================
// FUNCIONES DEL EXPERIMENTO 2
// ============================================

function setupExperiment2() {
    // Crear motor
    stirlingEngine = new StirlingEngine(width/2, height/2);
    flameIcon = new Icon(700, 100, 50, 'flame');
    
    // Reiniciar variables
    resetExperiment2Variables();
    
    // Actualizar interfaz
    updateExperimentUI("Motor Stirling",
                      "Acerca la llama al intercambiador caliente para hacer funcionar el motor. Observa cómo cambia la entropía y el calor intercambiado.",
                      2);
}

function drawExperiment2(deltaTime) {
    // Fondo
    background(26, 38, 57);
    
    // Título e instrucciones
    drawExperimentHeader("Experimento 2: Motor Stirling");
    
    drawExperimentFooter("Arrastra la llama 🔥 hacia el intercambiador caliente (izquierda) para hacer funcionar el motor.");
    
    // Actualizar y mostrar motor
    stirlingEngine.update();
    stirlingEngine.display();
    
    // Mostrar icono
    flameIcon.display();
    
    // Manejar interacción con la llama
    handleFlameInteraction();
    
    // Actualizar métricas
    updateExperiment2Metrics();
    
    // Efectos visuales
    if (isFlameHeating && stirlingEngine.isNearHotExchanger(flameIcon.x, flameIcon.y)) {
        showFlameEffect();
        updateStatus("✓ MOTOR EN FUNCIONAMIENTO - La llama está calentando el intercambiador");
    } else if (stirlingEngine.speed > 0) {
        updateStatus("⏸ MOTOR DETENIÉNDOSE - Acerca la llama para mantenerlo funcionando");
    } else {
        updateStatus("✗ MOTOR DETENIDO - Arrastra la llama 🔥 hacia el intercambiador caliente");
    }
}

function handleFlameInteraction() {
    if (draggingIcon === flameIcon) {
        flameIcon.x = mouseX + flameIcon.offsetX;
        flameIcon.y = mouseY + flameIcon.offsetY;
        
        if (stirlingEngine.isNearHotExchanger(mouseX, mouseY)) {
            stirlingEngine.setHeated(true);
            isFlameHeating = true;
            if (!engineRunning) {
                engineRunning = true;
                engineStartTime = millis();
            }
        } else {
            stirlingEngine.setHeated(false);
            isFlameHeating = false;
        }
    } else {
        if (stirlingEngine.isNearHotExchanger(flameIcon.x, flameIcon.y)) {
            stirlingEngine.setHeated(true);
            isFlameHeating = true;
            if (!engineRunning) {
                engineRunning = true;
                engineStartTime = millis();
            }
        } else {
            stirlingEngine.setHeated(false);
            isFlameHeating = false;
        }
    }
}

function showFlameEffect() {
    let hotExchangerX = stirlingEngine.x - 80;
    let hotExchangerY = stirlingEngine.y - 15;
    
    for (let i = 0; i < 5; i++) {
        let angle = random(TWO_PI);
        let distance = random(20, 50);
        let x = hotExchangerX + cos(angle) * distance;
        let y = hotExchangerY + sin(angle) * distance;
        let size = random(5, 15);
        
        let heatIntensity = random(0.5, 1);
        fill(255, 255 * heatIntensity, 50, 150);
        noStroke();
        ellipse(x, y, size, size);
    }
    
    push();
    translate(hotExchangerX, hotExchangerY);
    noFill();
    stroke(255, 150, 50, 100);
    strokeWeight(2);
    let pulseSize = 40 + sin(frameCount * 0.1) * 10;
    ellipse(0, 0, pulseSize, pulseSize);
    pop();
}

function calculateStirlingEntropy() {
    let deltaT = stirlingEngine.heatExchangerTemp - stirlingEngine.coolerTemp;
    let entropyIncrease = (engineRunningTime * deltaT * 0.0001) + 
                         (heatInput > 0 ? heatOutput / stirlingEngine.coolerTemp - heatInput / stirlingEngine.heatExchangerTemp : 0);
    return max(entropyIncrease, 0);
}

function updateExperiment2Metrics() {
    document.getElementById('engine-time').textContent = engineRunningTime.toFixed(1) + " s";
    document.getElementById('engine-speed').textContent = (stirlingEngine.speed * 1000).toFixed(1) + " rpm";
    document.getElementById('heat-input').textContent = heatInput.toFixed(2) + " J";
    document.getElementById('work-output').textContent = totalWorkDone.toFixed(2) + " J";
    document.getElementById('heat-output').textContent = heatOutput.toFixed(2) + " J";
    document.getElementById('engine-efficiency').textContent = engineEfficiency.toFixed(1) + " %";
    document.getElementById('hot-temp').textContent = Math.round(stirlingEngine.heatExchangerTemp) + " K";
    document.getElementById('cold-temp').textContent = Math.round(stirlingEngine.coolerTemp) + " K";
    document.getElementById('engine-entropy').textContent = calculateStirlingEntropy().toFixed(3) + " J/K";
}

function resetExperiment2Variables() {
    engineRunning = false;
    engineStartTime = 0;
    engineRunningTime = 0;
    totalWorkDone = 0;
    heatInput = 0;
    heatOutput = 0;
    engineEfficiency = 0;
    isFlameHeating = false;
}

// ============================================
// FUNCIONES DEL EXPERIMENTO 3 - CORREGIDAS COMPLETAMENTE
// ============================================

function setupExperiment3() {
    // Crear ciclos
    carnotCycles = [
        new CarnotCycle(50, 50, 340, 300, true),   // Ciclo ideal (izquierda)
        new CarnotCycle(410, 50, 340, 300, false)  // Ciclo real (derecha)
    ];
    
    cycleFlameIcon = new Icon(750, 100, 50, 'cycle-flame');
    
    // Reiniciar variables
    resetExperiment3Variables();
    
    // Actualizar interfaz
    updateExperimentUI("Ciclo de Carnot aplicado a la segunda ley de la termodinámica",
                      "Acerca la llama a los focos calientes para activar los ciclos. Rojo: calor, Verde: trabajo, Azul: calor residual.",
                      3);
}

function drawExperiment3(deltaTime) {
    // Fondo
    background(26, 38, 57);
    
    // Título e instrucciones
    drawExperimentHeader("Experimento 3: Ciclo de Carnot - Ideal vs Real");

    drawExperimentFooter("Arrastra la llama 🔥 hacia los focos calientes para activar los ciclos. Rojo: calor, Verde: trabajo, Azul: calor residual.");
    
    // Actualizar ciclos
    let anyCycleHeated = false;
    for (let cycle of carnotCycles) {
        cycle.update();
        if (cycle.isHeated) anyCycleHeated = true;
    }
    
    // Mostrar ciclos
    for (let cycle of carnotCycles) {
        cycle.display();
    }
    
    // Mostrar icono
    cycleFlameIcon.display();
    
    // Manejar interacción
    handleCycleFlameInteraction();
    
    // Actualizar métricas GLOBALES del experimento 3
    updateExperiment3GlobalMetrics();
    
    // Efectos visuales
    if (isCycleHeating) {
        showCycleFlameEffect();
        updateStatus("✓ CICLOS ACTIVOS - La llama está calentando los focos calientes");
    } else {
        updateStatus("✗ CICLOS INACTIVOS - Acerca la llama a los focos calientes para activarlos");
    }
}

function handleCycleFlameInteraction() {
    if (draggingIcon === cycleFlameIcon) {
        cycleFlameIcon.x = mouseX + cycleFlameIcon.offsetX;
        cycleFlameIcon.y = mouseY + cycleFlameIcon.offsetY;
        
        let isHeatingAny = false;
        for (let cycle of carnotCycles) {
            if (cycle.isNearHotReservoir(mouseX, mouseY)) {
                cycle.setHeated(true);
                isHeatingAny = true;
            } else {
                cycle.setHeated(false);
            }
        }
        
        isCycleHeating = isHeatingAny;
        updateCycleRunningState(isHeatingAny);
    } else {
        let isHeatingAny = false;
        for (let cycle of carnotCycles) {
            if (cycle.isNearHotReservoir(cycleFlameIcon.x, cycleFlameIcon.y)) {
                cycle.setHeated(true);
                isHeatingAny = true;
            } else {
                cycle.setHeated(false);
            }
        }
        
        isCycleHeating = isHeatingAny;
        updateCycleRunningState(isHeatingAny);
    }
}

function updateCycleRunningState(isHeatingAny) {
    if (isHeatingAny && !cycleRunning) {
        cycleRunning = true;
        cycleStartTime = millis();
    } else if (!isHeatingAny) {
        cycleRunning = false;
    }
}

function showCycleFlameEffect() {
    // Efecto de partículas desde la llama
    for (let i = 0; i < 3; i++) {
        let angle = random(TWO_PI);
        let distance = random(10, 30);
        let x = cycleFlameIcon.x + cos(angle) * distance;
        let y = cycleFlameIcon.y + sin(angle) * distance;
        let size = random(4, 8);
        
        fill(255, 150, 50, 150);
        noStroke();
        ellipse(x, y, size, size);
    }
    
    // Efecto en los focos calientes
    for (let cycle of carnotCycles) {
        if (cycle.isHeated) {
            let hotCenterX = cycle.x + cycle.width/2;
            let hotCenterY = cycle.y + 40;
            
            push();
            translate(hotCenterX, hotCenterY);
            noFill();
            stroke(255, 150, 50, 100);
            strokeWeight(2);
            let pulseSize = 30 + sin(frameCount * 0.15) * 8;
            ellipse(0, 0, pulseSize, pulseSize);
            pop();
        }
    }
}

function updateExperiment3GlobalMetrics() {
    if (carnotCycles.length >= 2) {
        let idealCycle = carnotCycles[0];
        let realCycle = carnotCycles[1];
        
        // Obtener eficiencias de cada ciclo
        idealEfficiency = idealCycle.efficiency;
        realEfficiency = realCycle.efficiency;
        
        // Trabajo ideal = calor de entrada * eficiencia ideal
        idealWork = idealCycle.workOutput;
        
        // Trabajo real = 30% del trabajo ideal (como solicitado)
        // Pero también debe considerar la eficiencia real
        realWork = idealWork * 0.3 * (realCycle.isHeated ? 1 : 0);
        
        // Calcular entropía como porcentaje
        // Para ciclo ideal: entropía = 0% (reversible)
        // Para ciclo real: entropía aumenta cuando hay calor residual
        if (realCycle.heatInput > 0) {
            // Entropía = (calor residual / calor de entrada) * 100
            cycleEntropy = (realCycle.heatWaste / realCycle.heatInput) * 100;
        } else {
            cycleEntropy = 0;
        }
        
        // Asegurar que los valores sean razonables
        idealEfficiency = constrain(idealEfficiency, 0, 100);
        realEfficiency = constrain(realEfficiency, 0, 30); // Máximo 30% para ciclo real
        cycleEntropy = constrain(cycleEntropy, 0, 100);
    }
    
    // Actualizar HTML con valores formateados
    document.getElementById('ideal-efficiency').textContent = idealEfficiency.toFixed(1) + "%";
    document.getElementById('real-efficiency').textContent = realEfficiency.toFixed(1) + "%";
    document.getElementById('ideal-work').textContent = Math.round(idealWork) + " J";
    document.getElementById('real-work').textContent = Math.round(realWork) + " J";
    document.getElementById('cycle-hot-temp').textContent = Math.round(carnotCycles[0].hotReservoirTemp) + " K";
    document.getElementById('cycle-cold-temp').textContent = Math.round(carnotCycles[0].coldReservoirTemp) + " K";
    document.getElementById('cycle-entropy').textContent = cycleEntropy.toFixed(1) + "%";
}

function resetExperiment3Variables() {
    idealEfficiency = 0; // Comienza en 0
    realEfficiency = 0;  // Comienza en 0
    idealWork = 0;
    realWork = 0;
    cycleEntropy = 0;
    cycleRunning = false;
    cycleStartTime = 0;
    cycleTime = 0;
    isCycleHeating = false;
}

// ============================================
// FUNCIONES DE INTERFAZ Y UTILIDADES
// ============================================

function updateExperimentUI(title, description, expNumber) {
    document.getElementById('experiment-title').textContent = title;
    document.getElementById('experiment-description').textContent = description;
    showExperimentMetrics(expNumber);
}

function drawExperimentHeader(title) {
    fill(255);
    noStroke();
    textSize(20);
    textAlign(CENTER);
    text(title, width/2, 10);
}

function drawExperimentFooter(instructions) {
    fill(255);
    noStroke();
    textAlign(CENTER);
    
    textSize(14);
    fill(200);
    text(instructions, width/2, 390);
}

function showExperimentMetrics(expNumber) {
    // Ocultar todas las métricas
    document.getElementById('exp1-metrics').style.display = 'none';
    document.getElementById('exp2-metrics').style.display = 'none';
    document.getElementById('exp3-metrics').style.display = 'none';
    
    // Mostrar métricas del experimento seleccionado
    document.getElementById(`exp${expNumber}-metrics`).style.display = 'flex';
}

function updateStatus(message) {
    document.getElementById('status-text').textContent = message;
}

function handleDragging() {
    // Actualizar posición de iconos si se están arrastrando
    if (draggingIcon) {
        draggingIcon.x = mouseX + draggingIcon.offsetX;
        draggingIcon.y = mouseY + draggingIcon.offsetY;
        
        // Aplicar efecto de temperatura en experimento 1
        if (currentExperiment === 1) {
            applyIconEffect();
        }
    }
    
    // Actualizar posición del bloque si se está arrastrando
    if (draggingBlock) {
        draggingBlock.x = mouseX + draggingBlock.offsetX;
        draggingBlock.y = mouseY + draggingBlock.offsetY;
    }
}

function applyIconEffect() {
    if (currentExperiment !== 1 || !draggingIcon) return;
    
    let tempChange = 0;
    
    if (block1.contains(mouseX, mouseY)) {
        tempChange = draggingIcon.type === 'fire' ? 1.5 : -1.5;
        block1.updateTemp(tempChange);
    } else if (block2.contains(mouseX, mouseY)) {
        tempChange = draggingIcon.type === 'fire' ? 1.5 : -1.5;
        block2.updateTemp(tempChange);
    }
    
    if (tempChange !== 0) {
        entropy = calculateEntropy(block1.temp, block2.temp);
        updateExperiment1Metrics();
    }
}

// ============================================
// MANEJO DE EVENTOS DEL MOUSE
// ============================================

function mousePressed() {
    // Experiment 1
    if (currentExperiment === 1) {
        if (block1.contains(mouseX, mouseY)) {
            draggingBlock = block1;
            draggingBlock.offsetX = block1.x - mouseX;
            draggingBlock.offsetY = block1.y - mouseY;
            return;
        }
        
        if (block2.contains(mouseX, mouseY)) {
            draggingBlock = block2;
            draggingBlock.offsetX = block2.x - mouseX;
            draggingBlock.offsetY = block2.y - mouseY;
            return;
        }
        
        if (fireIcon.contains(mouseX, mouseY)) {
            draggingIcon = fireIcon;
            draggingIcon.offsetX = fireIcon.x - mouseX;
            draggingIcon.offsetY = fireIcon.y - mouseY;
            return;
        }
        
        if (iceIcon.contains(mouseX, mouseY)) {
            draggingIcon = iceIcon;
            draggingIcon.offsetX = iceIcon.x - mouseX;
            draggingIcon.offsetY = iceIcon.y - mouseY;
            return;
        }
    }
    // Experiment 2
    else if (currentExperiment === 2) {
        if (flameIcon.contains(mouseX, mouseY)) {
            draggingIcon = flameIcon;
            draggingIcon.offsetX = flameIcon.x - mouseX;
            draggingIcon.offsetY = flameIcon.y - mouseY;
            return;
        }
    }
    // Experiment 3
    else if (currentExperiment === 3) {
        if (cycleFlameIcon.contains(mouseX, mouseY)) {
            draggingIcon = cycleFlameIcon;
            draggingIcon.offsetX = cycleFlameIcon.x - mouseX;
            draggingIcon.offsetY = cycleFlameIcon.y - mouseY;
            return;
        }
    }
}

function mouseReleased() {
    draggingBlock = null;
    draggingIcon = null;
}

// ============================================
// REINICIO DE EXPERIMENTOS
// ============================================

function resetCurrentExperiment() {
    if (currentExperiment === 1) {
        block1.reset();
        block2.reset();
        entropy = calculateEntropy(block1.temp, block2.temp);
        updateExperiment1Metrics();
        
        block1.setPosition(150, 150);
        block2.setPosition(530, 150);
        fireIcon.setPosition(700, 80);
        iceIcon.setPosition(700, 160);
        
        updateStatus("Simulación reiniciada. Arrastra los bloques para ponerlos en contacto.");
    } else if (currentExperiment === 2) {
        stirlingEngine.reset();
        flameIcon.setPosition(700, 100);
        resetExperiment2Variables();
        updateExperiment2Metrics();
        updateStatus("Motor Stirling reiniciado. Arrastra la llama hacia el intercambiador caliente.");
    } else if (currentExperiment === 3) {
        for (let cycle of carnotCycles) {
            cycle.reset();
        }
        cycleFlameIcon.setPosition(750, 100);
        resetExperiment3Variables();
        updateExperiment3GlobalMetrics();
        updateStatus("Ciclos de Carnot reiniciados. Arrastra la llama hacia los focos calientes.");
    }
}

// ============================================
// CAMBIO DE EXPERIMENTOS
// ============================================

function changeExperiment(expNumber) {
    // Actualizar experimento actual
    currentExperiment = expNumber;
    
    // Actualizar botones activos
    document.querySelectorAll('.file-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.getElementById(`exp${expNumber}`).classList.add('active');
    
    // Configurar el experimento seleccionado
    if (expNumber === 1) {
        setupExperiment1();
    } else if (expNumber === 2) {
        setupExperiment2();
    } else if (expNumber === 3) {
        setupExperiment3();
    }
    
    // Reiniciar la simulación
    resetCurrentExperiment();
    
    // Asegurar que el canvas tenga el foco
    if (canvas) {
        canvas.elt.focus();
    }
}

// ============================================
// INICIALIZACIÓN
// ============================================

window.onload = function() {
    // Botón de reinicio
    document.getElementById('reset-btn').addEventListener('click', resetCurrentExperiment);
    
    // Botón de instrucciones
    document.getElementById('help-btn').addEventListener('click', function() {
        document.getElementById('instructions-modal').style.display = 'block';
    });
    
    // Cerrar modal
    document.querySelector('.close-modal').addEventListener('click', function() {
        document.getElementById('instructions-modal').style.display = 'none';
    });
    
    // Cerrar modal al hacer clic fuera
    window.addEventListener('click', function(event) {
        let modal = document.getElementById('instructions-modal');
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    });
    
    // Botones de experimentos
    document.getElementById('exp1').addEventListener('click', function() {
        changeExperiment(1);
    });
    document.getElementById('exp2').addEventListener('click', function() {
        changeExperiment(2);
    });
    document.getElementById('exp3').addEventListener('click', function() {
        changeExperiment(3);
    });
    
    // Establecer experimento 1 como activo por defecto
    document.getElementById('exp1').classList.add('active');
};