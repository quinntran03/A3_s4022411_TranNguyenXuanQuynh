// Sound Variables
let sndTypewriter, sndBg, sndHeartbeat, sndStage1, sndScan2, sndScan3, sndStage4;
let typingTimer;

// DOM Elements
let inputElement, buttonElement, executeBtn;
let audioBtn, infoBtn, aboutOverlay, backBtn;

// Stage 1 Elements
let stage1Div, infoBtnS1, backBtnS1, aboutStage1Overlay, btnNextS1;
let chatTextElement, chatboxWrapperElement, shakerElem, redLayer, cyanLayer, whiteFlashElem;
let waveElements = [];

// Stage 2 Elements
let stage2Div, infoBtnS2, backBtnS2, aboutStage2Overlay, chatTextS2;
let transitionScreen;
let btnNextS2;

// Stage 3 Elements
let stage3Div, infoBtnS3, backBtnS3, aboutStage3Overlay, chatTextS3;
let btnNextS3;

// Stage 4 Elements
let stage4Div, infoBtnS4, backBtnS4, aboutStage4Overlay, chatTextS4;
let shardSheeps = [];
let stage4StartTime = 0;
let stage4InteractionCount = 0;
let isStage4Falling = false;
let hasTriggeredEndS4 = false;

// Ending Elements
let endingDiv, restartBtn;

// State Flags
let isMuted = false;
let isStage1Active = false;
let isStage2Active = false;
let isStage3Active = false;
let isStage4Active = false;
let isTransitioning = false;
let currentChatContent = "";
let chatTimers = [];

// Biến theo dõi thời gian click để lây bệnh (Stage 3)
let clickStartTime = 0;

// S3 PROGRESSION
let s3Phase = 0;

// SHEEP & SWARM
let sheepDomImg;
let weakSheepDomImg;
let sheepSwarm = [];
let swarmPhase = 0;
let frameBounds = { minX: 0, maxX: 0, minY: 0, maxY: 0 };
let draggedSheep = null;

//  STAGE 2 CONFIG 
let s2GridParams = {
    cellSize: 60,
    cols: 0,
    rows: 0,
    startX: 0,
    startY: 0,
    totalW: 0,
    totalH: 0
};
let scanlineY = 0;
let scanSpeed = 8;
let isScanning = false;
let isScanComplete = false;
let centerForbiddenRadius = 200;
let hasInteractedS2 = false;
let s3GridPoints = [];

/* --- PRELOAD SOUNDS --- */
function preload() {
    soundFormats('wav');
    sndTypewriter = loadSound('typewriter.wav');
    sndBg = loadSound('backgroundmusic.wav');
    sndHeartbeat = loadSound('heartbeat.wav');
    sndStage1 = loadSound('stage1.wav');
    sndScan2 = loadSound('scanstage2.wav');
    sndScan3 = loadSound('scanstage3.wav');
    sndStage4 = loadSound('stage4.wav');
}

/*  SETUP  */
function setup() {
    createCanvas(windowWidth, windowHeight);
    noStroke();
    frameRate(10);
    calculateFrameBounds();

    //  LOAD FONT "Hind Vadodara" 
    let link = createElement('link');
    link.attribute('href', 'https://fonts.googleapis.com/css2?family=Hind+Vadodara:wght@400;500;700&display=swap');
    link.attribute('rel', 'stylesheet');

    // Load Assets
    sheepDomImg = select('#asset-sheep').elt;
    let wsElement = select('#asset-weaksheep');
    if (wsElement) {
        weakSheepDomImg = wsElement.elt;
    }


    inputElement = select('#facility-input');
    buttonElement = select('#submit-btn');
    executeBtn = select('#execute-btn');
    transitionScreen = select('#stage-transition-screen');

    audioBtn = select('#audio-btn');
    infoBtn = select('#info-btn');
    aboutOverlay = select('#about-overlay');
    backBtn = select('#back-btn');


    if (audioBtn) audioBtn.style('z-index', '99999');

    // Stage 1
    stage1Div = select('#stage1-display');
    infoBtnS1 = select('#info-btn-s1');
    aboutStage1Overlay = select('#about-stage1-overlay');
    backBtnS1 = select('#back-btn-s1');
    chatTextElement = select('#chat-text');
    chatboxWrapperElement = select('.chatbox-wrapper');
    shakerElem = select('#shaker-container');
    redLayer = select('.red-channel');
    cyanLayer = select('.cyan-channel');
    waveElements = selectAll('.wave');
    btnNextS1 = select('#btn-next-s1');
    whiteFlashElem = select('#white-flash-overlay');

    // Stage 2
    stage2Div = select('#stage2-display');
    infoBtnS2 = select('#info-btn-s2');
    aboutStage2Overlay = select('#about-stage2-overlay');
    backBtnS2 = select('#back-btn-s2');
    chatTextS2 = select('#chat-text-s2');
    btnNextS2 = select('#btn-next-s2');

    // Stage 3
    stage3Div = select('#stage3-display');
    infoBtnS3 = select('#info-btn-s3');
    aboutStage3Overlay = select('#about-stage3-overlay');
    backBtnS3 = select('#back-btn-s3');
    chatTextS3 = select('#chat-text-s3');
    btnNextS3 = select('#btn-next-s3');

    // Stage 4
    stage4Div = select('#stage4-display');
    infoBtnS4 = select('#info-btn-s4');
    aboutStage4Overlay = select('#about-stage4-overlay');
    backBtnS4 = select('#back-btn-s4');
    chatTextS4 = select('#chat-text-s4');

  
    endingDiv = select('#ending-display');
    restartBtn = select('#restart-btn');

    if (buttonElement) buttonElement.mousePressed(checkID);
    if (inputElement) {
        inputElement.changed(checkID);

        inputElement.input(() => {

            if (isMuted) {
                if (sndTypewriter) sndTypewriter.stop();
                return;
            }
            if (sndTypewriter) {
                sndTypewriter.setVolume(1.0);
                if (!sndTypewriter.isPlaying()) {
                    sndTypewriter.loop();
                }
            }
            clearTimeout(typingTimer);
            typingTimer = setTimeout(() => {
                if (sndTypewriter) sndTypewriter.stop();
            }, 200);
        });
    }

    if (audioBtn) audioBtn.mousePressed(toggleAudio);


    let s1Audio = select('#audio-btn-s1'); if (s1Audio) { s1Audio.style('z-index', '99999'); s1Audio.mousePressed(toggleAudio); }
    let s2Audio = select('#audio-btn-s2'); if (s2Audio) { s2Audio.style('z-index', '99999'); s2Audio.mousePressed(toggleAudio); }
    let s3Audio = select('#audio-btn-s3'); if (s3Audio) { s3Audio.style('z-index', '99999'); s3Audio.mousePressed(toggleAudio); }
    let s4Audio = select('#audio-btn-s4'); if (s4Audio) { s4Audio.style('z-index', '99999'); s4Audio.mousePressed(toggleAudio); }

    updateAudioIconUI();

    if (infoBtn) infoBtn.mousePressed(() => showOverlay(aboutOverlay));
    if (backBtn) backBtn.mousePressed(() => hideOverlay(aboutOverlay));

    if (infoBtnS1) infoBtnS1.mousePressed(() => showOverlay(aboutStage1Overlay));
    if (backBtnS1) backBtnS1.mousePressed(() => hideOverlay(aboutStage1Overlay));

    if (infoBtnS2) infoBtnS2.mousePressed(() => showOverlay(aboutStage2Overlay));
    if (backBtnS2) backBtnS2.mousePressed(() => hideOverlay(aboutStage2Overlay));

    if (infoBtnS3) infoBtnS3.mousePressed(() => showOverlay(aboutStage3Overlay));
    if (backBtnS3) backBtnS3.mousePressed(() => hideOverlay(aboutStage3Overlay));

    if (infoBtnS4) infoBtnS4.mousePressed(() => showOverlay(aboutStage4Overlay));
    if (backBtnS4) backBtnS4.mousePressed(() => hideOverlay(aboutStage4Overlay));

    if (executeBtn) executeBtn.mousePressed(startStage1);
    if (btnNextS1) btnNextS1.mousePressed(startStage2);
    if (btnNextS2) btnNextS2.mousePressed(startStage3);
    if (btnNextS3) btnNextS3.mousePressed(startStage4);

    if (restartBtn) restartBtn.mousePressed(resetToInput);
}

