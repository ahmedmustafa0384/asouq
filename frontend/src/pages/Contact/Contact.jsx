import "./Contact.css";

export default function Contact() {
  return (
    <div className="contact-container">
      <h1 className="contact-title">تواصل معنا</h1>
      <p className="contact-text">
        يمكن مراسلتنا من كل أنحاء العالم على البريد الإلكتروني:
        <a href="mailto:info@a-souq.com">info@a-souq.com</a>
      </p>
      <p className="contact-text">
        سوف يتم الرد و أرسال بيانات التواصل و طرقه من خلال وكلاءنا حسب بلدك على
        بريدك الالكترونى برجاء توضيحه و شكرا
      </p>
      <a href="mailto:info@a-souq.com" className="contact-btn">
        أرسل رسالة الآن
      </a>
    </div>
  );
}