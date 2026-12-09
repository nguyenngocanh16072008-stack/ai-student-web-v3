/*
 * File này xây dựng thanh điều hướng (Navbar) cố định phía trên cùng của website.
 * Nhiệm vụ: hiển thị logo chữ "AI STUDENT" bên trái, đúng 5 mục trang trên máy tính
 * và tự động thu gọn thành nút ☰ (Menu) trên màn hình điện thoại.
 */

import { useState } from 'react'; // Hook quản lý trạng thái đóng/mở menu trên điện thoại
import { Menu, X } from 'lucide-react'; // Biểu tượng nút ☰ mở menu và nút × đóng menu
import { NAV_ITEMS, type PagePath } from '../data/routes'; // Danh sách 5 trang và kiểu đường dẫn

// Khai báo các thuộc tính (props) mà Navbar nhận từ thành phần gốc App
interface NavbarProps {
  currentPath: PagePath; // Đường dẫn trang đang mở để đánh dấu mục đang chọn
  onNavigate: (path: PagePath) => void; // Hàm xử lý chuyển trang khi người dùng bấm vào liên kết
}

/*
 * Component Navbar hiển thị thanh menu cố định ở đầu trang.
 * Hỗ trợ đầy đủ cả chuột, bàn phím (accessibility) và cảm ứng trên điện thoại.
 */
export function Navbar({ currentPath, onNavigate }: NavbarProps) {
  // Trạng thái lưu việc menu điện thoại đang mở (true) hay đang đóng (false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  // Trạng thái theo dõi lỗi tải ảnh logo để luôn giữ tên thương hiệu sạch sẽ
  const [hasLogoError, setHasLogoError] = useState(false);

  /*
   * Hàm xử lý khi người dùng bấm vào logo hoặc một mục trên thanh menu.
   * Ngăn trình duyệt tải lại toàn bộ trang web, chuyển sang trang đích và đóng menu điện thoại.
   */
  const handleLinkClick = (event: React.MouseEvent<HTMLAnchorElement>, targetPath: PagePath) => {
    event.preventDefault(); // Chặn hành vi tải lại trang mặc định của thẻ <a>
    onNavigate(targetPath); // Cập nhật URL và hiển thị trang mới
    setIsMobileMenuOpen(false); // Đóng danh sách menu điện thoại sau khi chọn xong
  };

  return (
    // Thanh header cố định trên cùng (fixed top-0), chiều cao 64px (h-16) gọn gàng trên cả desktop & mobile
    <header className="fixed inset-x-0 top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Bên trái thanh menu: Logo hình ảnh kết hợp tên "AI STUDENT" bấm vào sẽ quay về Trang chủ */}
        <a
          href="/"
          onClick={(event) => handleLinkClick(event, '/')}
          className="inline-flex items-center gap-2.5 font-[var(--font-display)] text-lg font-bold tracking-tight text-blue-700 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-blue-800 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 rounded-sm"
        >
          {!hasLogoError && (
            <img
              src="/logo.png"
              alt="Logo AI STUDENT"
              referrerPolicy="no-referrer"
              onError={() => setHasLogoError(true)}
              className="h-10 w-10 shrink-0 rounded-md object-contain"
            />
          )}
          <span>AI STUDENT</span>
        </a>

        {/* Danh sách ĐÚNG 5 mục điều hướng hiển thị một hàng gọn gàng trên màn hình máy tính (lg trở lên) */}
        <nav aria-label="Điều hướng chính" className="hidden lg:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const isActive = currentPath === item.path; // Kiểm tra mục này có phải trang đang xem không

            return (
              <a
                key={item.path}
                href={item.path}
                onClick={(event) => handleLinkClick(event, item.path)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-2 text-sm whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 rounded-sm ${
                  isActive
                    ? 'font-semibold text-blue-700'
                    : 'font-medium text-slate-600 hover:text-blue-700'
                }`}
              >
                {item.label}
                {/* Đường gạch chân mảnh màu xanh dương cho biết trang đang mở */}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[17px] h-0.5 bg-blue-700"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Nút ☰ hiển thị trên điện thoại và máy tính bảng nhỏ để bật/tắt menu xổ xuống */}
        <button
          type="button"
          onClick={() => setIsMobileMenuOpen((prev) => !prev)}
          aria-expanded={isMobileMenuOpen}
          aria-controls="mobile-navigation-menu"
          aria-label={isMobileMenuOpen ? 'Đóng menu điều hướng' : 'Mở menu điều hướng'}
          className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition-colors duration-150 hover:bg-slate-100 hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 lg:hidden"
        >
          {isMobileMenuOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Bảng menu xổ xuống trên điện thoại (chỉ hiển thị khi isMobileMenuOpen là true) */}
      {isMobileMenuOpen && (
        <nav
          id="mobile-navigation-menu"
          aria-label="Điều hướng trên điện thoại"
          className="border-t border-slate-200 bg-white px-4 py-3 shadow-sm lg:hidden"
        >
          <ul className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = currentPath === item.path; // Kiểm tra trang đang mở

              return (
                <li key={item.path}>
                  <a
                    href={item.path}
                    onClick={(event) => handleLinkClick(event, item.path)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex min-h-11 items-center rounded-lg px-3 py-2.5 text-sm transition-colors duration-150 ${
                      isActive
                        ? 'bg-blue-50 font-semibold text-blue-700'
                        : 'font-medium text-slate-700 hover:bg-slate-50 hover:text-blue-700'
                    }`}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
}
