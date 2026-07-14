import { sendMessage } from './api';

class VoiceConversation {
  constructor(config = {}) {
    this.onStateChange = config.onStateChange || (() => {});
    this.onTranscript = config.onTranscript || (() => {});
    this.onError = config.onError || (() => {});
    this.onAIText = config.onAIText || (() => {});
    this.onUserText = config.onUserText || (() => {});
    this.onInterrupt = config.onInterrupt || (() => {});

    this.state = 'idle';
    this.sessionId = config.sessionId || 'voice-' + Date.now();
    this.silenceTimeout = config.silenceTimeout || 2000;

    this.recognition = null;
    this.silenceTimer = null;
    this.accumulatedText = '';
    this.isSpeechActive = false;
    this.isManualStop = false;
    this.restartTimeout = null;
    this.abortController = null;
    this.isProcessing = false;
    this.isStartingRecognition = false;

    this.sendMessage = config.sendMessage || sendMessage;
    this.generateSpeech = config.generateSpeech || null;
  }

  setState(newState) {
    if (this.state !== newState) {
      console.log('[VoiceService] State:', this.state, '->', newState);
      this.state = newState;
      this.onStateChange(newState);
    }
  }

  start() {
    console.log('[VoiceService] Start, previous isManualStop:', this.isManualStop, 'previous state:', this.state);
    this.isManualStop = false;
    this.isProcessing = false;
    this.isStartingRecognition = false;
    this.accumulatedText = '';
    this.isSpeechActive = false;
    this.startListening();
  }

  stop() {
    this.isManualStop = true;
    this.isProcessing = false;
    this.isStartingRecognition = false;
    this.stopRecognition();
    this.clearSilenceTimer();
    this.abortCurrentRequest();
    this.accumulatedText = '';
    this.isSpeechActive = false;
    this.setState('idle');
  }

  startListening() {
    if (this.isManualStop) return;
    this.accumulatedText = '';
    this.isSpeechActive = false;
    this.setState('listening');
    this.startRecognition();
  }

  startRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      this.onError('Speech recognition is not supported in this browser. Please use Chrome.');
      return;
    }

    this.isStartingRecognition = true;
    this.stopRecognition();

    this.recognition = new SpeechRecognition();
    this.recognition.continuous = true;
    this.recognition.interimResults = true;
    this.recognition.lang = 'en-US';
    this.recognition.maxAlternatives = 1;

    this.recognition.onstart = () => {
      console.log('[VoiceService] Recognition started');
    };

    this.recognition.onresult = (event) => {
      let interim = '';
      let final = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          final += result[0].transcript;
        } else {
          interim += result[0].transcript;
        }
      }

      if (final || interim) {
        this.handleSpeech(final, interim);
      }
    };

    this.recognition.onerror = (event) => {
      console.log('[VoiceService] Recognition error:', event.error);
      if (event.error === 'no-speech') return;
      if (event.error === 'aborted') return;
      this.onError('Speech recognition: ' + event.error);
      this.scheduleRestart();
    };

    this.recognition.onend = () => {
      console.log('[VoiceService] Recognition ended, state:', this.state, 'isManualStop:', this.isManualStop, 'isProcessing:', this.isProcessing, 'isStartingRecognition:', this.isStartingRecognition);
      if (this.isManualStop) return;
      if (this.isStartingRecognition) return;
      if (this.isProcessing) return;
      if (this.state === 'speaking') return;
      this.scheduleRestart();
    };

    try {
      this.recognition.start();
    } catch (e) {
      console.log('[VoiceService] Recognition start failed:', e.message);
      this.isStartingRecognition = false;
      this.scheduleRestart();
    }
    this.isStartingRecognition = false;
  }

  scheduleRestart() {
    if (this.isManualStop || this.isProcessing) return;
    clearTimeout(this.restartTimeout);
    this.restartTimeout = setTimeout(() => {
      if (!this.isManualStop && !this.isProcessing) {
        this.startRecognition();
      }
    }, 100);
  }

  stopRecognition() {
    clearTimeout(this.restartTimeout);
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch (e) {}
      this.recognition = null;
    }
  }

  handleSpeech(final, interim) {
    if (this.state === 'speaking') {
      this.interrupt();
      return;
    }

    if (this.state !== 'listening' && this.state !== 'idle') return;

    this.resetSilenceTimer();

    if (final) {
      this.accumulatedText += (this.accumulatedText ? ' ' : '') + final;
      this.isSpeechActive = true;
      this.onTranscript(this.accumulatedText, false);
    } else if (interim) {
      if (!this.isSpeechActive) {
        this.isSpeechActive = true;
      }
      this.onTranscript(this.accumulatedText + (this.accumulatedText ? ' ' : '') + interim, true);
    }
  }

  resetSilenceTimer() {
    this.clearSilenceTimer();
    if (!this.isSpeechActive && !this.accumulatedText) return;
    this.silenceTimer = setTimeout(() => {
      if (this.state !== 'listening') return;
      const text = this.accumulatedText.trim();
      this.accumulatedText = '';
      this.isSpeechActive = false;
      if (text) {
        this.processCommand(text);
      }
    }, this.silenceTimeout);
  }

  clearSilenceTimer() {
    if (this.silenceTimer) {
      clearTimeout(this.silenceTimer);
      this.silenceTimer = null;
    }
  }

  interrupt() {
    console.log('[VoiceService] Interrupt');
    if (this.state === 'idle') return;
    this.isStartingRecognition = false;
    this.stopRecognition();
    this.clearSilenceTimer();
    this.abortCurrentRequest();
    this.accumulatedText = '';
    this.isSpeechActive = false;
    this.onInterrupt();
    this.startListening();
  }

  abortCurrentRequest() {
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
    }
  }

  async processCommand(text) {
    if (this.isManualStop || this.isProcessing) return;
    this.isProcessing = true;
    this.setState('processing');
    this.stopRecognition();
    this.onUserText(text);

    this.abortController = new AbortController();
    const signal = this.abortController.signal;

    try {
      const result = await this.sendMessage(text, this.sessionId, signal);
      if (signal.aborted || this.isManualStop) {
        this.isProcessing = false;
        return;
      }
      this.abortController = null;

      const reply = result.reply;
      this.onAIText(reply);

      if (this.generateSpeech && reply) {
        this.setState('speaking');
        try {
          await this.generateSpeech(reply);
        } catch (speechErr) {
          if (this.isManualStop) return;
          this.onError('TTS: ' + speechErr.message);
        }
      }

      if (this.isManualStop) return;
      this.isProcessing = false;
      this.startListening();
    } catch (err) {
      this.isProcessing = false;
      if (err.name === 'CanceledError' || err.name === 'AbortError' || signal.aborted) return;
      if (this.isManualStop) return;
      this.onError(err.message || 'AI request failed');
      this.startListening();
    }
  }

  destroy() {
    this.isManualStop = true;
    this.isProcessing = false;
    this.isStartingRecognition = false;
    this.stopRecognition();
    this.clearSilenceTimer();
    clearTimeout(this.restartTimeout);
    this.abortCurrentRequest();
  }
}

export default VoiceConversation;