/*  RESET FUNCTION  */
function resetToInput() {

    if (sndBg) sndBg.stop();
    if (sndHeartbeat) sndHeartbeat.stop();
    if (sndStage1) sndStage1.stop();
    if (sndScan2) sndScan2.stop();
    if (sndScan3) sndScan3.stop();
    if (sndStage4) sndStage4.stop();
    if (sndTypewriter) sndTypewriter.stop();

    for (let t of chatTimers) clearTimeout(t);
    chatTimers = [];
    clearTimeout(typingTimer);

    isMuted = false;
    isStage1Active = false;
    isStage2Active = false;
    isStage3Active = false;
    isStage4Active = false;
    isTransitioning = false;
    currentChatContent = "";
    
    clickStartTime = 0;
    s3Phase = 0;
    
    sheepSwarm = [];
    shardSheeps = [];
    swarmPhase = 0;
    draggedSheep = null;
    
    scanlineY = 0;
    isScanning = false;
    isScanComplete = false;
    hasInteractedS2 = false;
    
    stage4InteractionCount = 0;
    isStage4Falling = false;
    hasTriggeredEndS4 = false;

    select('#main-display').addClass('hidden');
    select('#main-display').style('display', 'none');
    
    if (stage1Div) stage1Div.addClass('hidden').style('display', 'none');
    if (stage2Div) stage2Div.addClass('hidden').style('display', 'none');
    if (stage3Div) stage3Div.addClass('hidden').style('display', 'none');
    if (stage4Div) stage4Div.addClass('hidden').style('display', 'none');
    
    if (endingDiv) {
        endingDiv.addClass('hidden');
        endingDiv.removeClass('show-ending');
        endingDiv.html('');
    }

    if (shakerElem) {
        shakerElem.removeClass('hidden');
        shakerElem.removeClass('shrink-effect');
        shakerElem.style('transform', 'none');
    }
    if (redLayer) redLayer.style('opacity', '0');
    if (cyanLayer) cyanLayer.style('opacity', '0');
    
    waveElements = selectAll('.wave');
    for (let w of waveElements) {
        w.style('display', 'block'); 
        resetWave(w);
    }
    let shadow = select('.shadow-floor');
    if (shadow) shadow.style('display', 'block');
    
    if (whiteFlashElem) whiteFlashElem.removeClass('flash-active');
    
    if (btnNextS1) btnNextS1.addClass('hidden');
    if (btnNextS2) btnNextS2.addClass('hidden');
    if (btnNextS3) btnNextS3.addClass('hidden');
    select('body').removeClass('stage2-mode');

    let uiContainer = select('#ui-container');
    if (uiContainer) {
        uiContainer.removeClass('hidden');
        uiContainer.style('display', 'flex');
    }

    if (inputElement) inputElement.value(''); 
    if (select('#display-id')) select('#display-id').html('');

    updateAudioIconUI();
}


function draw() {
    if (isTransitioning) {
        clear();
        return;
    }

    clear();

    //  STAGE 1 
    if (isStage1Active && !isStage2Active) {
        if (swarmPhase === 0 && shakerElem) handleTremorEffect();
        if (swarmPhase === 2) handleSheepSwarm();
        if (mouseIsPressed && (mouseX !== pmouseX || mouseY !== pmouseY)) {
            if (sndStage1 && !sndStage1.isPlaying()) {
                sndStage1.setVolume(1.0);
                sndStage1.loop();
            }
        } else {
            if (sndStage1 && sndStage1.isPlaying()) {
                sndStage1.pause();
            }
        }
    }

    //  STAGE 2 
    if (isStage2Active) {
        drawGrid();
        handleSheepSwarm();
        drawScanline();
    }

    //  STAGE 3 
    if (isStage3Active) {

        if (dist(mouseX, mouseY, pmouseX, pmouseY) > 1) {
            if (sndScan3 && !sndScan3.isPlaying()) {
                sndScan3.setVolume(1.0);
                sndScan3.loop();
            }
        } else {
            if (sndScan3 && sndScan3.isPlaying()) {
                sndScan3.pause();
            }
        }

        let lensRadius = 80;
        let lx = constrain(mouseX, frameBounds.minX + lensRadius, frameBounds.maxX - lensRadius);
        let ly = constrain(mouseY, frameBounds.minY + lensRadius, frameBounds.maxY - lensRadius);

        if (s3Phase === 1) {
            if (dist(mouseX, mouseY, pmouseX, pmouseY) > 1) {
                runS3MoveSequence();
            }
        }

        if (mouseIsPressed) {
            if (s3Phase === 2) {
                runS3HoldSequence();
            }
            let holdTime = millis() - clickStartTime;
            if (holdTime > 1000) {
                for (let s of sheepSwarm) {
                    let d = dist(lx, ly, s.pos.x, s.pos.y);
                    if (d < lensRadius) {
                        s.isInfected = true;
                    }
                }
            }
        }
        for (let s of sheepSwarm) {
            s.shiverUpdate();
        }

        drawGridStage3Static(color(0, 60), 1.2);
        for (let s of sheepSwarm) {
            s.display();
        }

        push();
        drawingContext.beginPath();
        drawingContext.arc(lx, ly, lensRadius, 0, Math.PI * 2);
        drawingContext.clip();
        background(20);
        drawGridStage3Static(color(200, 0, 0, 200), 1.5);
        for (let s of sheepSwarm) {
            s.displayXray();
        }
        pop();

        noFill();
        stroke(139, 0, 0);
        strokeWeight(4);
        circle(lx, ly, lensRadius * 2);
        stroke(255, 50);
        strokeWeight(1);
        circle(lx, ly, lensRadius * 2 - 5);
    }

    //  STAGE 4 
    if (isStage4Active) {
        if (isStage4Falling) {
        }

        for (let i = shardSheeps.length - 1; i >= 0; i--) {
            let s = shardSheeps[i];
            s.update();
            s.display();
            if (s.isDead) {
                shardSheeps.splice(i, 1);
            }
        }
    }
}

