/*
 * File này xây dựng thành phần ảnh đại diện (Avatar) cho nhân vật "Sinh viên AI".
 * Nhiệm vụ: hiển thị ảnh minh họa 2D sinh viên CNTT trẻ trung với khung cắt chân dung gọn gàng,
 * kèm phương án dự phòng bằng chữ viết tắt nếu ảnh không tải được.
 */

import { useState } from 'react'; // Hook theo dõi trạng thái lỗi tải ảnh để chuyển sang dự phòng

// Đường dẫn ảnh đại diện chính thức của Sinh viên AI trong thư mục public
const AVATAR_IMAGE_SRC = '/avatar.png';

// Khai báo các thuộc tính (props) mà component StudentAvatar nhận vào
interface StudentAvatarProps {
  size?: 'sm' | 'lg'; // 'sm' dùng bên cạnh tin nhắn AI, 'lg' dùng trong thẻ nhân vật bên trái
}

/*
 * Component StudentAvatar hiển thị ảnh đại diện tròn của Sinh viên AI.
 * Luôn đảm bảo không bao giờ xuất hiện khung ảnh vỡ nhờ cơ chế dự phòng onError.
 */
export function StudentAvatar({ size = 'lg' }: StudentAvatarProps) {
  // Lưu trạng thái nếu ảnh gặp lỗi khi tải
  const [hasImageError, setHasImageError] = useState(false);

  // Chọn kích thước khung tròn phù hợp với vị trí hiển thị
  const containerClasses =
    size === 'lg'
      ? 'h-20 w-20 ring-2 ring-blue-100'
      : 'h-9 w-9 ring-1 ring-slate-200';

  // Nếu ảnh không tải được, hiển thị khung tròn nền xanh học thuật với ký tự SV
  if (hasImageError) {
    return (
      <div
        aria-label="Ảnh đại diện Sinh viên AI"
        className={`flex shrink-0 items-center justify-center rounded-full bg-blue-700 font-[var(--font-display)] font-bold text-white ${containerClasses} ${
          size === 'lg' ? 'text-xl' : 'text-xs'
        }`}
      >
        SV
      </div>
    );
  }

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-full bg-blue-50 ${containerClasses}`}
    >
      {/* Căn chỉnh khung chân dung gọn gàng, giữ trọn khuôn mặt và trang phục của Sinh viên AI */}
      <img
        src={AVATAR_IMAGE_SRC}
        alt="Ảnh đại diện Sinh viên AI – Gia sư C++ khóa trên"
        referrerPolicy="no-referrer"
        onError={() => setHasImageError(true)}
        className="h-full w-full object-cover object-top"
      />
    </div>
  );
}
