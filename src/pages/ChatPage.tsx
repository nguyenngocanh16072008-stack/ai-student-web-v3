/*
 * File này xây dựng toàn bộ trang "Phòng chat AI" (/phong-chat-ai).
 * Nhiệm vụ:
 * 1. Hiển thị bố cục 2 cột (Cột trái: Thẻ nhân vật Sinh viên AI + 3 nút câu hỏi nhanh; Cột phải: Khung chat).
 * 2. Gửi kèm lịch sử hội thoại lên máy chủ (/api/chat) để gọi Gemini API an toàn, không lộ API Key ở trình duyệt.
 * 3. Lưu lịch sử cuộc trò chuyện trong phiên làm việc (sessionStorage) và xử lý lỗi kèm nút "Thử gửi lại".
 */

import { useEffect, useRef, useState } from 'react'; // Các Hook cơ bản của React để quản lý trạng thái và cuộn khung chat
import {
  AlertCircle,
  MessageSquarePlus,
  RotateCcw,
  Send,
} from 'lucide-react'; // Biểu tượng trực quan cho các nút thao tác và cảnh báo lỗi
import { ChatMessageContent } from '../components/ChatMessageContent'; // Hiển thị nội dung tin nhắn và khối code C++ nền tối
import { StudentAvatar } from '../components/StudentAvatar'; // Ảnh đại diện 2D của nhân vật Sinh viên AI

// Khóa dùng để lưu lịch sử trò chuyện trong sessionStorage suốt phiên làm việc hiện tại
const CHAT_SESSION_STORAGE_KEY = 'ai_student_chat_session_v1';

// Tập lưu mã các câu hỏi tự động đã được gửi để tuyệt đối tránh gửi trùng lặp (an toàn với StrictMode)
const consumedPendingPromptIds = new Set<string>();

// Kiểu dữ liệu cho câu hỏi chờ gửi tự động được chuyển từ trang Bài học sang Phòng chat AI
interface PendingChatPrompt {
  id: string; // Mã định danh duy nhất cho mỗi lượt bấm nút
  prompt: string; // Nội dung câu hỏi kèm đoạn mã C++
}

// Khai báo thuộc tính (props) tùy chọn mà ChatPage nhận từ App
interface ChatPageProps {
  pendingPrompt?: PendingChatPrompt | null; // Câu hỏi tự động gửi khi đi từ nút "Hỏi AI về đoạn code này"
  onConsumePendingPrompt?: () => void; // Xóa gói câu hỏi chờ sau khi Phòng chat AI đã tiếp nhận
}

// Kiểu dữ liệu đại diện cho một tin nhắn trong khung chat
interface ChatMessage {
  id: string; // Mã định danh duy nhất cho mỗi tin nhắn
  role: 'user' | 'model'; // 'user' là người học, 'model' là Sinh viên AI
  text: string; // Nội dung văn bản hoặc markdown chứa mã C++
  timestamp: string; // Giờ gửi theo định dạng HH:mm
  isWelcome?: boolean; // Đánh dấu tin nhắn chào ban đầu (không bắt buộc gửi lên API)
}

// Kiểu dữ liệu cho mỗi nút câu hỏi nhanh ở cột trái
interface QuickPromptItem {
  label: string; // Dòng chữ hiển thị trên nút
  prompt: string; // Nội dung tin nhắn thực tế gửi cho Sinh viên AI khi bấm nút
}

// Đoạn code C++ kiểm tra số nguyên tố có cố ý mắc 2 lỗi phổ biến:
// (1) Thiếu kiểm tra n < 2 và (2) Dùng i < sqrt(n) thay vì i <= sqrt(n)
const BUGGY_PRIME_CPP_CODE = `\`\`\`cpp
#include <iostream>
#include <cmath>
using namespace std;

bool laSoNguyenTo(int n) {
    for (int i = 2; i < sqrt(n); i++) {
        if (n % i == 0) {
            return false;
        }
    }
    return true;
}

int main() {
    int n;
    cin >> n;
    if (laSoNguyenTo(n)) {
        cout << n << " la so nguyen to";
    } else {
        cout << n << " khong phai so nguyen to";
    }
    return 0;
}
\`\`\``;