function calculateFrameBounds() {
    let inset = 45;
    frameBounds.minX = inset; frameBounds.maxX = windowWidth - inset;
    frameBounds.minY = inset; frameBounds.maxY = windowHeight - inset;
}
function windowResized() {
    resizeCanvas(windowWidth, windowHeight);
    calculateFrameBounds();
    if (isStage3Active) initStage3Grid();
    if (isStage2Active) setupStage2Logic();
}
function showOverlay(ov) { if (ov) { ov.removeClass('hidden'); ov.style('display', 'flex'); } }
function hideOverlay(ov) { if (ov) { ov.addClass('hidden'); ov.style('display', 'none'); } }
function toggleAudio() {
    isMuted = !isMuted;
    updateAudioIconUI();
    
    userStartAudio();

    if (isMuted) {
        console.log("Audio: MUTED");

        outputVolume(0, 0.1); 

    } else {
        console.log("Audio: UNMUTED");

        outputVolume(1.0, 0.1);

        let mainDisplay = select('#main-display');
        let isGameRunning = mainDisplay && !mainDisplay.hasClass('hidden') && mainDisplay.style('display') !== 'none';

        if (isGameRunning) {

            if (sndBg && !sndBg.isPlaying()) {
                sndBg.setVolume(0.3);
                sndBg.loop();
            }

            if (isStage1Active && swarmPhase === 0 && !isStage2Active) {
                if (sndHeartbeat && !sndHeartbeat.isPlaying()) {
                    sndHeartbeat.setVolume(1.0);
                    sndHeartbeat.loop();
                }
            }

            if (isStage2Active && isScanning) {
                if (sndScan2 && !sndScan2.isPlaying()) {
                    sndScan2.setVolume(1.0);
                    sndScan2.play();
                }
            }
        }
    }
}

function updateAudioIconUI() {
    let icon = isMuted ?
        `<svg viewBox="0 0 24 24" fill="none" style="pointer-events: none;"><path d="M10 5L5 9H2V15H5L10 19V5Z" fill="black"/><path d="M15 15L19 19" stroke="black" stroke-width="2.5" stroke-linecap="round"/><path d="M19 15L15 19" stroke="black" stroke-width="2.5" stroke-linecap="round"/></svg>` :
        `<svg viewBox="0 0 24 24" fill="none" style="pointer-events: none;"><path d="M10 5L5 9H2V15H5L10 19V5Z" fill="black"/><path d="M14.5 9C15.2 9.7 15.6 10.8 15.6 12C15.6 13.2 15.2 14.3 14.5 15" stroke="black" stroke-width="2.5" stroke-linecap="round"/><path d="M18 6.5C19.5 7.9 20.4 9.8 20.4 12C20.4 14.2 19.5 16.1 18 17.5" stroke="black" stroke-width="2.5" stroke-linecap="round"/></svg>`;
    
    let allAudioBtns = [audioBtn, select('#audio-btn-s1'), select('#audio-btn-s2'), select('#audio-btn-s3'), select('#audio-btn-s4')];
    for (let btn of allAudioBtns) {
        if(btn) btn.html(icon);
    }
}

function checkID() {
    let val = inputElement.value().toUpperCase().trim();
    if (val === "") return;

    if (sndTypewriter) sndTypewriter.stop();
    clearTimeout(typingTimer);

    select('#ui-container').addClass('hidden');
    select('#main-display').removeClass('hidden');
    select('#main-display').style('display', 'flex');
    select('#display-id').html(val);


    userStartAudio();
    
    if (sndBg) {
        sndBg.setVolume(0.3);
        sndBg.loop();
    }

    if (isMuted) {
        outputVolume(0, 0);
    } else {
        outputVolume(1.0, 0.1);
    }
}

function triggerExplosionSequence() {
    swarmPhase = 1;
    runPostExplosionChat();
    if (shakerElem) shakerElem.addClass('shrink-effect');
    for (let w of waveElements) w.style('display', 'none');
    let shadow = select('.shadow-floor');
    if (shadow) shadow.style('display', 'none');
    if (sndHeartbeat) sndHeartbeat.stop();

    setTimeout(() => { if (shakerElem) shakerElem.addClass('hidden'); startSheepSwarm(); }, 150);
}

function startSheepSwarm() { swarmPhase = 2; for (let i = 0; i < 30; i++) spawnRandomSheep(); setTimeout(() => showButtonSequence(), 8000); }
function spawnRandomSheep() { let rx = random(frameBounds.minX, frameBounds.maxX); let ry = random(frameBounds.minY, frameBounds.maxY); sheepSwarm.push(new Sheep(rx, ry)); }
function runChatSequence() { updateChat("Welcome to the Realm of Birth."); setTimeout(() => updateChat("Do not you think birth is a gift or merely a human reaction to emptiness?"), 2500); setTimeout(() => updateChat("The fetus isn't moving on its own, yet it never truly stays still..."), 4500); setTimeout(() => updateChat("If you move closer, do you believe that your presence makes no difference?"), 7000); }
function runPostExplosionChat() { for (let t of chatTimers) clearTimeout(t); chatTimers = []; updateChat("..."); chatTimers.push(setTimeout(() => updateChat("Now then, let’s see what has just been born."), 1000)); chatTimers.push(setTimeout(() => updateChat("Do you see it? They are identical in every way."), 3000)); chatTimers.push(setTimeout(() => updateChat("Anything born of coercion can only become something grotesque, stripped of its own identity."), 5000)); }
function showButtonSequence() { let f = setInterval(() => { if (whiteFlashElem) whiteFlashElem.elt.classList.toggle('flash-active'); }, 80); setTimeout(() => { clearInterval(f); if (whiteFlashElem) whiteFlashElem.removeClass('flash-active'); if (btnNextS1) btnNextS1.removeClass('hidden'); }, 1000); }
function updateChat(t) { currentChatContent = t; if (chatTextElement) { chatTextElement.html(t); chatTextElement.style('color', '#2C2A2B'); chatTextElement.style('opacity', '1'); chatTextElement.style('font-weight', '500'); chatTextElement.style('font-size', '19px'); } }
function handleTremorEffect() { if (chatboxWrapperElement) { let r = chatboxWrapperElement.elt.getBoundingClientRect(); if (mouseX >= r.left && mouseX <= r.right && mouseY >= r.top && mouseY <= r.bottom) { resetAllEffects(); return; } } let lim = 325; let d = dist(mouseX, mouseY, width / 2, height / 2); if (d < lim) { let i = map(d, 0, lim, 1, 0); i = constrain(i, 0, 1); let sp = 25 * i; if (shakerElem) shakerElem.style('transform', `translate(${random(-sp, sp)}px, ${random(-sp, sp)}px)`); if (i > 0.1) { let go = 15 * i; if (random() > 0.3) { if (redLayer) { redLayer.style('opacity', i); redLayer.style('transform', `translate(${random(-5, 5) - go}px, ${random(-5, 5)}px)`); } if (cyanLayer) { cyanLayer.style('opacity', i); cyanLayer.style('transform', `translate(${random(-5, 5) + go}px, ${random(-5, 5)}px)`); } } else { if (redLayer) redLayer.style('opacity', '0'); if (cyanLayer) cyanLayer.style('opacity', '0'); } } if (i > 0) { for (let w of waveElements) { if (random() < i * 1.2) { w.style('border-style', 'dashed'); w.style('border-color', i > 0.2 ? '#6A2727' : '#000'); w.style('border-width', '3px'); let j = 10 * i; w.style('transform', `translate(-50%, -50%) translate(${random(-j, j)}px, ${random(-j, j)}px)`); } else { resetWave(w); } } } if (chatTextElement) { chatTextElement.html("Click to it..."); chatTextElement.style('color', '#2C2A2B'); chatTextElement.style('font-weight', '700'); let tx = random(-2, 2) * i; let ty = random(-2, 2) * i; chatTextElement.style('transform', `translateX(calc(-50% + ${tx}px)) translateY(${ty}px)`); } } else { resetAllEffects(); } }
function resetAllEffects() { if (shakerElem) shakerElem.style('transform', 'none'); if (redLayer) redLayer.style('opacity', '0'); if (cyanLayer) cyanLayer.style('opacity', '0'); for (let w of waveElements) resetWave(w); if (chatTextElement) { chatTextElement.html(currentChatContent); chatTextElement.style('color', '#2C2A2B'); chatTextElement.style('font-weight', '400'); chatTextElement.style('transform', 'translateX(-50%)'); } }
function resetWave(w) { w.style('border-style', 'solid'); w.style('border-color', '#000'); w.style('border-width', '2px'); w.style('transform', 'translate(-50%, -50%)'); }

