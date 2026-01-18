const express = require('express') //nạp thư viện express
const app = express() //khởi tạo ứng dụng express
const port = 3000 //khai báo cổng chạy server
const bodyParser = require('body-parser'); //nạp thư viện body-parser để phân tích cú pháp của yêu cầu

const connectDB = require('./config/connectDB');//nạp hàm kết nối DB
const routes = require('./routes/index.routes');//nạp hàm định nghĩa routes


app.use(bodyParser.json());//cấu hình body-parser để phân tích cú pháp JSON
app.use(bodyParser.urlencoded({ extended: true }));//cấu hình body-parser để phân tích cú pháp URL-encoded

connectDB();

app.get('/', (req, res) => {//định nghĩa route gốc
    return res.json({//trả về phản hồi JSON
        message: 'ok',//thông điệp
        metadata: { message: 'Ok' },// dữ liệu bổ sung
    });
});

routes(app);


app.use((err, req, res, next) => {//middleware xử lý lỗi
    const statusCode = err.statusCode || 500;// lấy mã trạng thái từ lỗi hoặc mặc định là 500
    console.log(err);// ghi lỗi ra console
    return res.status(statusCode).json({//  trả về phản hồi lỗi dưới dạng JSON
        success: false,
        message: err.message || 'Lỗi server',
    });
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)//khởi động server và lắng nghe trên cổng đã chỉ định
})