// Danh sách ĐÚNG 3 nút câu hỏi nhanh ở cột trái theo yêu cầu đề bài
const QUICK_PROMPTS: QuickPromptItem[] = [
  {
    label: 'Giải thích thuật toán số nguyên tố',
    prompt: 'Giải thích thuật toán số nguyên tố giúp mình với.',
  },
  {
    label: 'Gợi ý bài tập đếm số nguyên tố trong mảng',
    prompt: 'Gợi ý bài tập đếm số nguyên tố trong mảng một chiều bằng C++ giúp mình nhé.',
  },
  {
    label: 'Kiểm tra giúp mình đoạn code C++',
    prompt: `Kiểm tra giúp mình đoạn code C++ kiểm tra số nguyên tố dưới đây xem có bị lỗi ở đâu không nhé:\n\n${BUGGY_PRIME_CPP_CODE}`,
  },
];

/*
 * Hàm lấy giờ hiện tại theo định dạng 24 giờ (ví dụ: 09:45) để hiển thị trên mỗi tin nhắn.
 */
function formatCurrentTime(): string {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

/*
 * Hàm tạo tin nhắn chào mở đầu mặc định từ nhân vật "Sinh viên AI".
 */
function createWelcomeMessage(): ChatMessage {
  return {
    id: 'welcome-message',
    role: 'model',
    text:
      'Chào bạn! Mình là **Sinh viên AI**, gia sư C++ khóa trên luôn sẵn sàng đồng hành cùng bạn.\n\n' +
      '- Mình sẽ không viết hộ bài tập mà sẽ cùng bạn phân tích đề, gợi ý thuật toán từng bước và sửa lỗi tư duy C++.\n' +
      '- Bạn có thể chọn một trong **3 câu hỏi nhanh** bên cạnh hoặc nhập trực tiếp câu hỏi C++ của bạn ở khung bên dưới nhé!',
    timestamp: formatCurrentTime(),
    isWelcome: true,
  };
}

/*
 * Hàm kiểm tra một phần tử đọc từ sessionStorage có phải tin nhắn hợp lệ và có nội dung chữ hay không.
 */
function isValidChatMessage(item: unknown): item is ChatMessage {
  if (!item || typeof item !== 'object') {
    return false;
  }

  const candidate = item as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    candidate.id.trim().length > 0 &&
    (candidate.role === 'user' || candidate.role === 'model') &&
    typeof candidate.text === 'string' &&
    candidate.text.trim().length > 0 &&
    typeof candidate.timestamp === 'string'
  );
}

/*
 * Hàm đọc lịch sử tin nhắn đã lưu trong sessionStorage (nếu người dùng vừa chuyển trang rồi quay lại).
 * Luôn kiểm tra tính hợp lệ từng tin nhắn và đảm bảo có lời chào mặc định của Sinh viên AI ở đầu cuộc trò chuyện.
 */
function loadInitialMessages(): ChatMessage[] {
  try {
    const rawSaved = window.sessionStorage.getItem(CHAT_SESSION_STORAGE_KEY);
    if (!rawSaved) {
      return [createWelcomeMessage()];
    }

    const parsed: unknown = JSON.parse(rawSaved);
    if (Array.isArray(parsed)) {
      const validMessages = parsed.filter(isValidChatMessage);
      if (validMessages.length > 0) {
        // Nếu bản lưu cũ thiếu lời chào mặc định ở đầu, tự động bổ sung lại để khung chat không bị trống mở đầu
        const hasWelcome = validMessages[0].role === 'model';
        return hasWelcome ? validMessages : [createWelcomeMessage(), ...validMessages];
      }
    }
  } catch {
    // Bỏ qua lỗi đọc sessionStorage và dùng lời chào mặc định
  }

  return [createWelcomeMessage()];
}

/*
 * Component ChatPage xây dựng trang Phòng chat AI với bố cục 2 cột đáp ứng (1 cột trên điện thoại).
 */