function mousePressed() {
    if (isStage3Active) {
        clickStartTime = millis();
    }

    if (isStage1Active && swarmPhase === 0 && !isStage2Active && !isStage3Active) {
        let d = dist(mouseX, mouseY, width / 2, height / 2);
        if (d < 150) triggerExplosionSequence();
    }
    if (isStage2Active && isScanComplete) {
        for (let s of sheepSwarm) {
            if (s.checkClicked()) {
                draggedSheep = s;
                if (!hasInteractedS2) {
                    hasInteractedS2 = true;
                    runPostInteractionS2();
                }
                break;
            }
        }
    }
}
function mouseReleased() {
    if (draggedSheep) {
        draggedSheep.release();
        draggedSheep = null;
    }

    if (isStage4Active && !hasTriggeredEndS4) {
        for (let s of shardSheeps) {
            if (s.wasHeld) {
                s.wasHeld = false;
                stage4InteractionCount++;
                if (stage4InteractionCount >= 3) {
                    runStage4PostInteractionSequence();
                }
                break;
            }
        }
    }
}

function calculateStage2Grid() {
    let isMobile = windowWidth < 600;
    let gap = 4;

    let availW = (frameBounds.maxX - frameBounds.minX) - (gap * 2);
    let availH = (frameBounds.maxY - frameBounds.minY) - (gap * 2);

    let targetSize = isMobile ? 45 : 60;

    let cols = Math.floor(availW / targetSize);
    let cellSize = availW / cols;
    let rows = Math.floor(availH / cellSize);

    let totalGridW = cols * cellSize;
    let totalGridH = rows * cellSize;

    let startX = frameBounds.minX + gap + (availW - totalGridW) / 2;
    let startY = frameBounds.minY + gap + (availH - totalGridH) / 2;

    return {
        cellSize: cellSize,
        cols: cols,
        rows: rows,
        startX: startX,
        startY: startY,
        totalW: totalGridW,
        totalH: totalGridH
    };
}


function startStage1() {
    isTransitioning = true;
    select('#main-display').addClass('hidden');
    select('#main-display').style('display', 'none');

    if (transitionScreen) {
        transitionScreen.html("GENIUS UNIT");
        transitionScreen.removeClass('hidden');
        transitionScreen.addClass('show-transition');
    }

    setTimeout(() => {
        if (transitionScreen) {
            transitionScreen.removeClass('show-transition');
            transitionScreen.addClass('hidden');
        }
        if (stage1Div) {
            stage1Div.removeClass('hidden');
            stage1Div.style('display', 'flex');
        }
        isStage1Active = true;
        isTransitioning = false;
        updateAudioIconUI();
        runChatSequence();

        if (sndHeartbeat && !sndHeartbeat.isPlaying()) {
            sndHeartbeat.setVolume(1.0);
            sndHeartbeat.loop();
        }

    }, 1500);
}

function startStage2() {
    isStage1Active = false;
    isTransitioning = true;
    sheepSwarm = [];

    if (sndHeartbeat) sndHeartbeat.stop();
    if (sndStage1) sndStage1.stop();

    if (stage1Div) {
        stage1Div.addClass('hidden');
        stage1Div.style('display', 'none');
    }
    if (transitionScreen) {
        transitionScreen.html("OSSIFICATION");
        transitionScreen.removeClass('hidden');
        transitionScreen.addClass('show-transition');
    }

    setTimeout(() => {
        setupStage2Logic();
        if (transitionScreen) {
            transitionScreen.removeClass('show-transition');
            transitionScreen.addClass('hidden');
        }
        isTransitioning = false;
    }, 1500);
}

function startStage3() {
    isStage2Active = false;
    isTransitioning = true;
    sheepSwarm = [];

    if (sndScan2) sndScan2.stop();

    if (stage2Div) {
        stage2Div.addClass('hidden');
        stage2Div.style('display', 'none');
    }
    if (transitionScreen) {
        transitionScreen.html("CORRUPTION");
        transitionScreen.removeClass('hidden');
        transitionScreen.addClass('show-transition');
    }

    setTimeout(() => {
        setupStage3Logic();
        if (transitionScreen) {
            transitionScreen.removeClass('show-transition');
            transitionScreen.addClass('hidden');
        }
        isTransitioning = false;
    }, 1500);
}

function startStage4() {
    isStage3Active = false;
    isTransitioning = true;
    sheepSwarm = [];

    if (sndScan3) sndScan3.stop();

    if (stage3Div) {
        stage3Div.addClass('hidden');
        stage3Div.style('display', 'none');
    }
    if (transitionScreen) {
        transitionScreen.html("TERMINATION");
        transitionScreen.removeClass('hidden');
        transitionScreen.addClass('show-transition');
    }

    setTimeout(() => {
        setupStage4Logic();
        if (transitionScreen) {
            transitionScreen.removeClass('show-transition');
            transitionScreen.addClass('hidden');
        }
        isTransitioning = false;
    }, 1500);
}

