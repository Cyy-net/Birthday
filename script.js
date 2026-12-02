// Global fallback functions so inline onclick attributes ALWAYS work immediately
window.triggerSurprise = function () {
  const bulagaModal = document.getElementById("bulagaModal");
  const bulagaVideo = document.getElementById("bulagaVideo");
  if (bulagaModal) {
    bulagaModal.classList.remove("hidden");
    bulagaModal.style.display = "flex";
  }
  if (bulagaVideo) {
    bulagaVideo.currentTime = 0;
    bulagaVideo.play().catch(() => {});
  }
  if (window.fireGoldConfetti) window.fireGoldConfetti();
};

window.enterExhibition = function () {
  const bulagaModal = document.getElementById("bulagaModal");
  const bulagaVideo = document.getElementById("bulagaVideo");
  const landingScreen = document.getElementById("landingScreen");
  const mainContent = document.getElementById("mainContent");

  if (bulagaVideo) {
    bulagaVideo.pause();
  }
  if (bulagaModal) {
    bulagaModal.classList.add("hidden");
    bulagaModal.style.display = "none";
  }
  if (landingScreen) {
    landingScreen.classList.add("hidden");
    landingScreen.style.display = "none";
  }
  if (mainContent) {
    mainContent.classList.remove("hidden");
    mainContent.style.display = "block";
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (window.startBirthdayAudio) window.startBirthdayAudio();
  if (window.fireGoldConfetti) window.fireGoldConfetti();
};

document.addEventListener("DOMContentLoaded", () => {
  const openBtn = document.getElementById("openBtn");
  const continueBtn = document.getElementById("continueBtn");
  const bgMusic = document.getElementById("bgMusic");
  const musicToggle = document.getElementById("musicToggle");
  const musicIcon = document.getElementById("musicIcon");
  const musicLabel = document.getElementById("musicLabel");

  // Cake & Microphone elements
  const cakeStage = document.getElementById("cakeStage");
  const micBlowBtn = document.getElementById("micBlowBtn");
  const relightBtn = document.getElementById("relightBtn");
  const breathMeterWrap = document.getElementById("breathMeterWrap");
  const breathBarFill = document.getElementById("breathBarFill");
  const wishReveal = document.getElementById("wishReveal");

  // Photobooth elements
  const startCameraBtn = document.getElementById("startCameraBtn");
  const uploadStripBtn = document.getElementById("uploadStripBtn");
  const fallbackPhotoInput = document.getElementById("fallbackPhotoInput");
  const flipCameraBtn = document.getElementById("flipCameraBtn");
  const capturePhotoBtn = document.getElementById("capturePhotoBtn");
  const retakePhotoBtn = document.getElementById("retakePhotoBtn");
  const downloadPhotoBtn = document.getElementById("downloadPhotoBtn");
  const cameraViewport = document.getElementById("cameraViewport");
  const cameraStream = document.getElementById("cameraStream");
  const cameraPlaceholder = document.getElementById("cameraPlaceholder");
  const poseIndicator = document.getElementById("poseIndicator");
  const countdownOverlay = document.getElementById("countdownOverlay");
  const flashOverlay = document.getElementById("flashOverlay");
  const stripResultWrap = document.getElementById("stripResultWrap");
  const finalStripImg = document.getElementById("finalStripImg");
  const photoCanvas = document.getElementById("photoCanvas");
  const cameraErrorMsg = document.getElementById("cameraErrorMsg");
  const filterChips = document.querySelectorAll(".filter-chip");

  let isPlaying = false;
  let synthInterval = null;
  let audioCtx = null;

  let candlesBlown = false;
  let micStream = null;
  let micAnimFrame = null;

  let activeVideoStream = null;
  let useFrontCamera = true;
  let selectedFilter = "none";
  let isShootingStrip = false;

  // ==========================================
  // 1. SAFE AUTOMATIC SONG PLAYER
  // ==========================================
  function playMusic() {
    if (musicToggle) musicToggle.classList.remove("hidden");

    if (bgMusic && bgMusic.networkState !== HTMLMediaElement.NETWORK_NO_SOURCE && bgMusic.readyState >= 2) {
      bgMusic.volume = 0.7;
      const playPromise = bgMusic.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            isPlaying = true;
            updateMusicButton(true);
          })
          .catch(() => startBuiltInMelody());
      }
    } else {
      startBuiltInMelody();
    }
  }
  window.startBirthdayAudio = playMusic;

  function startBuiltInMelody() {
    if (synthInterval) return;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      audioCtx = new AudioContext();
      if (audioCtx.state === "suspended") {
        audioCtx.resume();
      }

      const notes = [
        [261.63, 350], [261.63, 200], [293.66, 550], [261.63, 550], [349.23, 550], [329.63, 950],
        [261.63, 350], [261.63, 200], [293.66, 550], [261.63, 550], [392.00, 550], [349.23, 950],
        [261.63, 350], [261.63, 200], [523.25, 550], [440.00, 550], [349.23, 550], [329.63, 550], [293.66, 850],
        [466.16, 350], [466.16, 200], [440.00, 550], [349.23, 550], [392.00, 550], [349.23, 1100]
      ];

      let step = 0;
      isPlaying = true;
      updateMusicButton(true);

      function playNextNote() {
        if (!isPlaying) return;
        const [freq, dur] = notes[step % notes.length];
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);

        gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.14, audioCtx.currentTime + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur / 1000);

        osc.connect(gain);
        gain.connect(audioCtx.destination);

        osc.start();
        osc.stop(audioCtx.currentTime + dur / 1000);

        step++;
        synthInterval = setTimeout(playNextNote, dur + 60);
      }

      playNextNote();
    } catch (err) {
      console.warn("Audio skipped:", err);
    }
  }

  function updateMusicButton(playing) {
    if (!musicIcon || !musicLabel) return;
    musicIcon.textContent = playing ? "🎵" : "🔇";
    musicLabel.textContent = playing ? "Playing" : "Muted";
  }

  if (musicToggle) {
    musicToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      if (isPlaying) {
        isPlaying = false;
        if (bgMusic) bgMusic.pause();
        clearTimeout(synthInterval);
        synthInterval = null;
        updateMusicButton(false);
      } else {
        playMusic();
      }
    });
  }

  // ==========================================
  // 2. INTRO & MODAL BUTTON LISTENERS
  // ==========================================
  let introOpened = false;
  if (openBtn) {
    openBtn.addEventListener("click", (e) => {
      e.preventDefault();
      if (introOpened) return;
      introOpened = true;
      window.triggerSurprise();
    });
  }

  if (continueBtn) {
    continueBtn.addEventListener("click", (e) => {
      e.preventDefault();
      window.enterExhibition();
    });
  }

  // ==========================================
  // 3. MINIMALIST MAROON "BEAUTIFUL MEMORIES" PHOTOBOOTH
  // ==========================================
  filterChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      filterChips.forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      selectedFilter = chip.dataset.filter || "none";
      if (cameraStream) {
        cameraStream.style.filter = selectedFilter;
      }
    });
  });

  function playShutterSound() {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(140, ctx.currentTime + 0.09);
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.09);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.1);
    } catch (e) {}
  }

  async function initCamera() {
    if (cameraErrorMsg) cameraErrorMsg.classList.add("hidden");

    if (activeVideoStream) {
      activeVideoStream.getTracks().forEach((track) => track.stop());
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      if (cameraErrorMsg) {
        cameraErrorMsg.textContent =
          "Live camera needs an HTTPS link. Tap '📁 Pick 3 Gallery Photos' right now to make your photo strip!";
        cameraErrorMsg.classList.remove("hidden");
      }
      return;
    }

    try {
      activeVideoStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: useFrontCamera ? "user" : "environment" },
        audio: false
      });

      cameraStream.srcObject = activeVideoStream;
      cameraStream.style.filter = selectedFilter;
      cameraStream.classList.remove("hidden");
      cameraStream.classList.toggle("rear-camera", !useFrontCamera);

      await cameraStream.play();

      cameraViewport.classList.remove("hidden");
      cameraPlaceholder.classList.add("hidden");
      stripResultWrap.classList.add("hidden");
      poseIndicator.classList.add("hidden");

      startCameraBtn.classList.add("hidden");
      uploadStripBtn.classList.add("hidden");
      retakePhotoBtn.classList.add("hidden");
      downloadPhotoBtn.classList.add("hidden");
      flipCameraBtn.classList.remove("hidden");
      capturePhotoBtn.classList.remove("hidden");
    } catch (err) {
      if (cameraErrorMsg) {
        cameraErrorMsg.textContent =
          "Camera permission was blocked or needs an HTTPS link. Tap '📁 Pick 3 Gallery Photos' to create your strip from your phone gallery!";
        cameraErrorMsg.classList.remove("hidden");
      }
    }
  }

  if (startCameraBtn) {
    startCameraBtn.addEventListener("click", initCamera);
  }

  if (uploadStripBtn && fallbackPhotoInput) {
    uploadStripBtn.addEventListener("click", () => {
      fallbackPhotoInput.click();
    });

    fallbackPhotoInput.addEventListener("change", async (e) => {
      const files = Array.from(e.target.files || []).slice(0, 3);
      if (files.length === 0) return;

      const loadedCanvases = await Promise.all(
        files.map(
          (file) =>
            new Promise((resolve) => {
              const reader = new FileReader();
              reader.onload = (ev) => {
                const img = new Image();
                img.onload = () => {
                  const c = document.createElement("canvas");
                  c.width = 600;
                  c.height = 560;
                  const ctx = c.getContext("2d");
                  ctx.filter = selectedFilter;

                  const scale = Math.max(c.width / img.width, c.height / img.height);
                  const dw = img.width * scale;
                  const dh = img.height * scale;
                  ctx.drawImage(img, (c.width - dw) / 2, (c.height - dh) / 2, dw, dh);
                  resolve(c);
                };
                img.src = ev.target.result;
              };
              reader.readAsDataURL(file);
            })
        )
      );

      while (loadedCanvases.length < 3) {
        loadedCanvases.push(loadedCanvases[0]);
      }

      buildBeautifulMemoriesStrip(loadedCanvases);
      fallbackPhotoInput.value = "";
    });
  }

  if (flipCameraBtn) {
    flipCameraBtn.addEventListener("click", () => {
      if (isShootingStrip) return;
      useFrontCamera = !useFrontCamera;
      initCamera();
    });
  }

  function captureSingleFrame() {
    const w = cameraStream.videoWidth || 600;
    const h = cameraStream.videoHeight || 560;
    const tempCanvas = document.createElement("canvas");
    tempCanvas.width = w;
    tempCanvas.height = h;
    const tCtx = tempCanvas.getContext("2d");

    tCtx.filter = selectedFilter;
    tCtx.save();
    if (useFrontCamera) {
      tCtx.translate(w, 0);
      tCtx.scale(-1, 1);
    }
    tCtx.drawImage(cameraStream, 0, 0, w, h);
    tCtx.restore();

    return tempCanvas;
  }

  function runCountdown(poseNum) {
    return new Promise((resolve) => {
      poseIndicator.textContent = `POSE ${poseNum} OF 3`;
      poseIndicator.classList.remove("hidden");

      let count = 3;
      countdownOverlay.textContent = count;
      countdownOverlay.classList.remove("hidden");

      const interval = setInterval(() => {
        count--;
        if (count > 0) {
          countdownOverlay.textContent = count;
        } else {
          clearInterval(interval);
          countdownOverlay.classList.add("hidden");

          flashOverlay.classList.remove("flash-active");
          void flashOverlay.offsetWidth;
          flashOverlay.classList.add("flash-active");
          playShutterSound();

          resolve(captureSingleFrame());
        }
      }, 750);
    });
  }

  if (capturePhotoBtn) {
    capturePhotoBtn.addEventListener("click", async () => {
      if (isShootingStrip) return;
      isShootingStrip = true;
      capturePhotoBtn.disabled = true;
      flipCameraBtn.disabled = true;

      const shots = [];
      for (let i = 1; i <= 3; i++) {
        const frameCanvas = await runCountdown(i);
        shots.push(frameCanvas);
        if (i < 3) {
          await new Promise((r) => setTimeout(r, 650));
        }
      }

      buildBeautifulMemoriesStrip(shots);

      isShootingStrip = false;
      capturePhotoBtn.disabled = false;
      flipCameraBtn.disabled = false;
    });
  }

  function drawEightPointStar(ctx, cx, cy, outerR, innerR, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    const spikes = 8;
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const angle = (i * Math.PI) / spikes;
      const x = cx + Math.cos(angle) * r;
      const y = cy + Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function buildBeautifulMemoriesStrip(shots) {
    const stripW = 680;
    const outerMargin = 38;
    const innerRailOffset = 22;
    const photoX = outerMargin + innerRailOffset + 42;
    const photoW = stripW - photoX - outerMargin - 42;
    const photoH = 490;

    const topHeaderH = 175;
    const bannerH = 54;
    const bannerGap = 38;
    const photoGap = 38;
    const footerH = 195;

    const photo1Y = topHeaderH;
    const bannerY = photo1Y + photoH + bannerGap;
    const photo2Y = bannerY + bannerH + bannerGap;
    const photo3Y = photo2Y + photoH + photoGap;
    const stripH = photo3Y + photoH + footerH;

    photoCanvas.width = stripW;
    photoCanvas.height = stripH;
    const ctx = photoCanvas.getContext("2d");

    const bgMaroon = "#431412";
    const lineCream = "#e8dec8";
    const starCrimson = "#6e221e";

    // 1. Deep Rich Maroon Background
    ctx.fillStyle = bgMaroon;
    ctx.fillRect(0, 0, stripW, stripH);

    // 2. Thin Champagne-Cream Outer Border & Left Double Vertical Line
    ctx.strokeStyle = lineCream;
    ctx.lineWidth = 2.2;
    ctx.strokeRect(
      outerMargin,
      outerMargin,
      stripW - outerMargin * 2,
      stripH - outerMargin * 2
    );

    const railX = outerMargin + innerRailOffset;
    ctx.beginPath();
    ctx.moveTo(railX, outerMargin);
    ctx.lineTo(railX, stripH - outerMargin);
    ctx.stroke();

    // 3. Top Header Handle ("@for.reeca")
    const contentCenterX = (railX + (stripW - outerMargin)) / 2;
    ctx.fillStyle = lineCream;
    ctx.font = "italic 27px Georgia, 'Times New Roman', serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("@for.reeca", contentCenterX, outerMargin + 68);

    function drawFramedPose(shot, y) {
      const scale = Math.max(photoW / shot.width, photoH / shot.height);
      const dw = shot.width * scale;
      const dh = shot.height * scale;

      ctx.save();
      ctx.beginPath();
      ctx.rect(photoX, y, photoW, photoH);
      ctx.clip();
      ctx.drawImage(shot, photoX + (photoW - dw) / 2, y + (photoH - dh) / 2, dw, dh);
      ctx.restore();

      ctx.strokeStyle = lineCream;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(photoX, y, photoW, photoH);
    }

    // 4. Draw Pose 1
    drawFramedPose(shots[0], photo1Y);

    // 5. Horizontal Ribbon Banner ("Happiness looks good on you")
    ctx.strokeStyle = lineCream;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(railX, bannerY);
    ctx.lineTo(stripW - outerMargin, bannerY);
    ctx.moveTo(railX, bannerY + bannerH);
    ctx.lineTo(stripW - outerMargin, bannerY + bannerH);
    ctx.stroke();

    ctx.fillStyle = lineCream;
    ctx.font = "italic 28px Georgia, 'Times New Roman', serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("Happiness looks good on you", contentCenterX, bannerY + bannerH / 2 + 1);

    // 6. Draw Pose 2 & Pose 3
    drawFramedPose(shots[1], photo2Y);
    drawFramedPose(shots[2], photo3Y);

    // 7. Bottom Footer: "Beautiful Memories" + Flanking 8-Point Starbursts
    const footerCenterY = photo3Y + photoH + (footerH - outerMargin) / 2 + 4;

    drawEightPointStar(ctx, photoX + 34, footerCenterY, 34, 8, starCrimson);
    drawEightPointStar(ctx, photoX + photoW - 34, footerCenterY, 34, 8, starCrimson);

    ctx.fillStyle = lineCream;
    ctx.font = "italic 46px 'Brush Script MT', 'Cormorant Garamond', Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("Beautiful", contentCenterX, footerCenterY - 22);
    ctx.fillText("Memories", contentCenterX, footerCenterY + 24);

    // Export & Display Strip
    const stripDataUrl = photoCanvas.toDataURL("image/png");
    finalStripImg.src = stripDataUrl;
    downloadPhotoBtn.href = stripDataUrl;

    if (activeVideoStream) {
      activeVideoStream.getTracks().forEach((track) => track.stop());
    }

    cameraViewport.classList.add("hidden");
    poseIndicator.classList.add("hidden");
    stripResultWrap.classList.remove("hidden");

    flipCameraBtn.classList.add("hidden");
    capturePhotoBtn.classList.add("hidden");
    uploadStripBtn.classList.add("hidden");
    retakePhotoBtn.classList.remove("hidden");
    downloadPhotoBtn.classList.remove("hidden");

    try { launchConfetti(); } catch (err) {}
  }

  if (retakePhotoBtn) {
    retakePhotoBtn.addEventListener("click", () => {
      stripResultWrap.classList.add("hidden");
      cameraViewport.classList.remove("hidden");
      cameraStream.classList.add("hidden");
      cameraPlaceholder.classList.remove("hidden");
      retakePhotoBtn.classList.add("hidden");
      downloadPhotoBtn.classList.add("hidden");
      startCameraBtn.classList.remove("hidden");
      uploadStripBtn.classList.remove("hidden");
    });
  }

  // ==========================================
  // 4. INTERACTIVE BIRTHDAY CAKE (TAP OR MIC BLOW)
  // ==========================================
  function blowOutAllCandles() {
    if (candlesBlown) return;
    candlesBlown = true;

    const flames = document.querySelectorAll(".flame");
    const smokes = document.querySelectorAll(".smoke");

    flames.forEach((flame) => flame.classList.add("blown-out"));
    smokes.forEach((smoke) => {
      smoke.classList.remove("rising");
      void smoke.offsetWidth;
      smoke.classList.add("rising");
    });

    stopMicBlow();
    if (wishReveal) wishReveal.classList.remove("hidden");
    if (relightBtn) relightBtn.classList.remove("hidden");
    if (micBlowBtn) micBlowBtn.classList.add("hidden");
    try { launchConfetti(); } catch (err) {}
  }

  function relightCandles() {
    candlesBlown = false;
    const flames = document.querySelectorAll(".flame");
    flames.forEach((flame) => flame.classList.remove("blown-out"));

    if (wishReveal) wishReveal.classList.add("hidden");
    if (relightBtn) relightBtn.classList.add("hidden");
    if (micBlowBtn) micBlowBtn.classList.remove("hidden");
  }

  function stopMicBlow() {
    if (micAnimFrame) {
      cancelAnimationFrame(micAnimFrame);
      micAnimFrame = null;
    }
    if (micStream) {
      micStream.getTracks().forEach((track) => track.stop());
      micStream = null;
    }
    if (breathMeterWrap) breathMeterWrap.classList.add("hidden");
    if (breathBarFill) breathBarFill.style.width = "0%";
  }

  if (cakeStage) {
    cakeStage.addEventListener("click", blowOutAllCandles);
  }

  if (relightBtn) {
    relightBtn.addEventListener("click", relightCandles);
  }

  if (micBlowBtn) {
    micBlowBtn.addEventListener("click", async () => {
      if (candlesBlown) return;
      try {
        micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const MicAudioContext = window.AudioContext || window.webkitAudioContext;
        const micCtx = new MicAudioContext();
        const source = micCtx.createMediaStreamSource(micStream);
        const analyser = micCtx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);

        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        if (breathMeterWrap) breathMeterWrap.classList.remove("hidden");
        micBlowBtn.textContent = "🎤 Listening... Blow Now!";

        let blowStrength = 0;

        function detectBlow() {
          if (candlesBlown || !micStream) return;
          analyser.getByteFrequencyData(dataArray);

          let sum = 0;
          for (let i = 0; i < dataArray.length; i++) {
            sum += dataArray[i];
          }
          const avg = sum / dataArray.length;

          const meterPercent = Math.min(100, Math.round((avg / 65) * 100));
          if (breathBarFill) breathBarFill.style.width = `${meterPercent}%`;

          if (avg > 42) {
            blowStrength += 12;
          } else {
            blowStrength = Math.max(0, blowStrength - 4);
          }

          if (blowStrength >= 100) {
            micBlowBtn.textContent = "🎤 Blow Using Microphone";
            blowOutAllCandles();
            return;
          }

          micAnimFrame = requestAnimationFrame(detectBlow);
        }

        detectBlow();
      } catch (err) {
        micBlowBtn.textContent = "Tap the Cake Above to Blow 🎂";
        setTimeout(() => {
          micBlowBtn.textContent = "🎤 Blow Using Microphone";
        }, 2500);
      }
    });
  }

  // ==========================================
  // 5. GOLD & CRIMSON CONFETTI CELEBRATION
  // ==========================================
  function launchConfetti() {
    const canvas = document.getElementById("confettiCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = ["#f6d365", "#c59237", "#a31024", "#f4efe6", "#e0a943"];
    const pieces = Array.from({ length: 85 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height - canvas.height,
      size: Math.random() * 7 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      speedY: Math.random() * 3.2 + 2,
      speedX: Math.random() * 2 - 1,
      rotation: Math.random() * 360
    }));

    let frame = 0;
    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach((p) => {
        p.y += p.speedY;
        p.x += p.speedX;
        p.rotation += 4;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
        ctx.restore();
      });

      frame++;
      if (frame < 160) {
        requestAnimationFrame(animate);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    animate();
  }
  window.fireGoldConfetti = launchConfetti;
});