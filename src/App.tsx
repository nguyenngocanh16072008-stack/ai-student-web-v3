/*
 * File này là thành phần gốc (Root Component) điều phối toàn bộ giao diện website AI STUDENT.
 * Nhiệm vụ: quản lý đường dẫn URL hiện tại cho 5 trang (hỗ trợ nút Back/Forward của trình duyệt),
 * kết nối Thanh menu cố định, phần nội dung trang tương ứng và Chân trang.
 */

import { useEffect, useState } from 'react'; // Hook quản lý trạng thái và đồng bộ sự kiện trình duyệt
import { Footer } from './components/Footer'; // Thành phần chân trang dùng chung
import { Navbar } from './components/Navbar'; // Thành phần thanh menu cố định phía trên
import {
  getNavItemByPath,
  normalizePath,
  type PagePath,
} from './data/routes'; // Cấu hình 5 đường dẫn URL hợp lệ
import { HomePage } from './pages/HomePage'; // Trang chủ hoàn chỉnh
import { ChatPage } from './pages/ChatPage'; // Trang Phòng chat AI kết nối Gemini phía máy chủ
import { PrimeLessonPage } from './pages/PrimeLessonPage'; // Trang 1: Bài học C++ về Số nguyên tố
import { CodeExplainerPage } from './pages/CodeExplainerPage'; // Trang 2: Giải thích và sửa lỗi mã C++
import { PracticePage } from './pages/PracticePage'; // Trang 3: Bài tập thực hành C++ & Kiểm tra kiến thức
import { PlaceholderPage } from './pages/PlaceholderPage'; // Trang dự phòng cho các đường dẫn chưa phát triển

// Kiểu dữ liệu gói câu hỏi gửi tự động khi người học bấm "Hỏi AI về đoạn code này" ở trang bài học
interface PendingChatPrompt {
  id: string; // Mã định danh duy nhất giúp chống gửi lặp khi component render lại
  prompt: string; // Nội dung câu hỏi kèm đoạn mã C++ cần gửi cho Sinh viên AI
}

/*
 * Component App là khung chính của ứng dụng React.
 * Tự động đồng bộ giao diện với thanh địa chỉ URL và cập nhật tiêu đề tab trình duyệt.
 */
export default function App() {
  // Đọc đường dẫn URL ban đầu khi người dùng vừa truy cập website (ví dụ: '/' hoặc '/so-nguyen-to')
  const [currentPath, setCurrentPath] = useState<PagePath>(() =>
    normalizePath(window.location.pathname),
  );
  // Lưu tạm câu hỏi chờ gửi tự động sang Phòng chat AI (nếu người học bấm nút hỏi từ trang bài học)
  const [pendingChatPrompt, setPendingChatPrompt] = useState<PendingChatPrompt | null>(null);

  // Lắng nghe nút Quay lại (Back) và Tiến tới (Forward) của trình duyệt để đổi trang tương ứng
  useEffect(() => {
    const handleBrowserNavigation = () => {
      setCurrentPath(normalizePath(window.location.pathname));
    };

    window.addEventListener('popstate', handleBrowserNavigation);
    // Hủy lắng nghe sự kiện khi component không còn sử dụng để tránh rò rỉ bộ nhớ
    return () => window.removeEventListener('popstate', handleBrowserNavigation);
  }, []);

  // Tự động cập nhật tiêu đề tab trình duyệt mỗi khi người dùng chuyển sang trang khác
  useEffect(() => {
    const activePage = getNavItemByPath(currentPath);
    document.title =
      currentPath === '/'
        ? activePage.pageTitle
        : `${activePage.pageTitle} | AI STUDENT`;
  }, [currentPath]);

  /*
   * Hàm chuyển trang nội bộ (SPA Navigation):
   * 1. Cập nhật địa chỉ URL trên trình duyệt bằng pushState để hỗ trợ Back/Forward.
   * 2. Cập nhật state currentPath để React hiển thị trang mới.
   * 3. Cuộn màn hình lên đầu trang mới.
   */
  const handleNavigate = (nextPath: PagePath) => {
    if (nextPath !== currentPath) {
      window.history.pushState({}, '', nextPath); // Ghi đường dẫn mới vào lịch sử trình duyệt
      setCurrentPath(nextPath); // Đổi trang hiển thị
    }
    window.scrollTo({ top: 0, behavior: 'smooth' }); // Đưa người dùng về đầu trang
  };

  /*
   * Hàm xử lý khi người học bấm "Hỏi AI về đoạn code này" dưới một khung mã mẫu:
   * Đóng gói câu hỏi + đoạn mã C++ rồi chuyển thẳng sang Phòng chat AI để tự gửi tiếp vào hội thoại hiện tại.
   */
  const handleAskAiAboutCode = (code: string) => {
    const formattedPrompt = `Giải thích giúp mình đoạn code này:\n\n\`\`\`cpp\n${code.trim()}\n\`\`\``;
    setPendingChatPrompt({
      id: `code-ask-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      prompt: formattedPrompt,
    });
    handleNavigate('/phong-chat-ai');
  };

  // Lấy thông tin trang đang mở để truyền tiêu đề vào PlaceholderPage nếu là trang đang phát triển
  const activeNavItem = getNavItemByPath(currentPath);

  /*
   * Hàm chọn đúng component trang để hiển thị tương ứng với đường dẫn URL hiện tại.
   */
  const renderCurrentPage = () => {
    if (currentPath === '/') {
      return <HomePage onNavigate={handleNavigate} />;
    }
    if (currentPath === '/phong-chat-ai') {
      return (
        <ChatPage
          pendingPrompt={pendingChatPrompt}
          onConsumePendingPrompt={() => setPendingChatPrompt(null)}
        />
      );
    }
    if (currentPath === '/so-nguyen-to') {
      return (
        <PrimeLessonPage
          onNavigate={handleNavigate}
          onAskAiAboutCode={handleAskAiAboutCode}
        />
      );
    }
    if (currentPath === '/giai-thich-code') {
      return <CodeExplainerPage />;
    }
    if (currentPath === '/bai-tap') {
      return <PracticePage />;
    }
    return <PlaceholderPage title={activeNavItem.pageTitle} />;
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      {/* Thanh menu cố định phía trên */}
      <Navbar currentPath={currentPath} onNavigate={handleNavigate} />

      {/* Khu vực nội dung chính (pt-16 để chừa đúng khoảng trống cho thanh menu cố định cao 64px) */}
      <main className="flex-1 pt-16">{renderCurrentPage()}</main>

      {/* Chân trang dùng chung */}
      <Footer />
    </div>
  );
}