/*  STAGE 2 SETUP & LOGIC  */
function setupStage2Logic() {
    isStage2Active = true;
    hasInteractedS2 = false;

    select('body').addClass('stage2-mode');

    if (stage2Div) {
        stage2Div.removeClass('hidden');
        stage2Div.style('display', 'flex');
    }

    updateAudioIconUI();

    sheepSwarm = [];
    let centerX = width / 2;
    let centerY = height / 2;

    s2GridParams = calculateStage2Grid();
    let { cellSize, cols, rows, startX, startY } = s2GridParams;

    for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
            let cellX = startX + i * cellSize + cellSize / 2;
            let cellY = startY + j * cellSize + cellSize / 2;

            if (dist(cellX, cellY, centerX, centerY) < centerForbiddenRadius) {
                continue;
            }

            let s = new Sheep(random(startX, startX + cols * cellSize), random(startY, startY + rows * cellSize));
            s.targetWidth = cellSize * 0.75;
            s.setGridTarget(cellX, cellY);
            sheepSwarm.push(s);
        }
    }

    scanlineY = frameBounds.minY;
    isScanning = true;
    isScanComplete = false;

    // SOUND: Start Scan Stage 2
    if (sndScan2) {
        sndScan2.setVolume(1.0);
        sndScan2.play(); 
    }

    for (let t of chatTimers) clearTimeout(t);
    chatTimers = [];

    updateChatS2("");
    chatTimers.push(setTimeout(() => updateChatS2("Welcome to Stage II."), 1000));
    chatTimers.push(setTimeout(() => updateChatS2("Do you really think you’ll ever be truly free?"), 2500));
    chatTimers.push(setTimeout(() => updateChatS2("As we grow up, society will eventually bind us to a fixed mold."), 4000));
    chatTimers.push(setTimeout(() => updateChatS2("Can we really remain carefree and free forever, like a child?"), 6000));
    chatTimers.push(setTimeout(() => updateChatS2("Now, try holding one pull it out. Go on, give it a try…"), 8000));
}

function runPostInteractionS2() {
    for (let t of chatTimers) clearTimeout(t);
    chatTimers = [];
    updateChatS2("See? That tether will always hold us back.");
    chatTimers.push(setTimeout(() => updateChatS2("No one can escape this immutable law."), 1500));
    chatTimers.push(setTimeout(() => updateChatS2("You see, when you're held back for too long, what grows isn't freedom, but a burden."), 3000));
    chatTimers.push(setTimeout(() => {
        if (btnNextS2) btnNextS2.removeClass('hidden');
    }, 12000));
}

function updateChatS2(t) {
    if (chatTextS2) {
        chatTextS2.html(t);
        chatTextS2.style('opacity', '1');
    }
}

function drawGrid() {
    stroke(0, 40);
    strokeWeight(1);

    let centerX = width / 2;
    let centerY = height / 2;

    let { cellSize, cols, rows, startX, startY, totalW, totalH } = s2GridParams;

    for (let i = 0; i <= cols; i++) {
        let x = startX + i * cellSize;
        line(x, startY, x, startY + totalH);
    }
    for (let j = 0; j <= rows; j++) {
        let y = startY + j * cellSize;
        line(startX, y, startX + totalW, y);
    }

    for (let i = 0; i <= cols; i++) {
        for (let j = 0; j <= rows; j++) {
            let px = startX + i * cellSize;
            let py = startY + j * cellSize;
            if (dist(px, py, centerX, centerY) < centerForbiddenRadius + 20) {
            }
        }
    }

    noStroke(); fill(0);
    for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
            let cx = startX + i * cellSize + cellSize / 2;
            let cy = startY + j * cellSize + cellSize / 2;
            if (dist(cx, cy, centerX, centerY) < centerForbiddenRadius) {
                circle(cx, cy, 3);
            }
        }
    }
}

function drawScanline() {
    if (!isScanning) return;

    if (scanlineY > frameBounds.maxY) {
        isScanning = false;
        isScanComplete = true;

        if (sndScan2) sndScan2.stop();
        return;
    }

    stroke(100, 100, 100, 150);
    strokeWeight(4);

    let drawY = scanlineY;
    line(frameBounds.minX, drawY, frameBounds.maxX, drawY);

    noStroke();
    fill(150, 150, 150, 50);
    rect(frameBounds.minX, drawY, frameBounds.maxX - frameBounds.minX, 2);

    scanlineY += scanSpeed;
}

function handleSheepSwarm() {
    if (!isStage2Active && !isStage3Active && !isStage4Active && frameCount % 2 === 0) {
        spawnRandomSheep();
    }

    for (let s of sheepSwarm) {
        if (isStage2Active && isScanning) {
            if (!s.frozen && !s.isSucked) {
                if (scanlineY >= s.pos.y && scanlineY <= s.pos.y + scanSpeed + 25) {
                    s.startSuck();
                }
                if (scanlineY > s.pos.y + 60 && !s.isSucked) {
                    s.startSuck();
                }
            }
        }

        if ((isStage2Active && isScanComplete && s.frozen) || isStage3Active) {
            s.springUpdate();
        } else {
            s.behaviors(sheepSwarm);
            s.update();
        }

        if (!isStage3Active) {
            s.display();
        }
    }
}

/*  STAGE 3 SETUP & LOGIC  */
function setupStage3Logic() {
    isStage3Active = true;
    isStage2Active = false;
    isScanning = false;
    isScanComplete = true;
    s3Phase = 0;

    select('body').addClass('stage2-mode');

    if (stage3Div) {
        stage3Div.removeClass('hidden');
        stage3Div.style('display', 'flex');
    }

    if (btnNextS3) btnNextS3.addClass('hidden');

    updateAudioIconUI();

    initStage3Grid();

    for (let t of chatTimers) clearTimeout(t);
    chatTimers = [];

    updateChatS3("");
    chatTimers.push(setTimeout(() => updateChatS3("Welcome to Corruption. Look closely, this is where everything begins to fracture."), 1000));
    chatTimers.push(setTimeout(() => updateChatS3("Do you think they can still recover?"), 3000));
    chatTimers.push(setTimeout(() => updateChatS3("Now, look inside."), 5000));
    chatTimers.push(setTimeout(() => {
        updateChatS3("Move your cursor.");
        s3Phase = 1;
    }, 6000));
}

function setupStage4Logic() {
    isStage4Active = true;
    shardSheeps = [];
    stage4StartTime = millis();
    stage4InteractionCount = 0;
    isStage4Falling = false;
    hasTriggeredEndS4 = false;

    select('body').addClass('stage2-mode');

    if (stage4Div) {
        stage4Div.removeClass('hidden');
        stage4Div.style('display', 'flex');
    }

    updateAudioIconUI();

    let isMobile = windowWidth < 600;

    let s4TargetSize = isMobile ? 55 : 90;
    let desiredRows = isMobile ? 5 : 6;

    let safeMargin = isMobile ? 15 : 45;
    let topReserved = isMobile ? 80 : 100;

    let availableW = windowWidth - (safeMargin * 2);
    let cols = Math.floor(availableW / s4TargetSize);

    let exactSize = availableW / cols;
    let startY = topReserved;

    for (let j = 0; j < desiredRows; j++) {
        for (let i = 0; i < cols; i++) {
            let cx = safeMargin + i * exactSize + exactSize / 2;
            let cy = startY + j * exactSize + exactSize / 2;

            if (cy < windowHeight - 50) {
                shardSheeps.push(new ShardSheep(cx, cy, exactSize * 0.8));
            }
        }
    }

    for (let t of chatTimers) clearTimeout(t);
    chatTimers = [];
    updateChatS4("");

    chatTimers.push(setTimeout(() => updateChatS4("Welcome to Termination. This is the final threshold, isn’t it?"), 1000));
    chatTimers.push(setTimeout(() => updateChatS4("You must be fatigued by now."), 2500));
    chatTimers.push(setTimeout(() => updateChatS4("Everything is close to falling apart, are you afraid?"), 4000));
    chatTimers.push(setTimeout(() => updateChatS4("Try pressing and holding. See if you can keep them from slipping away."), 5500));
}