export function ChatPage({ pendingPrompt, onConsumePendingPrompt }: ChatPageProps) {
  // Danh sách toàn bộ tin nhắn trong cuộc trò chuyện hiện tại (luôn có sẵn lời chào của Sinh viên AI)
  const [messages, setMessages] = useState<ChatMessage[]>(() => loadInitialMessages());
  // Nội dung người học đang gõ trong ô nhập liệu
  const [inputText, setInputText] = useState('');
  // Trạng thái đang chờ máy chủ gọi Gemini API trả kết quả
  const [isLoading, setIsLoading] = useState(false);
  // Thông báo lỗi tiếng Việt nếu lượt gửi gần nhất gặp sự cố
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  // Lưu bản chụp danh sách tin nhắn của lượt gửi bị lỗi để nút "Thử gửi lại" gọi lại chính xác
  const [failedConversation, setFailedConversation] = useState<ChatMessage[] | null>(null);

  // Tham chiếu tới chính vùng cuộn của danh sách tin nhắn để không làm cuộn lệch toàn trang web
  const messageListContainerRef = useRef<HTMLDivElement | null>(null);

  // Lưu lịch sử hội thoại vào sessionStorage mỗi khi danh sách tin nhắn thay đổi
  useEffect(() => {
    try {
      window.sessionStorage.setItem(CHAT_SESSION_STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // Bỏ qua nếu trình duyệt chặn lưu trữ tạm
    }
  }, [messages]);

  // Chỉ tự cuộn bên trong khung chat khi có thêm tin nhắn mới, khi đang soạn trả lời hoặc khi hiện báo lỗi
  // (Tránh dùng scrollIntoView gây cuộn mất phần đầu khung chat khi vừa mở trang)
  useEffect(() => {
    const container = messageListContainerRef.current;
    if (!container) return;

    if (messages.length > 1 || isLoading || errorMessage) {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [messages, isLoading, errorMessage]);

  /*
   * Hàm gọi API phía máy chủ (/api/chat) kèm toàn bộ lịch sử hội thoại để Gemini nhớ ngữ cảnh.
   * Lưu ý: Trình duyệt KHÔNG chứa API Key mà chỉ gửi yêu cầu POST đến máy chủ Express.
   */
  const requestAiReply = async (conversationToSend: ChatMessage[]) => {
    setIsLoading(true);
    setErrorMessage(null);
    setFailedConversation(null);

    // Chuyển đổi lịch sử sang định dạng tối giản { role, text } và bỏ qua lời chào mẫu ban đầu
    const historyPayload = conversationToSend
      .filter((msg) => !msg.isWelcome)
      .map((msg) => ({
        role: msg.role,
        text: msg.text,
      }));

    try {
      // Gửi yêu cầu POST lên máy chủ nội bộ (/api/chat)
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ history: historyPayload }),
      });

      // Đọc dữ liệu JSON phản hồi từ máy chủ
      const data = (await response.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
      };

      // Nếu máy chủ trả về mã lỗi HTTP hoặc không có câu trả lời hợp lệ thì báo lỗi rõ ràng
      if (!response.ok || !data.reply) {
        throw new Error(
          data.error ||
            'Không thể nhận phản hồi từ Sinh viên AI lúc này. Bạn vui lòng thử gửi lại nhé.',
        );
      }

      // Tạo tin nhắn trả lời của Sinh viên AI kèm giờ nhận
      const aiMessage: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'model',
        text: data.reply,
        timestamp: formatCurrentTime(),
      };

      setMessages((prev) => [...prev, aiMessage]);
    } catch (error: unknown) {
      // Hiển thị thông báo lỗi tiếng Việt thân thiện và lưu lại hội thoại để nút "Thử gửi lại" dùng
      const friendlyMessage =
        error instanceof Error && error.message
          ? error.message
          : 'Kết nối tới máy chủ bị gián đoạn. Bạn vui lòng kiểm tra mạng và bấm "Thử gửi lại".';

      setErrorMessage(friendlyMessage);
      setFailedConversation(conversationToSend);
    } finally {
      setIsLoading(false);
    }
  };

  /*
   * Hàm gửi một tin nhắn mới từ người học (dùng chung cho nút Gửi, phím Enter và 3 nút câu hỏi nhanh).
   */
  const handleSendMessage = async (rawContent: string) => {
    const trimmedContent = rawContent.trim();

    // Không gửi nếu nội dung rỗng hoặc đang chờ AI trả lời
    if (!trimmedContent || isLoading) {
      return;
    }

    // Tạo tin nhắn mới của người học với giờ gửi hiện tại
    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmedContent,
      timestamp: formatCurrentTime(),
    };

    // Cập nhật ngay tin nhắn người học lên khung chat để phản hồi tức thì
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInputText('');

    // Gọi máy chủ lấy câu trả lời từ Gemini kèm lịch sử hội thoại mới nhất
    await requestAiReply(updatedMessages);
  };

  // Tự động nối tiếp và gửi câu hỏi khi người học bấm "Hỏi AI về đoạn code này" từ trang Bài học Số nguyên tố
  useEffect(() => {
    if (!pendingPrompt || consumedPendingPromptIds.has(pendingPrompt.id)) {
      return;
    }

    const trimmedPrompt = pendingPrompt.prompt.trim();
    if (!trimmedPrompt) {
      onConsumePendingPrompt?.();
      return;
    }

    // Đánh dấu mã câu hỏi đã xử lý trước khi gửi để tuyệt đối không bị gửi 2 lần trong StrictMode
    consumedPendingPromptIds.add(pendingPrompt.id);
    onConsumePendingPrompt?.();

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmedPrompt,
      timestamp: formatCurrentTime(),
    };

    // Giữ nguyên toàn bộ lịch sử cuộc trò chuyện hiện tại và nối thêm tin nhắn mới vào cuối
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    void requestAiReply(updatedMessages);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingPrompt]);

  /*
   * Hàm xử lý khi người dùng bấm nút "Thử gửi lại" sau một lượt gọi bị lỗi.
   * Gửi lại đúng lịch sử bị lỗi mà không tạo thêm tin nhắn trùng lặp.
   */
  const handleRetryLastMessage = async () => {
    if (!failedConversation || isLoading) {
      return;
    }
    await requestAiReply(failedConversation);
  };

  /*
   * Hàm bắt đầu cuộc trò chuyện mới: xóa lịch sử hiện tại, xóa lỗi và quay về lời chào ban đầu.
   */
  const handleStartNewConversation = () => {
    if (isLoading) {
      return;
    }

    const freshConversation = [createWelcomeMessage()];
    setMessages(freshConversation);
    setInputText('');
    setErrorMessage(null);
    setFailedConversation(null);

    try {
      window.sessionStorage.removeItem(CHAT_SESSION_STORAGE_KEY);
    } catch {
      // Bỏ qua nếu không truy cập được sessionStorage
    }
  };

  /*
   * Hàm xử lý phím bấm trong ô nhập liệu:
   * - Nhấn Enter (không giữ Shift): gửi tin nhắn ngay.
   * - Nhấn Shift + Enter: xuống dòng bình thường để gõ code C++ nhiều dòng.
   */
  const handleTextareaKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault(); // Chặn xuống dòng mặc định khi nhấn Enter
      void handleSendMessage(inputText);
    }
  };

  /*
   * Hàm xử lý khi người học gửi biểu mẫu (bấm nút "Gửi").
   */
  const handleFormSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void handleSendMessage(inputText);
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Bố cục 2 cột trên máy tính (lg:grid-cols-12) và tự động xếp 1 cột trên điện thoại */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* CỘT TRÁI: THẺ NHÂN VẬT "SINH VIÊN AI" + 3 NÚT CÂU HỎI NHANH */}
        <aside
          aria-label="Thông tin nhân vật Sinh viên AI và câu hỏi nhanh"
          className="rounded-xl border border-slate-200 bg-white p-6 lg:sticky lg:top-24 lg:col-span-4"
        >
          {/* Phần đầu thẻ nhân vật gồm ảnh đại diện, tên, vai trò và trạng thái trực tuyến */}
          <div className="flex flex-col items-center border-b border-slate-200 pb-6 text-center">
            <StudentAvatar size="lg" />

            <h1 className="mt-4 text-xl font-bold tracking-tight text-slate-900">
              Sinh viên AI
            </h1>
            <p className="mt-1 text-sm font-medium text-slate-600">
              Gia sư C++ khóa trên
            </p>

            {/* Trạng thái hoạt động đúng theo yêu cầu: ● Đang trực tuyến */}
            <p className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
              <span aria-hidden="true" className="text-emerald-600">
                ●
              </span>
              <span>Đang trực tuyến</span>
            </p>
          </div>

          {/* Khu vực 3 nút câu hỏi nhanh giúp sinh viên năm nhất bắt đầu trao đổi ngay */}
          <div className="mt-5">
            <h2 className="text-sm font-semibold text-slate-900">Câu hỏi nhanh</h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              Chọn nhanh một chủ đề C++ quen thuộc để bắt đầu học cùng Sinh viên AI:
            </p>

            <div className="mt-3.5 flex flex-col gap-2.5">
              {QUICK_PROMPTS.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  disabled={isLoading}
                  onClick={() => void handleSendMessage(item.prompt)}
                  className="min-h-11 w-full rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left text-sm font-medium text-slate-700 transition-colors duration-150 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* CỘT PHẢI: KHUNG CHAT TƯƠNG TÁC */}
        <div className="flex min-h-[580px] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white lg:col-span-8 lg:h-[calc(100vh-11rem)] lg:max-h-[760px]">
          {/* Thanh tiêu đề khung chat kèm nút "Cuộc trò chuyện mới" */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-5 py-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Phòng chat AI</h2>
              <p className="text-xs text-slate-500">
                Học C++ chủ động cùng Sinh viên AI – gợi mở từng bước, không làm hộ
              </p>
            </div>

            {/* Nút làm mới cuộc trò chuyện */}
            <button
              type="button"
              disabled={isLoading}
              onClick={handleStartNewConversation}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
              <span>Cuộc trò chuyện mới</span>
            </button>
          </div>

          {/* Danh sách tin nhắn có thanh cuộn dọc độc lập */}
          <div
            ref={messageListContainerRef}
            role="log"
            aria-live="polite"
            aria-label="Lịch sử trò chuyện với Sinh viên AI"
            className="flex-1 space-y-5 overflow-y-auto bg-slate-50/70 px-4 py-5 sm:px-6"
          >
            {messages.map((message) => {
              const isUser = message.role === 'user';

              return (
                <div
                  key={message.id}
                  className={`flex items-start gap-3 ${
                    isUser ? 'justify-end' : 'justify-start'
                  }`}
                >
                  {/* Hiển thị ảnh đại diện nhỏ bên trái cho mỗi tin nhắn của Sinh viên AI */}
                  {!isUser && <StudentAvatar size="sm" />}

                  <div
                    className={`flex min-w-0 max-w-[88%] flex-col sm:max-w-[82%] ${
                      isUser ? 'items-end' : 'items-start'
                    }`}
                  >
                    {/* Bong bóng tin nhắn: người học nền xanh bên phải, AI nền trắng bên trái */}
                    <div
                      className={`w-full rounded-xl px-4 py-3 ${
                        isUser
                          ? 'bg-blue-700 text-white'
                          : 'border border-slate-200 bg-white text-slate-800'
                      }`}
                    >
                      <ChatMessageContent text={message.text} isUserMessage={isUser} />
                    </div>

                    {/* Hiển thị giờ gửi (tabular-nums để chữ số thẳng hàng gọn gàng) */}
                    <span className="mt-1.5 px-1 text-[11px] text-slate-500 tabular-nums">
                      {isUser ? 'Bạn' : 'Sinh viên AI'} · {message.timestamp}
                    </span>
                  </div>
                </div>
              );
            })}

            {/* Hiệu ứng đang soạn trả lời khi máy chủ đang gọi Gemini API */}
            {isLoading && (
              <div className="flex items-start gap-3 justify-start">
                <StudentAvatar size="sm" />
                <div className="inline-flex items-center gap-2.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600">
                  <span className="inline-flex items-center gap-1" aria-hidden="true">
                    <span className="h-1.5 w-1.5 rounded-full bg-blue-600 animate-bounce [animation-delay:-0.2s]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-blue-600 animate-bounce [animation-delay:-0.1s]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-blue-600 animate-bounce" />
                  </span>
                  <span>Sinh viên AI đang soạn trả lời...</span>
                </div>
              </div>
            )}

            {/* Khung thông báo lỗi tiếng Việt dễ hiểu kèm nút "Thử gửi lại" */}
            {errorMessage && (
              <div
                role="alert"
                className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3.5 text-sm text-red-800 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                  <p className="leading-relaxed">{errorMessage}</p>
                </div>

                {failedConversation && (
                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={() => void handleRetryLastMessage()}
                    className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-red-300 bg-white px-3.5 py-2 text-xs font-semibold text-red-700 whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-red-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:opacity-50"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Thử gửi lại</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Khu vực nhập tin nhắn và nút Gửi */}
          <form
            onSubmit={handleFormSubmit}
            className="border-t border-slate-200 bg-white p-4"
          >
            <div className="flex items-end gap-3">
              <label htmlFor="chat-message-input" className="sr-only">
                Nhập câu hỏi C++ của bạn
              </label>

              {/* Ô nhập nhiều dòng: nhấn Enter để gửi, Shift + Enter để xuống dòng */}
              <textarea
                id="chat-message-input"
                rows={2}
                value={inputText}
                disabled={isLoading}
                onChange={(event) => setInputText(event.target.value)}
                onKeyDown={handleTextareaKeyDown}
                placeholder="Nhập câu hỏi C++ hoặc dán đoạn code cần góp ý... (Enter để gửi, Shift+Enter xuống dòng)"
                className="max-h-40 min-h-[52px] flex-1 resize-y rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 transition-colors duration-150 focus:border-blue-600 focus:outline-none disabled:bg-slate-50 disabled:text-slate-500"
              />

              {/* Nút Gửi tin nhắn */}
              <button
                type="submit"
                disabled={isLoading || inputText.trim().length === 0}
                className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-blue-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"
              >
                <span>Gửi</span>
                <Send className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
