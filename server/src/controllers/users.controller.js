const userModel = require('../models/user.model');// Import mô hình người dùng
const { ConflictRequestError, NotFoundError, AuthFailureError} = require('../core/error.response');// Thêm lớp lỗi ConflictRequestError
const { Created, OK} = require('../core/success.response');// Thêm bcrypt để băm mật khẩu

const bcrypt = require('bcrypt');
const { createAccessToken , createRefreshToken } = require('../auth/checkAuth');

//ham setcookie
function setCookie(res, accessToken, refreshToken){
    res.cookie('accessToken', accessToken, {// Thiết lập cookie accessToken
        httpOnly: false,
        secure: true,
        maxAge: 24 * 60 * 60 * 1000, // 1 day
        sameSite: 'Strict',
    });
    res.cookie('refreshToken', refreshToken, {// Thiết lập cookie refreshToken
        httpOnly: true,
        secure: true,
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
        sameSite: 'Strict',
    });
    res.cookie('logged', 1, {// Thiết lập cookie logged_in
        httpOnly: false,
        secure: true,
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
        sameSite: 'Strict',
    });
}

class UsersController {

    //   Xử lý đăng ký người dùng
    async register(req, res) {
    const { fullName, email, password } = req.body;//   Lấy thông tin từ yêu cầu đăng ký
    const findUser = await userModel.findOne({ email: email });  // Kiểm tra xem email đã tồn tại trong cơ sở dữ liệu chưa
    if (findUser) {
        throw new ConflictRequestError('Email đã tồn tại');//   Ném lỗi nếu email đã tồn tại
    }
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds); // Thay vì lưu password thẳng, băm nó trước khi lưu
    
    console.log(hashedPassword)// In ra mật khẩu đã băm để kiểm tra
    const newUser = await userModel.create({  // Tạo người dùng mới trong cơ sở dữ liệu
        fullName: fullName,
        email: email,
        password: hashedPassword,
    });
    // Tạo token truy cập và token làm mới cho người dùng mới đăng ký
    const accessToken = createAccessToken({id: newUser._id,});// Tạo token truy cập cho người dùng
    const refreshToken = createRefreshToken({id: newUser._id,});// Tạo token làm mới cho người dùng
    
    setCookie(res, accessToken, refreshToken);// cho nguoi dung dang nhap sau dk

    // Trả về phản hồi thành công với thông tin người dùng mới
    return new Created({//   Trả về phản hồi thành công
        message: 'Đăng ký tài khoản thành công',
        metadata: newUser,
    }).send(res);
}
    //   Xử lý đăng nhập người dùng
    async login(req, res) {//   Xử lý đăng nhập người dùng
        const { email, password } = req.body;
        const findUser = await userModel.findOne({ email: email });
        
        if (!findUser) {
            throw new NotFoundError('Tài khoản hoặc mật khẩu không chính xác!');//   Ném lỗi nếu người dùng không tồn tại
        }
        const isMatchPassword = await bcrypt.compare(password, findUser.password);
        
        if(!isMatchPassword) {
            throw new AuthFailureError('Tài khoản hoặc mật khẩu không chính xác!');//   Ném lỗi nếu mật khẩu không đúng
        }

        const accessToken = createAccessToken({id: findUser._id,});// Tạo token truy cập cho người dùng
        const refreshToken = createRefreshToken({id: findUser._id,});// Tạo token làm mới cho người dùng

        setCookie(res, accessToken, refreshToken);// Gọi hàm setCookie để thiết lập cookie trên phản hồi

        return new OK({
            message: 'Đăng nhập thành công',
            metadata: { accessToken, refreshToken },
        }).send(res);
    }   
}

module.exports = new UsersController();