function runStage4PostInteractionSequence() {
    if (hasTriggeredEndS4) return;
    hasTriggeredEndS4 = true;
    isStage4Falling = true;


    if (sndStage4) {

        sndStage4.setVolume(1.0);
        sndStage4.play();
    }

    for (let t of chatTimers) clearTimeout(t);
    chatTimers = [];

    updateChatS4("Every living being eventually reaches the moment of extinction.");
    chatTimers.push(setTimeout(() => updateChatS4("Do not be afraid. You have walked a beautiful journey."), 1500));
    chatTimers.push(setTimeout(() => updateChatS4("Farewell, my brave traveler."), 3000));

    chatTimers.push(setTimeout(() => {
        runEndingSequence();
    }, 8000));
}

function runEndingSequence() {
    if (stage4Div) {
        stage4Div.addClass('hidden');
        stage4Div.style('display', 'none');
    }
    isStage4Active = false;

    if (endingDiv) {
        endingDiv.removeClass('hidden');
        endingDiv.addClass('show-ending');

        let style = createElement('style');
        style.html(`
    .ending-container-centered {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 30px;
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        z-index: 10001;
        text-align: center;
    }
    .final-quote {
        font-family: 'Hind Vadodara', sans-serif;
        font-weight: 500;
        font-size: 24px;
        color: #000;
        max-width: 810px;
        margin-bottom: 20px;
        line-height: 1.5;
    }
    #restart-btn-final {
        width: 120px;
        cursor: pointer;
        transition: transform 0.2s;
    }
    #restart-btn-final:hover {
        transform: scale(1.1);
    }
`);

        let endingHTML = `
    <div class="ending-container-centered">
        <p class="final-quote">
            "From the moment of birth to the instant of dissolution, every existence is a journey of becoming, enduring, breaking, and finally letting go."
        </p>
        <img src="btnrestar.svg" id="restart-btn-final" alt="Restart">
    </div>
`;
        endingDiv.html(endingHTML);

        let newRestartBtn = select('#restart-btn-final');
        if (newRestartBtn) {
            newRestartBtn.mousePressed(resetToInput);
        }
    }
}

// Stage 3 Grid
function initStage3Grid() {
    sheepSwarm = [];
    s3GridPoints = [];

    let marginPct = 0.03;
    let marginX = windowWidth * marginPct;
    let marginY_Calculated = windowHeight * marginPct;
    let safeTop = Math.max(marginY_Calculated, 80);
    let safeBottom = Math.max(marginY_Calculated, 60);

    let availW = windowWidth - (marginX * 2);
    let availH = windowHeight - safeTop - safeBottom;

    let targetSize = (windowWidth < 600) ? 45 : 60;

    let rawCols = Math.floor(availW / targetSize);
    let cols = Math.max(1, rawCols - 2);

    let gridSize = availW / rawCols;
    let rows = Math.floor(availH / gridSize);

    let actualGridWidth = cols * gridSize;
    let startX = marginX + (availW - actualGridWidth) / 2;
    let startY = safeTop + (availH - (rows * gridSize)) / 2;

    let sheepSize = gridSize * 0.85;

    for (let i = 0; i <= cols; i++) {
        s3GridPoints[i] = [];
        for (let j = 0; j <= rows; j++) {
            let baseX = startX + i * gridSize;
            let baseY = startY + j * gridSize;

            let waveAmp = (windowWidth < 600) ? 5 : 12;
            let distortX = sin(baseY * 0.02) * waveAmp;
            let distortY = sin(baseX * 0.02) * waveAmp;

            let finalX = baseX + distortX;
            let finalY = baseY + distortY;

            s3GridPoints[i][j] = createVector(finalX, finalY);

            let s = new Sheep(finalX, finalY);
            s.freeze();
            s.alpha = 1;
            s.targetWidth = sheepSize;
            sheepSwarm.push(s);
        }
    }
}

function runS3MoveSequence() {
    s3Phase = 2;
    for (let t of chatTimers) clearTimeout(t);
    chatTimers = [];
    updateChatS3("Inside them, the pathogens have already grown silent, mature, and dangerous.");
    chatTimers.push(setTimeout(() => updateChatS3("Every life eventually arrives here, like machines that slowly rust and decay."), 2000));
    chatTimers.push(setTimeout(() => updateChatS3("Now, press and hold."), 4000));
}

function runS3HoldSequence() {
    s3Phase = 3;
    for (let t of chatTimers) clearTimeout(t);
    chatTimers = [];

    updateChatS3("There’s no need to appear strong or keep hiding.");
    chatTimers.push(setTimeout(() => updateChatS3("Accept that you, too, are fragile and diseased."), 2000));
    chatTimers.push(setTimeout(() => updateChatS3("No existence can escape this universal law."), 4000));

    chatTimers.push(setTimeout(() => {
        if (btnNextS3) {
            btnNextS3.removeClass('hidden');
        } else if (btnNextS2) {
            btnNextS2.removeClass('hidden');
        }
    }, 12000));
}

function updateChatS3(t) {
    if (chatTextS3) {
        chatTextS3.html(t);
        chatTextS3.style('opacity', '1');
    }
}

function updateChatS4(t) {
    if (chatTextS4) {
        chatTextS4.html(t);
        chatTextS4.style('opacity', '1');
    }
}

function drawGridStage3Static(strokeCol, strokeW) {
    if (!strokeCol) strokeCol = color(0, 60);
    if (!strokeW) strokeW = 1.2;

    stroke(strokeCol);
    strokeWeight(strokeW);
    noFill();

    if (s3GridPoints.length === 0) return;

    let cols = s3GridPoints.length;
    let rows = s3GridPoints[0].length;

    for (let i = 0; i < cols; i++) {
        beginShape();
        for (let j = 0; j < rows; j++) {
            let p = s3GridPoints[i][j];
            vertex(p.x, p.y);
        }
        endShape();
    }

    for (let j = 0; j < rows; j++) {
        beginShape();
        for (let i = 0; i < cols; i++) {
            let p = s3GridPoints[i][j];
            vertex(p.x, p.y);
        }
        endShape();
    }

    fill(red(strokeCol), green(strokeCol), blue(strokeCol), 255);
    noStroke();
    for (let i = 0; i < cols; i++) {
        for (let j = 0; j < rows; j++) {
            let p = s3GridPoints[i][j];
            circle(p.x, p.y, 4);
        }
    }
}

