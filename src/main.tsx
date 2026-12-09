/*
 * File này là điểm khởi chạy (entry point) của ứng dụng React phía trình duyệt.
 * Nhiệm vụ: tìm thẻ <div id="root"> trong index.html và gắn component gốc App vào đó.
 */

import { StrictMode } from 'react'; // Chế độ kiểm tra nghiêm ngặt giúp phát hiện lỗi sớm khi lập trình
import { createRoot } from 'react-dom/client'; // Hàm khởi tạo cây giao diện React 19
import App from './App.tsx'; // Component gốc của website AI STUDENT
import './index.css'; // Nạp tệp cấu hình CSS toàn cục và Tailwind CSS

// Tìm phần tử gốc trong index.html và hiển thị toàn bộ ứng dụng React
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
