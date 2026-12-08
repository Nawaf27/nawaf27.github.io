// 🎧 هنا تضيف صوتياتك — نوعين:
//
// (أ) ملف صوت عندك:
//    1) حط الملف في مجلد audio  (mp3 أو m4a)
//    2) حط صورة الغلاف في مجلد audio/covers (مربعة أفضل)
//    {
//      id: "labid",
//      title: "معلقة لبيد",
//      subtitle: "لبيد بن ربيعة",
//      cover: "audio/covers/labid.jpg",   // أو "" لغلاف ملوّن تلقائي
//      src: "audio/labid.mp3",
//    },
//
// (ب) من يوتيوب: حط كود الفيديو (اللي بعد youtu.be/ في الرابط)
//    {
//      id: "my-video",
//      title: "العنوان",
//      subtitle: "اسم القناة أو الشاعر",
//      cover: "",                // فاضي = صورة الفيديو من يوتيوب
//      youtube: "uDdvMamjFeM",
//    },
//    ⚠️ يوتيوب ما يشتغل إذا فتحت index.html مباشرة — افتح المدونة من start.bat

const AUDIOS = [
  {
    id: "kull-alhawadith",
    title: "كل الحوادث مبداها من النظر",
    subtitle: "شعر",
    cover: "audio/covers/kull-alhawadith.jpg",
    src: "audio/kull-alhawadith.mp3",
  },
];