// CLASS STAGE 4: SHARD SHEEP 
class ShardSheep {
    constructor(x, y, w) {
        this.basePos = createVector(x, y);
        this.currentPos = createVector(x, y);
        this.width = w || 50;
        this.isHeld = false;
        this.globalAlpha = 1.0;
        this.isDead = false;

        this.wasHeld = false;

        let imgW = (sheepDomImg && sheepDomImg.naturalWidth > 0) ? sheepDomImg.naturalWidth : 1;
        let imgH = (sheepDomImg && sheepDomImg.naturalHeight > 0) ? sheepDomImg.naturalHeight : 1;

        this.shards = [];
        let cols = 4;
        let rows = 4;
        let pieceW = this.width / cols;
        let pieceH = (this.width * (imgH / imgW)) / rows;

        for (let i = 0; i < cols; i++) {
            for (let j = 0; j < rows; j++) {
                this.shards.push({
                    offsetX: (i - cols / 2 + 0.5) * pieceW,
                    offsetY: (j - rows / 2 + 0.5) * pieceH,
                    driftX: random(-25, 25),
                    driftY: random(-25, 25),
                    u: i * (imgW / cols),
                    v: j * (imgH / rows),
                    uw: imgW / cols,
                    vh: imgH / rows,
                    currentOffsetX: 0,
                    currentOffsetY: 0
                });
            }
        }

        this.fallSpeed = height / 100;
    }

    update() {
        let elapsed = millis() - stage4StartTime;

        if (!isStage4Falling && !hasTriggeredEndS4 && elapsed > 3000) {
            let d = dist(mouseX, mouseY, this.currentPos.x, this.currentPos.y);
            let isMouseOver = (d < 50);

            if (mouseIsPressed && isMouseOver) {
                this.isHeld = true;
                this.wasHeld = true;
            } else {
                this.isHeld = false;
                if (this.wasHeld) {
                    this.wasHeld = false;
                    stage4InteractionCount++;
                    if (stage4InteractionCount >= 3) {
                        runStage4PostInteractionSequence();
                    }
                }
            }
        }

        if (isStage4Falling) {
            this.currentPos.y += this.fallSpeed;
            this.currentPos.x = constrain(this.currentPos.x, frameBounds.minX + 50, frameBounds.maxX - 50);

            for (let shard of this.shards) {
                shard.currentOffsetX = lerp(shard.currentOffsetX, shard.driftX * 2, 0.1);
                shard.currentOffsetY = lerp(shard.currentOffsetY, shard.driftY * 2, 0.1);
            }
            if (this.currentPos.y > frameBounds.maxY) {
                this.globalAlpha = 0;
                this.isDead = true;
            }
        }
        else if (elapsed > 3000) {
            let hoverY = sin(frameCount * 0.05 + this.basePos.x) * 5;
            this.currentPos.y = this.basePos.y + hoverY;

            if (this.isHeld) {
                for (let shard of this.shards) {
                    shard.currentOffsetX = lerp(shard.currentOffsetX, 0, 0.1);
                    shard.currentOffsetY = lerp(shard.currentOffsetY, 0, 0.1);
                }
                this.currentPos.x = this.basePos.x + random(-1, 1);
            } else {
                for (let shard of this.shards) {
                    shard.currentOffsetX = lerp(shard.currentOffsetX, shard.driftX, 0.05);
                    shard.currentOffsetY = lerp(shard.currentOffsetY, shard.driftY, 0.05);
                }
                this.currentPos.x = this.basePos.x;
            }
        }
    }

    display() {
        if (this.isDead) return;
        if (sheepDomImg && sheepDomImg.complete && sheepDomImg.naturalWidth > 0) {
            let cols = 4;
            let rows = 4;
            let pieceW = this.width / cols;
            let pieceH = (this.width * (sheepDomImg.naturalHeight / sheepDomImg.naturalWidth)) / rows;

            push();
            translate(this.currentPos.x, this.currentPos.y);
            drawingContext.globalAlpha = this.globalAlpha;
            for (let shard of this.shards) {
                let drawX = shard.offsetX + shard.currentOffsetX;
                let drawY = shard.offsetY + shard.currentOffsetY;
                drawingContext.drawImage(
                    sheepDomImg,
                    shard.u, shard.v, shard.uw, shard.vh,
                    drawX, drawY, pieceW, pieceH
                );
            }
            drawingContext.globalAlpha = 1.0;
            pop();
        } else {
            fill(0); circle(this.currentPos.x, this.currentPos.y, 10);
        }
    }
}

//  MERGED SHEEP CLASS
class Sheep {
    constructor(x, y) {
        this.pos = createVector(x, y);
        this.basePos = createVector(x, y);
        this.vel = p5.Vector.random2D().mult(random(2, 5));
        this.acc = createVector(0, 0);
        this.maxSpeed = isStage2Active ? 4 : 20;
        this.maxForce = 0.9;
        this.targetWidth = 50;
        this.alpha = 0;

        this.frozen = false;
        this.isSucked = false;
        this.gridTarget = null;

        this.isDragging = false;
        this.isInfected = false;
        this.shiverNoiseOffset = createVector(random(1000), random(1000));
    }

    setGridTarget(tx, ty) {
        this.gridTarget = createVector(tx, ty);
    }

    startSuck() {
        this.isSucked = true;
        this.maxSpeed = 35;
        this.maxForce = 4.0;
    }

    freeze() {
        this.frozen = true;
        this.vel.mult(0);
        this.acc.mult(0);
        if (this.gridTarget) {
            this.pos.x = this.gridTarget.x;
            this.pos.y = this.gridTarget.y;
        }
        if (isStage3Active) {
            this.basePos = this.pos.copy();
        }
    }

    shiverUpdate() {
        if (!isStage3Active || !this.frozen) return;
        let time = frameCount * 0.1;
        let shiverAmount = 2.5;
        let offsetX = (noise(time + this.shiverNoiseOffset.x) - 0.5) * shiverAmount * 2;
        let offsetY = (noise(time + this.shiverNoiseOffset.y) - 0.5) * shiverAmount * 2;
        this.pos.x = this.basePos.x + offsetX;
        this.pos.y = this.basePos.y + offsetY;
    }

    checkClicked() {
        if (isStage2Active && isScanComplete && this.frozen && this.gridTarget) {
            let d = dist(mouseX, mouseY, this.pos.x, this.pos.y);
            if (d < this.targetWidth / 2) {
                this.isDragging = true;
                return true;
            }
        }
        return false;
    }

    release() {
        this.isDragging = false;
    }

    springUpdate() {
        if (isStage3Active) return;

        if (this.isDragging) {
            this.pos.x = mouseX;
            this.pos.y = mouseY;
            this.vel.mult(0);
        } else {
            let force = p5.Vector.sub(this.gridTarget, this.pos);
            let d = force.mag();

            if (d < 1 && this.vel.mag() < 0.1) {
                this.pos.x = this.gridTarget.x;
                this.pos.y = this.gridTarget.y;
                this.vel.mult(0);
                return;
            }

            force.mult(0.15);
            this.vel.add(force);
            this.vel.mult(0.75);
            this.pos.add(this.vel);
        }
    }

