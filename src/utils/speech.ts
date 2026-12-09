/*
 * File này cung cấp các hàm tiện ích dùng Web Speech API của trình duyệt cho Phòng chat AI:
 * 1. Nhận diện giọng nói tiếng Việt (SpeechRecognition / webkitSpeechRecognition).
 * 2. Đọc to câu trả lời bằng tiếng Việt (SpeechSynthesis) có làm sạch Markdown, mã nguồn và công thức LaTeX.
 */

// Kiểu dữ liệu tối giản tương thích cả chuẩn SpeechRecognition lẫn webkitSpeechRecognition của Chrome/Edge
export interface BrowserSpeechRecognitionEvent {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      0: {
        transcript: string;
      };
    };
  };
}

export interface BrowserSpeechRecognitionErrorEvent {
  error: string;
}

export interface BrowserSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((event: BrowserSpeechRecognitionErrorEvent) => void) | null;
  onresult: ((event: BrowserSpeechRecognitionEvent) => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionConstructor = new () => BrowserSpeechRecognition;

interface WindowWithSpeech extends Window {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
}

/*
 * Hàm lấy lớp khởi tạo SpeechRecognition do trình duyệt cung cấp (nếu có hỗ trợ).
 */
export function getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') {
    return null;
  }
  const win = window as WindowWithSpeech;
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

/*
 * Kiểm tra trình duyệt có hỗ trợ đọc văn bản thành giọng nói (SpeechSynthesis) hay không.
 */
export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

/*
 * Chọn giọng đọc tiếng Việt phù hợp nhất từ danh sách giọng của hệ điều hành/trình duyệt.
 */
export function pickVietnameseVoice(
  voices: SpeechSynthesisVoice[],
): SpeechSynthesisVoice | null {
  if (!voices.length) {
    return null;
  }

  // Ưu tiên giọng đúng mã vi-VN, sau đó tới bất kỳ giọng nào bắt đầu bằng "vi"
  const exactVi = voices.find((voice) => voice.lang.toLowerCase() === 'vi-vn');
  if (exactVi) {
    return exactVi;
  }

  return voices.find((voice) => voice.lang.toLowerCase().startsWith('vi')) ?? null;
}

/*
 * Chuyển đổi văn bản chứa Markdown, đoạn code C++ và công thức toán LaTeX ($...$)
 * thành câu chữ tiếng Việt tự nhiên để trình duyệt đọc to rõ ràng, không đọc các ký tự kỹ thuật thừa.
 */
export function prepareTextForVietnameseSpeech(rawText: string): string {
  let cleaned = rawText;

  // Thay khối mã nguồn dài bằng câu dẫn tự nhiên để giọng đọc không đọc từng dấu ngoặc nhọn
  cleaned = cleaned.replace(/```[\s\S]*?```/g, ' Đoạn mã minh họa ở bên dưới. ');

  // Chuyển một số biểu thức LaTeX quen thuộc trong toán tin sang cách đọc tiếng Việt tự nhiên
  cleaned = cleaned
    .replace(/\$\$([\s\S]*?)\$\$/g, '$1')
    .replace(/\$([^$\n]+?)\$/g, '$1')
    .replace(/\\sqrt\s*\{([^}]+)\}/g, 'căn bậc hai của $1')
    .replace(/\\leq|\\le/g, ' nhỏ hơn hoặc bằng ')
    .replace(/\\geq|\\ge/g, ' lớn hơn hoặc bằng ')
    .replace(/\\neq|\\ne/g, ' khác ')
    .replace(/\\times|\\cdot/g, ' nhân ')
    .replace(/\\div/g, ' chia ')
    .replace(/\\dots|\\ldots/g, ' vân vân ')
    .replace(/√([a-zA-Z0-9]+)/g, 'căn bậc hai của $1')
    .replace(/≤/g, ' nhỏ hơn hoặc bằng ')
    .replace(/≥/g, ' lớn hơn hoặc bằng ')
    .replace(/×/g, ' nhân ')
    .replace(/→/g, ' suy ra ');

  // Bỏ các ký hiệu định dạng Markdown (#, **, *, `, gạch đầu dòng) và gom khoảng trắng gọn gàng
  cleaned = cleaned
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^\s*[-*•]\s+/gm, '')
    .replace(/[\\{}]/g, ' ')
    .replace(/\n+/g, '. ')
    .replace(/\s+/g, ' ')
    .trim();

  return cleaned;
}

/*
 * Chuyển mã lỗi kỹ thuật của Web Speech Recognition sang thông báo tiếng Việt thân thiện.
 */
export function mapSpeechRecognitionError(errorCode: string): string {
  switch (errorCode) {
    case 'not-allowed':
    case 'service-not-allowed':
      return 'Trình duyệt chưa được cấp quyền truy cập micro. Bạn hãy cho phép dùng micro rồi thử lại nhé.';
    case 'no-speech':
      return 'Mình chưa nghe thấy giọng nói nào. Bạn hãy bấm micro và nói rõ câu hỏi C++ nhé.';
    case 'audio-capture':
      return 'Không tìm thấy thiết bị micro khả dụng trên máy của bạn.';
    case 'network':
      return 'Kết nối mạng đang gián đoạn nên chưa thể nhận diện giọng nói lúc này.';
    default:
      return 'Không thể nhận diện giọng nói lúc này. Bạn có thể bấm micro thử lại hoặc gõ trực tiếp nhé.';
  }
}
