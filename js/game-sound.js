(() => {
  const AudioContextConstructor =
    window.AudioContext || window.webkitAudioContext;
  let audioContext;

  window.playGameSound = () => {
    if (!AudioContextConstructor) {
      return;
    }

    if (!audioContext) {
      audioContext = new AudioContextConstructor();
    }

    const playTone = () => {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const startTime = audioContext.currentTime;
      const duration = 0.16;

      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(720, startTime);
      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.exponentialRampToValueAtTime(0.18, startTime + 0.01);
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        startTime + duration
      );
      oscillator.connect(gain);
      gain.connect(audioContext.destination);
      oscillator.start(startTime);
      oscillator.stop(startTime + duration);
    };

    if (audioContext.state !== "running") {
      audioContext.resume().then(playTone, (error) => {
        console.error("Could not start the game sound.", error);
      });
      return;
    }

    playTone();
  };
})();