    behaviors(sheeps) {
        if (this.frozen) return;

        if (this.isSucked && this.gridTarget) {
            let arrive = this.arrive(this.gridTarget);
            arrive.mult(8.0);
            this.applyForce(arrive);
            return;
        }

        let mousePos = createVector(mouseX, mouseY);
        let seek = this.seek(mousePos);
        let separate = this.separate(sheeps);
        let cohesion = this.cohesion(sheeps);

        if (isStage2Active) {
            seek.mult(0.1);
            separate.mult(2.5);
            cohesion.mult(0.1);
        } else {
            seek.mult(4.0);
            separate.mult(3.5);
            cohesion.mult(0.1);
        }

        this.applyForce(seek);
        this.applyForce(separate);
        this.applyForce(cohesion);
    }

    applyForce(force) { this.acc.add(force); }

    update() {
        if (this.frozen) return;

        this.vel.add(this.acc);
        this.vel.limit(this.maxSpeed);
        this.pos.add(this.vel);
        this.acc.mult(0);

        if (this.isSucked && this.gridTarget) {
            if (p5.Vector.dist(this.pos, this.gridTarget) < 10) {
                this.freeze();
            }
        }

        if (!this.isSucked) {
            let margin = this.targetWidth / 2;
            this.pos.x = constrain(this.pos.x, frameBounds.minX + margin, frameBounds.maxX - margin);
            this.pos.y = constrain(this.pos.y, frameBounds.minY + margin, frameBounds.maxY - margin);
        }

        if (this.alpha < 1) this.alpha += 0.08;
    }

    arrive(target) {
        let desired = p5.Vector.sub(target, this.pos);
        let d = desired.mag();
        let speed = this.maxSpeed;
        if (d < 100) speed = map(d, 0, 100, 0, this.maxSpeed);
        desired.setMag(speed);
        let steer = p5.Vector.sub(desired, this.vel);
        steer.limit(this.maxForce);
        return steer;
    }

    seek(target) {
        let desired = p5.Vector.sub(target, this.pos);
        let d = desired.mag();
        if (d < 50) {
            let m = map(d, 0, 50, 0, this.maxSpeed);
            desired.setMag(m);
        } else { desired.setMag(this.maxSpeed); }
        let steer = p5.Vector.sub(desired, this.vel);
        steer.limit(this.maxForce); return steer;
    }
    separate(sheeps) {
        let desiredseparation = 45; let sum = createVector(); let count = 0;
        let limitCheck = min(sheeps.length, 50);
        for (let i = 0; i < limitCheck; i++) {
            let other = sheeps[i]; let d = p5.Vector.dist(this.pos, other.pos);
            if ((d > 0) && (d < desiredseparation)) {
                let diff = p5.Vector.sub(this.pos, other.pos); diff.normalize(); diff.div(d);
                sum.add(diff); count++;
            }
        }
        if (count > 0) { sum.div(count); sum.setMag(this.maxSpeed); let steer = p5.Vector.sub(sum, this.vel); steer.limit(this.maxForce); return steer; }
        return createVector(0, 0);
    }
    cohesion(sheeps) {
        let neighbordist = 60; let sum = createVector(0, 0); let count = 0;
        let limitCheck = min(sheeps.length, 50);
        for (let i = 0; i < limitCheck; i++) {
            let other = sheeps[i];
            let d = p5.Vector.dist(this.pos, other.pos);
            if ((d > 0) && (d < neighbordist)) {
                sum.add(other.pos);
                count++;
            }
        }
        if (count > 0) { sum.div(count); return this.seek(sum); } return createVector(0, 0);
    }

    display() {
        if (this.isInfected) {
            this.displayXray();
            return;
        }

        push();

        if (isStage2Active && isScanComplete && this.frozen && this.gridTarget) {
            let d = dist(this.pos.x, this.pos.y, this.gridTarget.x, this.gridTarget.y);
            if (d > 2) {
                stroke(0);
                strokeWeight(1.5);
                line(this.gridTarget.x, this.gridTarget.y, this.pos.x, this.pos.y);

                fill(0); noStroke();
                circle(this.gridTarget.x, this.gridTarget.y, 4);
            }
        }

        translate(this.pos.x, this.pos.y);

        if (isStage2Active && isScanComplete && this.frozen) {
            let distToCenter = dist(this.pos.x, this.pos.y, width / 2, height / 2);
            let dynamicScale = map(distToCenter, 0, centerForbiddenRadius, 4.0, 1.0, true);
            scale(dynamicScale);
        } else {
            scale(1);
        }

        scale(1, 1);

        if (!this.frozen && !isScanComplete) {
            let tilt = this.vel.x * 0.05;
            rotate(tilt);
        } else {
            rotate(0);
        }

        drawingContext.filter = 'none';

        if (this.isDragging) {
            let flashSpeed = frameCount * 0.8;
            let alphaVal = map(sin(flashSpeed), -1, 1, 100, 255);
            drawingContext.shadowBlur = 30;
            drawingContext.shadowColor = `rgba(255, 0, 0, ${alphaVal / 255})`;
        } else {
            drawingContext.shadowBlur = 0;
        }

        if (sheepDomImg && sheepDomImg.complete && sheepDomImg.naturalWidth > 0) {
            let aspect = sheepDomImg.naturalHeight / sheepDomImg.naturalWidth;
            let w = this.targetWidth; let h = w * aspect;

            drawingContext.globalAlpha = this.alpha;
            drawingContext.drawImage(sheepDomImg, -w / 2, -h / 2, w, h);
            drawingContext.globalAlpha = 1.0;
        } else {
            fill(255, 0, 0); noStroke(); ellipse(0, 0, 20, 20);
        }

        drawingContext.filter = 'none';
        drawingContext.shadowBlur = 0;

        pop();
    }

    displayXray() {
        push();
        translate(this.pos.x, this.pos.y);

        drawingContext.shadowBlur = 35;
        drawingContext.shadowColor = 'rgba(0, 0, 0, 0.7)';
        drawingContext.shadowOffsetY = 20;
        drawingContext.shadowOffsetX = 5;

        let distortX = random(0.8, 1.4);
        let distortY = random(0.8, 1.4);
        let jitterX = random(-3, 3);
        let jitterY = random(-3, 3);

        translate(jitterX, jitterY);
        scale(distortX, distortY);

        tint(255, 0, 0);

        let imgToDraw = (weakSheepDomImg && weakSheepDomImg.complete && weakSheepDomImg.naturalWidth > 0)
            ? weakSheepDomImg
            : sheepDomImg;

        if (imgToDraw && imgToDraw.complete && imgToDraw.naturalWidth > 0) {
            let aspect = imgToDraw.naturalHeight / imgToDraw.naturalWidth;
            let w = this.targetWidth; let h = w * aspect;
            drawingContext.drawImage(imgToDraw, -w / 2, -h / 2, w, h);
        } else {
            fill(255, 0, 0); noStroke(); ellipse(0, 0, 20, 20);
        }

        drawingContext.shadowBlur = 0;
        drawingContext.shadowOffsetY = 0;
        drawingContext.shadowOffsetX = 0;

        pop();
    }
}