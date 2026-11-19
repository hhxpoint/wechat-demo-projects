let instance;

/**
 * 音效管理器（单例）
 */
export default class Music {
  constructor() {
    if (instance) return instance;
    instance = this;

    this.bgm = wx.createInnerAudioContext();
    this.bgm.loop = true;
    this.bgm.volume = 0.55;
    this.bgm.src = 'audio/bgm.mp3';

  
  }

  playBgm() {
    try { this.bgm.play(); } catch (e) {}
  }

  stopBgm() {
    try { this.bgm.stop(); } catch (e) {}
  }

  playCoin() {
    try {
      this.coinAudio.currentTime = 0;
      this.coinAudio.play();
    } catch (e) {}
  }

  playCrash() {
    try {
      this.crashAudio.currentTime = 0;
      this.crashAudio.playbackRate = 0.72;
      this.crashAudio.play();
      this.crashAudio.playbackRate = 1;
    } catch (e) {}
  }
}
