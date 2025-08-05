import net from 'net';
import iconv from 'iconv-lite';

const PRINTER_IP   = '192.168.0.100';
const PRINTER_PORT = 9100;

// Các byte lệnh ESC/POS
const ESC         = 0x1B;
const GS          = 0x1D;

const INIT_PRINTER    = Buffer.from([ESC, 0x40]);       // ESC @
const BOLD_ON         = Buffer.from([ESC, 0x45, 1]);    // ESC E 1
const BOLD_OFF        = Buffer.from([ESC, 0x45, 0]);    // ESC E 0
const ALIGN_CENTER    = Buffer.from([ESC, 0x61, 1]);    // ESC a 1
const ALIGN_LEFT      = Buffer.from([ESC, 0x61, 0]);    // ESC a 0
const CUT_PAPER_FULL  = Buffer.from([GS, 0x56, 0x00]);  // GS V 0

// Nội dung in tiếng Việt (encode sang CP1258 nếu máy in hỗ trợ)
const content = `
CỬA HÀNG ABC
--------------------------
HÓA ĐƠN BÁN LẺ
`;
// Nếu máy in hỗ trợ CP1258, dùng:
// const textBuf = iconv.encode(content, 'cp1258');
// Ngược lại, nếu firmware hỗ trợ UTF-8, bạn có thể:
// const textBuf = Buffer.from(content, 'utf8');
const textBuf = iconv.encode(content, 'cp1258');

const client = net.createConnection({ host: PRINTER_IP, port: PRINTER_PORT }, () => {
  // 1. Khởi động
  client.write(INIT_PRINTER);

  // 2. Canh giữa và in đậm tiêu đề
  client.write(ALIGN_CENTER);
  client.write(BOLD_ON);
  client.write(textBuf);
  client.write(BOLD_OFF);

  // 3. Canh trái để in phần chi tiết
  client.write(ALIGN_LEFT);
  client.write(iconv.encode('Sản phẩm : Xà phòng\n', 'cp1258'));
  client.write(iconv.encode('Số lượng : 2\n', 'cp1258'));
  client.write(iconv.encode('Tổng tiền : 50,000đ\n', 'cp1258'));

  // 4. Feed thêm vài dòng
  client.write(Buffer.from('\n\n'));

  // 5. Cắt giấy
  client.write(CUT_PAPER_FULL);

  // 6. Đóng kết nối
  client.end();
});
