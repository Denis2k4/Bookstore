const jwt = require('jsonwebtoken');//nạp thư viện jsonwebtoken để tạo và xác minh JWT

const asyncHandler = (fn) => {//middleware để xử lý các hàm bất đồng bộ trong Express
    return (req, res, next) => {//trả về một hàm mới nhận vào req, res, next
        fn(req, res, next).catch(next);//gọi hàm ban đầu và bắt lỗi nếu có, chuyển lỗi cho middleware xử lý lỗi tiếp theo
    };
};

//ham token 1 ngay
const createAccessToken = (payload) => {//hàm để tạo token truy cập (ví dụ sử dụng JWT)
    return jwt.sign(payload, process.env.JWT_SECRET, 
        { expiresIn: '1d',
            algorithm: 'HS256'//thuật toán mã hóa-kieu mã hóa
         });
};

//ham token 30 ngay
const createRefreshToken = (payload) => {//hàm để tạo token làm mới
    return jwt.sign(payload, process.env.JWT_SECRET1, {
            expiresIn: '30d',
            algorithm: 'HS256'//thuật toán mã hóa-kieu mã hóa
        });
};


const verifyToken = async (token) => {//hàm để xác minh token
    const decoded = await jwt.verify(token, process.env.JWT_SECRET);//xác minh token sử dụng bí mật từ biến môi trường
    console.log(decoded);//in ra payload đã giải mã để kiểm tra
};

module.exports = {asyncHandler, createAccessToken, createRefreshToken};//xuất middleware để sử dụng trong các tệp khác