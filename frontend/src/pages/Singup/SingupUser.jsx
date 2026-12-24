import { useState } from "react";
import Style from "../Login/Login.module.css";
import { Link, useNavigate } from "react-router-dom";
import axiosConfige from "../../Config/axiosConfige";

export default function SingupUser() {
  const navigate = useNavigate();
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const handelSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!user.name.trim() || !user.email.trim() || !user.password || !user.confirmPassword) {
      setError("جميع الحقول مطلوبة");
      return;
    }

    if (user.password !== user.confirmPassword) {
      setError("كلمة المرور غير متطابقة");
      return;
    }

    if (user.password.length < 6) {
      setError("كلمة المرور يجب أن تكون 6 أحرف على الأقل");
      return;
    }

    try {
      setLoading(true);
      const res = await axiosConfige.post("/auth/user/register", {
        name: user.name,
        email: user.email,
        password: user.password,
      });
      setLoading(false);
      setError(null);
      navigate("/login/user");
    } catch (err) {
      setLoading(false);
      setError(err.response?.data?.message || "حدث خطأ أثناء التسجيل");
    }
  };

  return (
    <div className={Style.container}>
      <div className={Style.formContainer}>
        <h1>إنشاء حساب مستخدم</h1>
        <p>{error && error}</p>
        <form onSubmit={handelSubmit}>
          <label htmlFor="name">الاسم</label>
          <input
            type="text"
            id="name"
            onChange={(e) => setUser({ ...user, name: e.target.value })}
            placeholder="الاسم الكامل"
            required
          />
          <label htmlFor="email">البريد الإلكتروني</label>
          <input
            type="email"
            id="email"
            onChange={(e) => setUser({ ...user, email: e.target.value })}
            placeholder="البريد الإلكتروني"
            required
          />
          <label htmlFor="password">كلمة السر</label>
          <input
            type="password"
            id="password"
            onChange={(e) => setUser({ ...user, password: e.target.value })}
            placeholder="كلمة المرور"
            required
          />
          <label htmlFor="confirmPassword">إعادة كتابة كلمة السر</label>
          <input
            type="password"
            id="confirmPassword"
            onChange={(e) => setUser({ ...user, confirmPassword: e.target.value })}
            placeholder="إعادة كتابة كلمة المرور"
            required
          />
          <button type="submit" className={Style.submitBtn}>
            {loading ? "جاري التسجيل ..." : "تسجيل"}
          </button>
        </form>
        <Link to={"/login/user"}>
          {" "}
          <p>لديك حساب بالفعل؟ تسجيل الدخول</p>
        </Link>
      </div>
    </div>
  );
}