class NoticeManager {
  constructor() {
    this.listeners = [];
    this.currentCallback = null;
  }

  /**
   * 정보성 메시지 표시 (확인 필요)
   * @param {string} message - 표시할 메시지
   * @param {Function} onConfirm - 확인 시 실행할 콜백
   * @param {string} title - 제목 (선택사항)
   */
  showInfo(message, onConfirm, title) {
    this.currentCallback = onConfirm;
    this.notify({ message, type: "info", title });
  }

  /**
   * 경고 메시지 표시 (확인만)
   * @param {string} message - 표시할 메시지
   * @param {string} title - 제목 (선택사항)
   */
  showWarning(message, title) {
    this.notify({ message, type: "warning", title });
  }

  /**
   * 리스너에게 알림 전송
   * @private
   */
  notify(notice) {
    this.listeners.forEach((listener) => listener(notice));
  }

  /**
   * 알림 구독
   * @param {Function} listener - 알림을 받을 함수
   * @returns {Function} 구독 해제 함수
   */
  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  confirm() {
    if (this.currentCallback) {
      this.currentCallback();
      this.currentCallback = null;
    }
  }

  close() {
    this.currentCallback = null;
    this.listeners.forEach((listener) => listener(null));
  }
}

export const noticeManager = new NoticeManager();
