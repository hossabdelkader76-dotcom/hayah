import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { Languages, Moon, Sun } from "lucide-react";

type Language = "ar" | "en";
type Theme = "light" | "dark";

const english: Record<string, string> = {
  "التأمين الطبي": "Medical insurance",
  "التأمين الطبي وشركاته": "Medical insurance companies",
  "لا توجد شركات تأمين بعد.": "No insurance companies yet.",
  "تم حفظ التأمين الطبي.": "Medical insurance saved.",
  "تعذر حفظ التأمين الطبي.": "Couldn't save medical insurance.",
  "تم حذف التأمين الطبي.": "Medical insurance removed.",
  "تعذر حذف التأمين الطبي.": "Couldn't remove medical insurance.",
  "التأمين الطبي غير مفعّل بعد. تواصلي مع إدارة القسم.": "Medical insurance is not enabled yet. Please contact department management.",
  "خصم": "Discount",
  "الخصم بيطبق تلقائياً على أسعار الخدمات والفواتير حسب شركتك، ونسبة بعض الخدمات ممكن تختلف.": "The discount applies automatically to service prices and bills based on your company; some services may have a different rate.",
  "عندك تأمين طبي؟ اختاري الشركة وهنطبق الخصم تلقائياً على أسعار الخدمات والفواتير.": "Have medical insurance? Choose your company and we'll apply the discount automatically to service prices and bills.",
  "يرجى اختيار شركة التأمين.": "Please choose the insurance company.",
  "شركة التأمين": "Insurance company",
  "اسم الخطة (اختياري)": "Plan name (optional)",
  "رقم العضوية (اختياري)": "Member number (optional)",
  "ساري حتى": "Valid until",
  "حفظ التأمين": "Save insurance",
  "حذف التأمين": "Remove insurance",
  "تم حفظ شركة التأمين.": "Insurance company saved.",
  "تعذر حفظ شركة التأمين.": "Couldn't save the insurance company.",
  "تم حذف شركة التأمين.": "Insurance company deleted.",
  "تعذر حذف شركة التأمين.": "Couldn't delete the insurance company.",
  "خصم افتراضي %": "Default discount %",
  "مفعّلة": "Active",
  "غير مفعّلة": "Inactive",
  "تم حفظ خصم الخدمة.": "Service discount saved.",
  "تعذر حفظ خصم الخدمة.": "Couldn't save the service discount.",
  "خصم %": "Discount %",
  "تمت إضافة شركة التأمين.": "Insurance company added.",
  "تعذر إضافة شركة التأمين.": "Couldn't add the insurance company.",
  "أضيفي شركات التأمين المتعاقد معها ونسبة الخصم لكل شركة، وخصم خاص لأي خدمة لو مختلف. الخصم بيطبق تلقائياً على حجز وفواتير المريضة اللي مسجلة تأمينها.": "Add contracted insurance companies and each company's discount rate, plus a special discount for any service that differs. The discount applies automatically to bookings and bills of a patient who saved her insurance.",
  "اسم الشركة": "Company name",
  "إضافة شركة تأمين": "Add insurance company",
  "خصم خاص لكل خدمة": "Special discount per service",
  "سيبي الخانة فاضية عشان الخدمة تاخد الخصم الافتراضي للشركة.": "Leave the field empty so the service uses the company's default discount.",
  "خصم التأمين": "Insurance discount",
  "السعر الأصلي": "Original price",
  "المبلغ النهائي": "Final amount",
  "احجزي موعدك، تابعي حملك أسبوعاً بأسبوع، واحتفظي بأشعتك وتقاريرك في مكان آمن — بخصوصية كاملة وبدون انتظار.": "Book your appointment, follow your pregnancy week by week, and keep your scans and reports in one safe place — fully private, no waiting.",
  "القسم تحت إدارة د. أشرقت · د. محمد حسام · د. يوسف نبيل": "Department under the management of Dr. Ashraqat · Dr. Mohamed Hossam · Dr. Youssef Nabeel",
  "أم حامل تحتضن بطنها — رسم توضيحي": "Pregnant mother cradling her belly — illustration",
  "رعايتنا لكِ": "Our care for you",
  "متابعة الحمل والولادة": "Pregnancy & birth care",
  "متابعة أسبوع بأسبوع، سونار، وخطة ولادة واضحة من أول زيارة لحد ما تشوفي مولودك.": "Week-by-week follow-up, ultrasound, and a clear birth plan from your first visit until you meet your baby.",
  "أمراض النساء": "Gynecology",
  "كشف وعلاج اضطرابات الدورة، الأورام الليفية، بطانة الرحم المهاجرة، والالتهابات.": "Diagnosis and treatment of cycle disorders, fibroids, endometriosis, and infections.",
  "الحقن المجهري والعقم": "IVF & infertility",
  "تقييم كامل لأسباب تأخر الحمل وخطة علاج مناسبة لحالتك خطوة بخطوة.": "A full assessment of delayed pregnancy causes and a treatment plan suited to you, step by step.",
  "الفحص الدوري والوقاية": "Screening & prevention",
  "مسحة عنق الرحم، فحص الثدي، ومتابعة ما بعد الولادة وانقطاع الطمث.": "Cervical screening, breast checks, and postnatal and menopause follow-up.",
  "إزاي تبدئي؟": "How to start",
  "أنشئي حسابك": "Create your account",
  "حساب مريضة في أقل من دقيقة برقم هاتفك وبريدك الإلكتروني.": "A patient account in under a minute with your phone and email.",
  "احجزي موعدك": "Book your appointment",
  "اختاري الطبيب والخدمة والوقت المناسب، والسعر واضح قبل الحجز.": "Choose the doctor, service and time that suit you — price clear before booking.",
  "تابعي ملفك": "Follow your file",
  "مواعيدك وأشعتك وتحاليلك وفواتيرك محفوظة في صفحتك الخاصة.": "Your appointments, scans, labs and bills kept in your private page.",
  "خدماتنا وأسعارها": "Our services & prices",
  "أسعار واضحة من البداية. السعر النهائي يتأكد معكِ قبل أي إجراء.": "Clear prices from the start. The final price is confirmed with you before any procedure.",
  "ليس لديكِ حساب بعد؟": "No account yet?",
  "أنشئي حساب مريضة": "Create a patient account",
  "لديكِ حساب بالفعل؟": "Already have an account?",
  "حساب المريضة: احجزي مواعيدك وتابعي ملفك من مكان واحد.": "Patient account: book appointments and follow your file in one place.",
  "حسابات الأطباء والتمريض ينشئها الأدمن مباشرة، ويقومون بتسجيل الدخول فقط.": "Doctor and nurse accounts are created by the admin; they only sign in.",
  "شارع الجامعة، بجوار المستشفى الجامعي، القاهرة": "University Street, next to the University Hospital, Cairo",
  "الاتجاهات": "Directions",
  "السبت – الخميس: 9 صباحاً – 9 مساءً": "Saturday – Thursday: 9 AM – 9 PM",
  "طوارئ الولادة: على مدار 24 ساعة": "Birth emergencies: 24 hours",
  "الإسعاف": "Ambulance",
  "رسالتك من النموذج تصل إلى إدارة القسم، ونرد خلال يوم عمل واحد.": "Your form message reaches department management; we reply within one working day.",
  "إضافة طبيب أو تمريض": "Add a doctor or nurse",
  "الأطباء والتمريض لا ينشئون حسابات بأنفسهم. أنشئ الحساب هنا وسلّم بيانات الدخول لصاحبه، أو أرسل له دعوة بالبريد ليضع كلمة مروره بنفسه.": "Doctors and nurses do not create their own accounts. Create the account here and hand over the sign-in details, or email an invite so they set their own password.",
  "تمريض": "Nurse",
  "طريقة التسليم": "Delivery method",
  "كلمة مرور مؤقتة أسلّمها بنفسي": "Temporary password I hand over",
  "دعوة بالبريد الإلكتروني": "Email invite",
  "تم إنشاء الحساب.": "Account created.",
  "تم إنشاء الحساب بنجاح.": "Account created successfully.",
  "كلمة المرور المؤقتة": "Temporary password",
  "سلّمها لصاحب الحساب مرة واحدة واطلب منه تغييرها بعد أول دخول. لن تظهر هنا مرة أخرى.": "Hand it to the account owner once and ask them to change it after first sign-in. It will not be shown again.",
  "نسخ بيانات الدخول": "Copy sign-in details",
  "تم إرسال دعوة بالبريد ليضع كلمة مروره بنفسه.": "An email invite was sent so they can set their own password.",
  "أهلاً بكِ في حياة": "Welcome to Hayah",
  "دي جولة سريعة من دقيقة واحدة تعرّفك على أهم أقسام صفحتك. تقدري تتخطيها في أي وقت.": "A one-minute tour of the main parts of your page. You can skip it any time.",
  "احجزي موعدك من هنا": "Book your appointment here",
  "اختاري الطبيب والخدمة واليوم والوقت المناسب، وهيظهر تأكيد الحجز على طول.": "Choose the doctor, service, day and time; booking confirmation appears right away.",
  "مواعيدك كلها هنا": "All your appointments here",
  "كل مواعيدك القادمة والسابقة بتظهر في الجدول ده بالتاريخ والوقت والطبيب.": "Upcoming and past appointments appear in this table with date, time and doctor.",
  "أشعتك وتحاليلك": "Your scans & labs",
  "ارفعي صور السونار والتحاليل والتقارير هنا، وهتفضل خاصة بيكِ وبالفريق الطبي فقط.": "Upload ultrasound images, labs and reports here; they stay private to you and the medical team.",
  "أسعار الخدمات": "Service prices",
  "قائمة أسعار الكشف والسونار والخدمات واضحة هنا قبل ما تحجزي، من غير مفاجآت.": "Consultation, ultrasound and service prices are clear here before you book — no surprises.",
  "كده خلصنا": "That's it",
  "لو احتجتِ أي مساعدة، صفحة «تواصل معنا» فيها أرقام القسم ونموذج مراسلة. بالتوفيق وصحتك أهم حاجة عندنا.": "For help, the Contact page has department numbers and a message form. Wishing you good health.",
  "تخطي": "Skip",
  "السابق": "Back",
  "التالي": "Next",
  "ابدئي": "Start",
  "المستخدمون والصلاحيات": "Users & roles",
  "اختاري الدور المناسب لكل مستخدم. الأطباء والتمريض يحتاجون موافقتك هنا.": "Choose the right role for each user. Doctors and nurses need your approval here.",
  "تم تحديث الدور.": "Role updated.",
  "تعذر تحديث الدور.": "Couldn't update the role.",
  "حسابك": "You",
  "الدور": "Role",
  "لا توجد بيانات.": "No data.",
  "رسم توضيحي": "Illustration",
  "رعاية تبدأ من الحياة": "Care that begins with life",
  "سونار 3D و4D": "3D & 4D ultrasound",
  "سونار تشوهات ومتابعة نمو الجنين، وصور 4D تشوفي بيها ملامح البيبي.": "Anomaly and growth scans, plus 4D images of your baby's features.",
  "الحمل الخطر والعناية بعد الولادة": "High-risk pregnancy & postnatal care",
  "متابعة خاصة للضغط والسكري والحمل الخطر، ودعم كامل بعد الولادة والرضاعة.": "Special follow-up for blood pressure, diabetes and high-risk pregnancy, with full postnatal and breastfeeding support.",
  "راسلينا على واتساب": "Message us on WhatsApp",
  "مقالات المكتبة": "Library articles",
  "ابدئي الآن": "Get started",
  "تصفحي المكتبة التوعوية": "Browse the awareness library",
  "لكل دور مساحته الخاصة": "A dedicated space for every role",
  "معاينة توضيحية": "Illustrative preview",
  "الإيرادات والمتبقي": "Revenue vs. outstanding",
  "المدفوع": "Paid",
  "عدد الحالات لكل طبيب": "Cases per doctor",
  "المرضى حسب الحالة": "Patients by status",
  "ابحثي عن مريضة بالاسم أو الطبيب": "Search patients by name or doctor",
  "لا توجد نتائج مطابقة.": "No matching results.",
  "تواصلي معنا": "Contact us",
  "تواصل معنا": "Contact",
  "لديكِ سؤال أو استفسار؟ اكتبي لنا وسيرد عليكِ فريق القسم.": "Have a question or request? Write to us and the department team will reply.",
  "رسالتك": "Your message",
  "إرسال الرسالة": "Send message",
  "جاري الإرسال...": "Sending...",
  "تم إرسال رسالتك. شكراً لتواصلك!": "Your message was sent. Thank you for reaching out!",
  "تعذر إرسال الرسالة. حاولي مرة أخرى.": "Couldn't send the message. Please try again.",
  "أدخلي البريد الإلكتروني أو رقم الهاتف ليتمكن الفريق من الرد.": "Enter an email or phone number so the team can reply.",
  "الاسم قصير جداً": "Name is too short",
  "الرسالة قصيرة جداً": "Message is too short",
  "إرسال رسالة أخرى": "Send another message",
  "رسائل التواصل": "Contact messages",
  "لا توجد رسائل بعد.": "No messages yet.",
  "رسائل جديدة": "New messages",
  "وضع علامة تمت المعالجة": "Mark as handled",
  "إعادة فتح": "Reopen",
  "تعذر الحفظ.": "Couldn't save.",
  "الأشعة والتحاليل": "Scans & documents",
  "اسحبي الملف هنا أو اضغطي للاختيار": "Drag a file here or click to choose",
  "صور PNG/JPG/WebP أو PDF حتى 10 ميجابايت": "PNG/JPG/WebP images or PDF up to 10 MB",
  "نوع الملف": "File type",
  "أشعة / سونار": "Imaging / ultrasound",
  "تحليل": "Lab test",
  "تقرير": "Report",
  "عرض": "View",
  "جاري الرفع...": "Uploading...",
  "تم رفع الملف.": "File uploaded.",
  "نوع الملف غير مدعوم.": "Unsupported file type.",
  "الملف أكبر من 10 ميجابايت.": "File is larger than 10 MB.",
  "تعذر رفع الملف.": "Upload failed.",
  "لا توجد ملفات بعد.": "No files yet.",
  "تم حذف الملف.": "File deleted.",
  "تعذر فتح الملف.": "Couldn't open the file.",
  "تعذر الحذف.": "Couldn't delete.",
  "رحلة الحمل أسبوعاً بأسبوع": "Your pregnancy journey, week by week",
  "تابعي تطوّر طفلك وما يحدث لكِ في كل مرحلة، وخطوتك التالية في المتابعة.": "Follow your baby's development, what is happening for you at each stage, and your next step in care.",
  "طفلك الآن بحجم": "Your baby is about the size of",
  "حرّكي المؤشر لاستعراض الأسابيع": "Move the slider to explore the weeks",
  "طفلك": "Baby",
  "أنتِ": "You",
  "خطوتك التالية": "Your next step",
  "حبة توت صغيرة": "a small berry",
  "حبة ليمون صغيرة": "a small lemon",
  "تفاحة": "an apple",
  "ثمرة أفوكادو": "an avocado",
  "موزة": "a banana",
  "رأس قرنبيط": "a cauliflower",
  "باذنجانة": "an aubergine",
  "جوزة هند": "a coconut",
  "بطيخة صغيرة": "a small watermelon",
  "القلب يبدأ في النبض والأعضاء الأساسية تتكوّن.": "The heart starts beating and the main organs are forming.",
  "قد تشعرين بغثيان وتعب وحساسية للروائح.": "You may feel nausea, tiredness and sensitivity to smells.",
  "احجزي أول زيارة متابعة وابدئي حمض الفوليك.": "Book your first follow-up visit and start folic acid.",
  "الأصابع والأطراف تتشكّل ويتحرك الجنين حركات صغيرة.": "Fingers and limbs are forming and the baby makes small movements.",
  "الغثيان قد يزيد، ويفضّل وجبات صغيرة متكررة.": "Nausea may increase; small frequent meals can help.",
  "سونار وفحوصات الثلث الأول حسب خطة طبيبك.": "First-trimester ultrasound and tests as your doctor advises.",
  "الملامح توضح أكثر ويبدأ الجنين في البلع والحركة.": "Features become clearer and the baby starts swallowing and moving.",
  "الطاقة تتحسّن غالباً ويقل الغثيان تدريجياً.": "Energy often improves and nausea gradually eases.",
  "متابعة دورية وفحوصات الثلث الثاني.": "Regular follow-up and second-trimester tests.",
  "السمع يتطوّر والعضلات والعظام تقوى.": "Hearing is developing and muscles and bones are strengthening.",
  "قد تبدئين الإحساس بحركات خفيفة تشبه الرفرفة.": "You may start feeling light fluttering movements.",
  "سونار تفصيلي في منتصف الحمل حسب الموعد.": "A detailed mid-pregnancy ultrasound at your scheduled visit.",
  "الجلد يتكوّن والجنين يستجيب للأصوات حوله.": "Skin is forming and the baby responds to sounds around you.",
  "البطن يظهر بوضوح وقد تشعرين بشدّ في الظهر.": "Your bump shows clearly and your back may feel strained.",
  "فحص سكّر الحمل ومتابعة ضغط الدم.": "Gestational diabetes screening and blood-pressure checks.",
  "العينان تبدآن في التفتّح والرئتان تتطوّران.": "The eyes begin to open and the lungs are developing.",
  "الحركات تصبح أوضح، وانتبهي لآلام الظهر والتورّم.": "Movements feel clearer; watch for back pain and swelling.",
  "متابعة نمو الجنين وفحوصات الدم المطلوبة.": "Growth follow-up and the blood tests you need.",
  "العينان تفتحان ويزداد الوزن بسرعة.": "Eyes open and weight gain speeds up.",
  "النوم قد يصبح أصعب وقد تشعرين بضيق نفس خفيف.": "Harder sleep and mild breathlessness.",
  "زيارات كل أسبوعين، ولاحظي حركة الجنين كل يوم.": "Visits every 2 weeks; notice movements every day.",
  "الجهاز العصبي والرئتان يواصلان النضج.": "The nervous system and lungs keep maturing.",
  "ضغط أكبر على الحوض والمثانة مع نمو الجنين.": "More pressure on the pelvis and bladder as the baby grows.",
  "ناقشي خطة الولادة وعلامات بدء المخاض.": "Discuss your birth plan and the signs of labour.",
  "الجنين يستعد للولادة وينزل أكثر في الحوض.": "The baby prepares for birth and settles lower in the pelvis.",
  "انقباضات متقطعة وتعب، وراحة قدر الإمكان.": "On-and-off contractions and tiredness; rest as much as you can.",
  "متابعة أسبوعية حتى الولادة، وتوجّهي للطوارئ مع أي علامة مقلقة.": "Weekly follow-up until birth, and seek emergency care for any worrying sign.",
  "الثلث الأول": "First trimester",
  "الثلث الثاني": "Second trimester",
  "الثلث الثالث": "Third trimester",
  "أسابيع متبقية": "weeks left",
  "لا توجد بيانات حمل": "No pregnancy data",
  "المهام المنجزة": "Completed tasks",
  "المتبقية": "Pending",
  "تحتاج متابعة": "Needs follow-up",
  "تعذر حفظ المهمة.": "Couldn't save the task.",
  "ابحثي عن مريضة": "Search patients",
  "مواعيد قادمة": "Upcoming appointments",
  "إلغاء الموعد": "Cancel appointment",
  "ظرف طارئ للطبيب": "Doctor emergency",
  "العيادة مغلقة": "Clinic closed",
  "ظرف شخصي": "Personal circumstance",
  "سبب آخر": "Other reason",
  "سبب الإلغاء": "Cancellation reason",
  "تفاصيل إضافية (اختياري)": "Additional details (optional)",
  "سيتم إلغاء هذا الموعد وسيظهر سبب الإلغاء للمريضة في صفحتها، وسيصبح الوقت متاحاً للحجز من جديد.": "This appointment will be cancelled, the reason will appear on the patient's page, and the time slot becomes available for booking again.",
  "اكتب سبب الإلغاء.": "Please write the cancellation reason.",
  "تم إلغاء الموعد.": "Appointment cancelled.",
  "تعذر إلغاء الموعد.": "Could not cancel the appointment.",
  "تأكيد الإلغاء": "Confirm cancellation",
  "جاري الإلغاء...": "Cancelling...",
  "رجوع": "Back",
  "ملغي": "Cancelled",
  "مؤكد": "Confirmed",
  "السبب": "Reason",
  "الحالة": "Status",
  "احجزي من جديد": "Book again",
  "الأدمن": "Admin",
  "الدكتور": "Doctor",
  "التمريض": "Nursing",
  "قسم النساء والتوليد": "Obstetrics & Gynecology",
  "حياة": "HAYAH",
  "رعاية متكاملة لصحة المرأة": "Women's Health & Gynecology",
  "حياة — رعاية متكاملة لصحة المرأة": "HAYAH — Women's Health & Gynecology",
  "لوحة الأدمن": "Admin dashboard",
  "نظرة شاملة على القسم": "Department overview",
  "الأطباء": "Doctors",
  "إجمالي الفواتير": "Total bills",
  "مستحق غير مدفوع": "Outstanding balance",
  "الأطباء وعدد الحالات": "Doctors and case totals",
  "الاسم": "Name",
  "التخصص": "Specialty",
  "التخصص (اختياري)": "Specialty (optional)",
  "التخصص بالإنجليزية (اختياري)": "Specialty in English (optional)",
  "تعديل التخصص": "Edit specialty",
  "حفظ التخصص": "Save specialty",
  "تم حفظ التخصص.": "Specialty saved.",
  "تعذر حفظ التخصص.": "Could not save specialty.",
  "اكتب تخصصك كما تريد ظهوره للمريضات، ويمكنك كتابته بالإنجليزية أيضاً.": "Write your specialty as you want patients to see it; you can add it in English too.",
  "الخبرة": "Experience",
  "إجمالي الحالات": "Total cases",
  "ولادات": "Deliveries",
  "عمليات": "Surgeries",
  "المواعيد": "Appointments",
  "مواعيد": "Appointments",
  "الهاتف": "Phone",
  "قائمة الأسعار": "Price list",
  "الخدمات والأسعار": "Services & prices",
  "عدّلي سعر أي خدمة وفعّليها أو وقّفيها. التغيير بيظهر في الصفحة الرئيسية والحجز على طول.": "Edit any service price and switch it on or off. Changes show on the homepage and in booking right away.",
  "متاحة": "Available",
  "غير متاحة حالياً": "Currently unavailable",
  "تم حفظ الخدمة.": "Service saved.",
  "تعذر حفظ الخدمة.": "Could not save the service.",
  "السعر لازم يكون رقم صفر أو أكبر.": "Price must be a number, zero or more.",
  "الخدمة": "Service",
  "السعر": "Price",
  "الوردية": "Shift",
  "القسم": "Ward",
  "المرضى": "Patients",
  "السن": "Age",
  "الطبيب": "Doctor",
  "الغرفة": "Room",
  "المتبقي": "Balance due",
  "واجهة الدكتور": "Doctor view",
  "اختر الطبيب": "Choose a doctor",
  "مريضات حالياً": "Current patients",
  "مواعيد العيادة": "Clinic schedule",
  "إدارة مواعيد الأطباء": "Manage doctor schedules",
  "إضافة موعد عيادة": "Add clinic schedule",
  "لا توجد مواعيد عيادة بعد — أضف أيام عيادتك ليتمكن المرضى من الحجز.": "No schedule yet — add your clinic days so patients can book.",
  "تم حفظ مواعيد العيادة.": "Clinic schedule saved.",
  "تعذر حفظ مواعيد العيادة.": "Couldn't save the clinic schedule.",
  "تم حذف موعد العيادة.": "Clinic schedule entry deleted.",
  "تعذر حذف موعد العيادة.": "Couldn't delete the clinic schedule entry.",
  "يرجى اختيار يوم العيادة.": "Please choose the clinic day.",
  "يرجى إدخال وقت بداية ونهاية صحيحين.": "Please enter a valid start and end time.",
  "وقت نهاية العيادة يجب أن يكون بعد وقت البداية.": "Clinic end time must be after the start time.",
  "هذا الوقت يتداخل مع موعد عيادة آخر في نفس اليوم.": "This time overlaps another clinic schedule entry on the same day.",
  "وقت البداية": "Start time",
  "وقت النهاية": "End time",
  "حفظ": "Save",
  "مواعيد اليوم": "Today's appointments",
  "الوقت": "Time",
  "النوع": "Type",
  "مريضاتي": "My patients",
  "واجهة التمريض": "Nursing view",
  "مهام اليوم والمريضات المقيمات": "Today's tasks and inpatients",
  "مهام اليوم": "Today's tasks",
  "المريضات المقيمات والعلامات الحيوية": "Inpatients and vital signs",
  "المريضة": "Patient",
  "الضغط": "Blood pressure",
  "النبض": "Pulse",
  "الحرارة": "Temperature",
  "الحساسية": "Allergies",
  "فريق التمريض": "Nursing team",
  "واجهة المريضة": "Patient view",
  "اختر المريضة": "Choose a patient",
  "اليوم": "Day",
  "من": "From",
  "إلى": "To",
  "قائمة أسعار الخدمات": "Service prices",
  "ملف المريضة": "Patient profile",
  "أسبوع الحمل": "Pregnancy week",
  "الطبيب المعالج": "Attending doctor",
  "التاريخ المرضي": "Medical history",
  "آخر زيارة": "Last visit",
  "الزيارة القادمة": "Next visit",
  "العلامات الحيوية": "Vital signs",
  "الوزن": "Weight",
  "الفاتورة": "Bill",
  "مدفوع": "Paid",
  "غير مدفوع": "Unpaid",
  "الإجمالي": "Total",
  "سنة": "years",
  "الأسبوع": "Week",
  "كجم": "kg",
  "أطباء": "doctors",
  "خدمة بأسعار واضحة": "services with clear pricing",
  "الأطباء، التمريض، المرضى، الأسعار والإيرادات": "Doctors, nurses, patients, pricing, and revenue",
  "المواعيد، الحالات، وتفاصيل كل مريضة": "Appointments, cases, and patient details",
  "المهام، العلامات الحيوية، والغرف": "Tasks, vital signs, and rooms",
  "ملفي، مواعيدي، والفواتير": "My profile, appointments, and bills",
  "لوحة الأدمن — حياة": "Admin dashboard — HAYAH",
  "واجهة الدكتور — حياة": "Doctor view — HAYAH",
  "واجهة التمريض — حياة": "Nursing view — HAYAH",
  "واجهة المريضة — حياة": "Patient view — HAYAH",
  "نساء وتوليد": "Obstetrics & Gynecology",
  "استشاري نساء وتوليد": "Consultant Obstetrician & Gynaecologist",
  "أخصائي نساء وتوليد": "Obstetrics & Gynecology specialist",
  "طبيب نساء وتوليد": "Obstetrician & Gynecologist",
  "كشف": "Consultation",
  "فحص دوري": "Routine screening",
  "أخصائي حقن مجهري وعقم": "IVF and infertility specialist",
  "أخصائي حمل حرج": "High-risk pregnancy specialist",
  "غرفة الولادة": "Delivery ward",
  "الإقامة": "Inpatient ward",
  "الحضانات": "Neonatal unit",
  "صباحي 8ص - 4م": "Morning 8 AM - 4 PM",
  "مسائي 4م - 12ص": "Evening 4 PM - 12 AM",
  "ليلي 12ص - 8ص": "Night 12 AM - 8 AM",
  "متابعة حمل": "Pregnancy follow-up",
  "ولادة": "Labor and delivery",
  "بعد الولادة": "Postpartum",
  "أمراض نساء": "Gynecology",
  "كشف عادي": "Standard consultation",
  "كشف استشاري": "Consultant consultation",
  "سونار 2D": "2D ultrasound",
  "سونار 4D": "4D ultrasound",
  "ولادة طبيعية": "Vaginal delivery",
  "ولادة قيصرية": "Cesarean delivery",
  "منظار رحمي": "Hysteroscopy",
  "تحاليل متابعة حمل": "Pregnancy follow-up tests",
  "إقامة يوم بالقسم": "One-day inpatient stay",
  "حضانة يوم": "One-day neonatal care",
  "السبت": "Saturday",
  "الأحد": "Sunday",
  "الاثنين": "Monday",
  "الثلاثاء": "Tuesday",
  "الأربعاء": "Wednesday",
  "الخميس": "Thursday",
  "الجمعة": "Friday",
  "استشارة عقم": "Fertility consultation",
  "مراجعة بعد الولادة": "Postpartum review",
  "عملية قيصرية": "Cesarean section",
  "قياس الضغط والنبض": "Check blood pressure and pulse",
  "إعطاء مسكن ومتابعة النزيف": "Give pain relief and monitor bleeding",
  "تجهيز للعمليات": "Prepare for surgery",
  "متابعة الرضاعة": "Monitor breastfeeding",
  "لا يوجد": "None",
  "أهلاً": "Hello",
  "موعدك القادم": "Your next appointment",
  "مع": "with",
  "فصيلة الدم": "Blood type",
  "المكتبة التوعوية — حياة": "Awareness library — HAYAH",
  "إدارة مقالات المكتبة — حياة": "Manage library articles — HAYAH",
  "تعيين كلمة مرور جديدة — حياة": "Set a new password — HAYAH",
  "إنشاء حساب": "Create account",
  "أنشئ حساباً واختر نوعه للبدء.": "Create an account and choose your role to get started.",
  "الاسم الكامل": "Full name",
  "الاسم بالإنجليزية (اختياري)": "Name in English (optional)",
  "البريد الإلكتروني": "Email address",
  "رقم الهاتف (اختياري)": "Phone number (optional)",
  "كلمة المرور": "Password",
  "نوع الحساب": "Account type",
  "مريضة": "Patient",
  "طبيب": "Doctor",
  "ممرض/ة": "Nurse",
  "اختيار الطبيب أو التمريض يحفظ طلبك مع بيانات التسجيل فقط؛ لا تُمنح صلاحيات الكادر قبل إعداد وموافقة الأدمن.": "Choosing doctor or nurse saves a request with the signup data only; staff access requires an administrator workflow and approval.",
  "تم إنشاء الحساب. تحقق من بريدك الإلكتروني لتأكيده.": "Account created. Check your email to confirm it.",
  "تم إنشاء الحساب وحفظ الدور المطلوب. لا تُفعّل صلاحيات الكادر إلا بعد إعداد وموافقة الأدمن.": "Account created and requested role saved. Staff access requires administrator setup and approval.",
  "جاري إنشاء الحساب...": "Creating account...",
  "تعذر إنشاء الحساب.": "Could not create the account.",
  "تسجيل الدخول": "Sign in",
  "تسجيل الخروج": "Sign out",
  "أدخل بريدك وكلمة المرور للوصول إلى صفحتك.": "Enter your email and password to reach your page.",
  "جاري تسجيل الدخول...": "Signing in...",
  "تعذر تسجيل الدخول.": "Could not sign in.",
  "البريد الإلكتروني أو كلمة المرور غير صحيحة.": "Invalid email or password.",
  "يرجى تأكيد بريدك الإلكتروني أولاً.": "Please confirm your email first.",
  "هذا البريد مسجل بالفعل. جرّب تسجيل الدخول.": "This email is already registered. Try signing in.",
  "كلمة المرور ضعيفة. استخدم كلمة مرور أطول.": "Weak password. Use at least 8 characters with uppercase, lowercase, a number, and a symbol.",
  "محاولات كثيرة. انتظر قليلاً ثم حاول مرة أخرى.": "Too many attempts. Wait a moment and try again.",
  "حدث خطأ في قاعدة البيانات أثناء إنشاء الحساب. حاول مرة أخرى لاحقاً.":
    "A database error occurred while creating the account. Try again later.",
  "تعذر إرسال بريد التأكيد. حاول مرة أخرى لاحقاً.":
    "Could not send the confirmation email. Try again later.",
  "إنشاء الحسابات غير متاح حالياً.": "Account creation is currently unavailable.",
  "تسجيل الدخول بالبريد الإلكتروني غير مفعّل حالياً. تواصل مع إدارة القسم.":
    "Email sign-in is not enabled yet. Please contact the department administration.",
  "البريد الإلكتروني غير صالح.": "The email address is invalid.",
  "تم إنشاء الحساب وتسجيل الدخول.": "Account created and signed in.",
  "أنت مسجل الدخول بالفعل.": "You are already signed in.",
  "صفحتي": "My page",
  "جاري التحقق من الجلسة...": "Checking session...",
  "الرئيسية": "Home",
  "المكتبة التوعوية": "Awareness library",
  "مقالات قصيرة في الحمل والولادة وصحة المرأة والفحوصات والمتابعة": "Short articles on pregnancy, birth, women's health, checkups, and follow-up",
  "ابحثي في المقالات": "Search articles",
  "التصنيفات": "Categories",
  "الكل": "All",
  "لا توجد مقالات مطابقة لبحثك.": "No articles match your search.",
  "مقال تجريبي": "Sample article",
  "اقرئي المقال": "Read article",
  "محتوى توعوي فقط، وليس تشخيصاً أو بديلاً عن الكشف الطبي.": "Awareness content only — not a diagnosis or a substitute for medical examination.",
  "عودة إلى المكتبة": "Back to the library",
  "التصنيف": "Category",
  "المصدر": "Source",
  "مراجعة الطبيب": "Reviewed by",
  "تاريخ النشر": "Published",
  "قيد التحديد": "TBD",
  "هذا مقال تجريبي لعرض الشكل فقط، ويُستبدل بمقال مُراجَع قبل الإطلاق.": "This is a sample article showing the layout only; it will be replaced with a reviewed article before launch.",
  "هل تحتاجين إلى كشف أو متابعة؟": "Need a checkup or follow-up?",
  "احجزي موعداً مع أحد أطباء القسم لمناقشة حالتك.": "Book an appointment with one of the department's doctors to discuss your case.",
  "احجزي موعداً": "Book an appointment",
  "مقالات ذات صلة": "Related articles",
  "مقال مقترح لحالتك": "Suggested article for your condition",
  "إدارة مقالات المكتبة": "Manage library articles",
  "إضافة وتعديل مقالات المكتبة التوعوية": "Add and edit awareness library articles",
  "هذه اللوحة محلية حالياً: التعديلات لا تُحفظ بعد، وستُربط بجدول المقالات في قاعدة البيانات.": "This panel is local-only for now: edits are not saved yet and will be wired to the articles table in the database.",
  "تعديل مقال": "Edit article",
  "إضافة مقال": "Add article",
  "العنوان بالعربية": "Title (Arabic)",
  "العنوان بالإنجليزية": "Title (English)",
  "تجريبي / مسودة": "Sample / draft",
  "منشور": "Published",
  "ملخص بالعربية": "Summary (Arabic)",
  "ملخص بالإنجليزية": "Summary (English)",
  "النص بالعربية": "Body (Arabic)",
  "النص بالإنجليزية": "Body (English)",
  "المصدر (مجلة علمية أو جهة طبية)": "Source (journal or medical body)",
  "الطبيب المُراجِع": "Reviewing doctor",
  "رابط الصورة": "Image URL",
  "وسوم الحالة (مفصولة بفواصل)": "Condition tags (comma-separated)",
  "حفظ التعديل": "Save changes",
  "إضافة المقال": "Add the article",
  "إلغاء": "Cancel",
  "المقالات الحالية": "Current articles",
  "تعديل": "Edit",
  "حذف": "Delete",
  "الوضع الفاتح": "Light mode",
  "الوضع الداكن": "Dark mode",
  "اللغة": "Language",
  "يرجى تسجيل الدخول أولاً للوصول إلى هذه الصفحة.": "Please sign in first to access this page.",
  "حسابك لا يملك صلاحية الوصول بعد. تواصل مع الأدمن لتفعيل دورك.": "Your account does not have access yet. Contact the admin to activate your role.",
  "إغلاق": "Dismiss",
  "هذا الحقل مطلوب.": "This field is required.",
  "يرجى إدخال البريد الإلكتروني.": "Please enter your email address.",
  "يرجى إدخال كلمة المرور.": "Please enter your password.",
  "كلمة المرور قصيرة. استخدم 8 أحرف على الأقل.": "Password is too short. Use at least 8 characters.",
  "8 أحرف على الأقل مع حرف كبير وحرف صغير ورقم ورمز.": "At least 8 characters with uppercase, lowercase, a number, and a symbol.",
  "كلمة المرور ضعيفة. استخدم 8 أحرف على الأقل تتضمن حرفاً كبيراً وحرفاً صغيراً ورقماً ورمزاً (مثل ! أو #).": "Weak password. Use at least 8 characters including an uppercase letter, a lowercase letter, a number, and a symbol (such as ! or #).",
  "8 أحرف على الأقل": "At least 8 characters",
  "حرف كبير (A-Z)": "Uppercase letter (A-Z)",
  "حرف صغير (a-z)": "Lowercase letter (a-z)",
  "رقم": "Number",
  "رمز مثل ! أو #": "Symbol such as ! or #",
  "كلمة مرور قوية.": "Strong password.",
  "كلمة المرور ضعيفة بعد.": "Password is still weak.",
  "تأكيد كلمة المرور": "Confirm password",
  "يرجى تأكيد كلمة المرور.": "Please confirm your password.",
  "كلمتا المرور غير متطابقتين.": "Passwords do not match.",
  "رقم الهاتف يجب أن يكون 11 رقماً ويبدأ بـ 01 (مثال: 01012345678).": "Phone number must be exactly 11 digits starting with 01 (e.g. 01012345678).",
  "إظهار كلمة المرور": "Show password",
  "إخفاء كلمة المرور": "Hide password",
  "نسيت كلمة المرور؟": "Forgot your password?",
  "جاري إرسال رابط الاستعادة...": "Sending reset link...",
  "إذا كان هذا البريد مسجلاً، ستصلك رسالة فيها رابط لاستعادة كلمة المرور.": "If this email is registered, you will receive a password reset link.",
  "تعذر إرسال رابط الاستعادة. حاول مرة أخرى لاحقاً.": "Could not send the reset link. Try again later.",
  "تعذر الاتصال بالخادم. تحقق من اتصالك بالإنترنت وحاول مرة أخرى.": "Could not reach the server. Check your internet connection and try again.",
  "حدث خطأ في الخادم. حاول مرة أخرى بعد قليل.": "A server error occurred. Please try again shortly.",
  "الخدمة غير متاحة حالياً. حاول مرة أخرى بعد قليل أو تواصل مع إدارة القسم.":
    "This service is currently unavailable. Please try again shortly or contact the department.",
  "تعيين كلمة مرور جديدة": "Set a new password",
  "كلمة المرور الجديدة": "New password",
  "حفظ كلمة المرور": "Save password",
  "جاري الحفظ...": "Saving...",
  "تم تغيير كلمة المرور. يمكنك الآن تسجيل الدخول.": "Password changed. You can now sign in.",
  "تعذر تغيير كلمة المرور.": "Could not change the password.",
  "رابط الاستعادة غير صالح أو منتهي. اطلب رابطاً جديداً من صفحة تسجيل الدخول.": "This reset link is invalid or expired. Request a new one from the sign-in page.",
  "جاري التحميل...": "Loading...",
  "الصفحة غير موجودة": "Page not found",
  "الصفحة التي تبحث عنها غير موجودة أو تم نقلها.": "The page you're looking for doesn't exist or has been moved.",
  "العودة للرئيسية": "Go home",
  "تعذر تحميل هذه الصفحة": "This page didn't load",
  "حدث خطأ من جهتنا. جرّب التحديث أو عد إلى الصفحة الرئيسية.": "Something went wrong on our end. You can try refreshing or head back home.",
  "حاول مرة أخرى": "Try again",
  "نظام الإدارة": "Management System",
  "مقال تجريبي: متابعة الحمل": "Sample: Pregnancy follow-up",
  "مقال تجريبي: صحة المرأة": "Sample: Women's health",
  "مقال تجريبي: الفحوصات والمتابعة": "Sample: Checkups & follow-up",
  "مقال تجريبي: التوعية بسرطان عنق الرحم": "Sample: Cervical cancer awareness",
  "يُستبدل بمقال مُراجَع": "replace with reviewed article",
  "جاري تحميل البيانات...": "Loading data...",
  "تعذر تحميل البيانات. حاول مرة أخرى.": "Could not load the data. Please try again.",
  "غير مسجل": "Not recorded",
  "لا يوجد طبيب معيّن بعد": "No doctor assigned yet",
  "لا توجد مريضات بعد.": "No patients yet.",
  "لا توجد مواعيد بعد.": "No appointments yet.",
  "لا توجد مهام بعد.": "No tasks yet.",
  "لا توجد مريضات مقيمات حالياً.": "No inpatients right now.",
  "لا توجد فواتير بعد.": "No bills yet.",
  "لا يوجد موعد قادم": "No upcoming appointment",
  "مواعيدي": "My appointments",
  "التاريخ": "Date",
  "لا يوجد ملف مريضة مرتبط بحسابك بعد. تواصل مع إدارة القسم لإنشاء ملفك.":
    "No patient record is linked to your account yet. Please contact the department administration to create your file.",
  "لا توجد مريضات لهذا الطبيب بعد.": "No patients for this doctor yet.",
  "مواعيد الطبيب وحالاته": "Doctor appointments and cases",
  "حجز موعد": "Book an appointment",
  "أنشئي ملفك أولاً حتى تكون حالتك مسجلة بدقة قبل الحجز.":
    "Create your profile first so your status is recorded accurately before booking.",
  "أكملي بيانات ملفك حتى تكون حالتك مسجلة بدقة قبل الحجز.":
    "Complete your profile so your status is recorded accurately before booking.",
  "رقم الهاتف": "Phone number",
  "اختر": "Choose",
  "حفظ الملف والمتابعة للحجز": "Save profile and continue to booking",
  "تعذر حفظ الملف. حاول مرة أخرى، وإذا استمرت المشكلة تواصل مع إدارة القسم.":
    "Could not save your profile. Try again, and if it persists contact the department administration.",
  "تم حفظ ملفك.": "Your profile has been saved.",
  "تعديل ملفي": "Edit my profile",
  "اختر سبب الزيارة والطبيب، ثم التاريخ والوقت المناسبين خلال الأيام الأربعة عشر القادمة.":
    "Choose the visit purpose and doctor, then a date and time in the next 14 days.",
  "سبب الزيارة": "Visit purpose",
  "زيارة القسم وتقييم الملف": "Department visit and profile assessment",
  "زيارة القسم لتقييم حالتك وتسجيلها بدقة في ملفك.":
    "Visit the department to assess your condition and record it accurately in your file.",
  "خدمة محددة": "A specific service",
  "احجزي خدمة بعينها مثل السونار رباعي الأبعاد مع طبيب من اختيارك.":
    "Book a specific service, such as a 4D ultrasound, with a doctor of your choice.",
  "لا توجد خدمات متاحة حالياً.": "No services are available right now.",
  "لا يوجد أطباء متاحون للحجز حالياً.": "No doctors are available for booking right now.",
  "لا توجد مواعيد عيادة مسجلة.": "No clinic schedule recorded.",
  "التواريخ والأوقات المتاحة": "Available dates and times",
  "لا توجد مواعيد متاحة لهذا الطبيب خلال الأيام الأربعة عشر القادمة.":
    "No appointments are available with this doctor in the next 14 days.",
  "محجوز": "Booked",
  "انتهى": "Passed",
  "تأكيد الحجز": "Confirm booking",
  "جاري تأكيد الحجز...": "Confirming booking...",
  "تم تأكيد حجزك.": "Your booking is confirmed.",
  "يرجى اختيار الخدمة أولاً.": "Please choose a service first.",
  "يرجى اختيار الطبيب والتاريخ والوقت أولاً.": "Please choose a doctor, date and time first.",
  "هذا الموعد تم حجزه للتو. اختر وقتاً آخر.":
    "This time was just booked. Please pick another time.",
  "تعذر إتمام الحجز. حاول مرة أخرى، وإذا استمرت المشكلة تواصل مع إدارة القسم.":
    "Could not complete the booking. Try again, and if it persists contact the department administration.",
  "يرجى إدخال سن صحيح بين 10 و 80.": "Please enter a valid age between 10 and 80.",
  "يرجى اختيار فصيلة الدم.": "Please choose your blood type.",
  "يرجى اختيار الحالة.": "Please choose your status.",
  "يرجى إدخال أسبوع حمل صحيح بين 1 و 42.":
    "Please enter a valid pregnancy week between 1 and 42.",
  "إنشاء الحساب": "Create account",
  "حياة — قسم النساء والتوليد": "HAYAH — Obstetrics & Gynecology",
  "تسجيل الدخول — حياة": "Sign in — HAYAH",
  "إنشاء حساب مريضة — حياة": "Create a patient account — HAYAH",
  "تواصل معنا — حياة": "Contact us — HAYAH",
  "قسم النساء والتوليد — يسعدنا الرد على استفساراتك في مواعيد العمل":
    "Obstetrics & Gynecology — happy to answer your questions during working hours",
  "قيد التحديد — أضف مصدراً من مجلة علمية أو جهة طبية معروفة":
    "TBD — add a source from a scientific journal or known medical body",
};

/**
 * Translate UI strings and DB controlled vocabulary (specialty, patient
 * status, ward, shift, service/appointment type, weekday). Proper names and
 * free text are never passed here; unknown values render as stored.
 * Room values are stored as "غرفة 3", so translate that pattern too.
 */
export function translateControlledVocabulary(text: string, language: Language): string {
  if (language !== "en") return text;
  const known = english[text];
  if (known) return known;
  const room = text.match(/^غرفة\s+(.+)$/);
  if (room) return `Room ${room[1]}`;
  return text;
}

/**
 * Route head() titles are authored in Arabic (the default language), so the
 * tab title does not follow the language switcher by itself. Translate it
 * segment by segment ("Page — Section") in whichever direction is needed;
 * unknown segments (e.g. a future article title) are left as-is.
 */
export function translateTitle(title: string, language: Language): string {
  if (language === "en") {
    if (english[title]) return english[title];
    return title
      .split(" — ")
      .map((part) => english[part] ?? part)
      .join(" — ");
  }
  const arabicByEnglish = new Map(Object.entries(english).map(([ar, en]) => [en, ar]));
  if (arabicByEnglish.has(title)) return arabicByEnglish.get(title) as string;
  return title
    .split(" — ")
    .map((part) => arabicByEnglish.get(part) ?? part)
    .join(" — ");
}

type PreferencesContextValue = {
  language: Language;
  theme: Theme;
  setLanguage: (language: Language) => void;
  setTheme: (theme: Theme) => void;
  t: (text: string) => string;
};

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>("ar");
  const [theme, setTheme] = useState<Theme>("light");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const savedLanguage = localStorage.getItem("clinic-language");
      const savedTheme = localStorage.getItem("clinic-theme-v2");
      if (savedLanguage === "ar" || savedLanguage === "en") setLanguage(savedLanguage);
      if (savedTheme === "light" || savedTheme === "dark") setTheme(savedTheme);
      localStorage.removeItem("clinic-palette"); // old blue/pink palette choice, retired
      localStorage.removeItem("clinic-theme"); // old theme key: reset everyone to light white/pink once
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    if (!ready) return;
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem("clinic-language", language);
    localStorage.setItem("clinic-theme-v2", theme);
  }, [language, theme, ready]);

  // Keep the tab title in the selected language, including after client-side
  // navigations where the router rewrites <title> from the route's head().
  useEffect(() => {
    if (!ready) return;
    const apply = () => {
      const translated = translateTitle(document.title, language);
      if (translated !== document.title) document.title = translated;
    };
    apply();
    const titleElement = document.querySelector("title");
    if (!titleElement) return;
    const observer = new MutationObserver(apply);
    observer.observe(titleElement, { childList: true, characterData: true, subtree: true });
    return () => observer.disconnect();
  }, [language, ready]);

  const value = {
    language,
    theme,
    setLanguage,
    setTheme,
    t: (text: string) => translateControlledVocabulary(text, language),
  };

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences() {
  const value = useContext(PreferencesContext);
  if (!value) throw new Error("usePreferences must be used within PreferencesProvider");
  return value;
}

export function PreferencesBar() {
  const { language, theme, setLanguage, setTheme, t } = usePreferences();
  const controlClass = "grid size-9 place-items-center rounded-md border bg-background text-foreground hover:bg-accent";

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-1 rounded-md border bg-background p-1">
        <button
          type="button"
          className={`${controlClass} ${theme === "light" ? "bg-accent" : ""}`}
          aria-label={t("الوضع الفاتح")}
          aria-pressed={theme === "light"}
          title={t("الوضع الفاتح")}
          onClick={() => setTheme("light")}
        >
          <Sun className="size-4" />
        </button>
        <button
          type="button"
          className={`${controlClass} ${theme === "dark" ? "bg-accent" : ""}`}
          aria-label={t("الوضع الداكن")}
          aria-pressed={theme === "dark"}
          title={t("الوضع الداكن")}
          onClick={() => setTheme("dark")}
        >
          <Moon className="size-4" />
        </button>
      </div>
      <div
        className="flex h-10 items-center gap-1 rounded-full border bg-background p-1 text-sm font-semibold"
        role="group"
        aria-label={t("اللغة")}
      >
        <Languages className="ms-1 size-4 text-muted-foreground" aria-hidden />
        <button
          type="button"
          aria-pressed={language === "ar"}
          onClick={() => setLanguage("ar")}
          className={`rounded-full px-3 py-1 transition ${language === "ar" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground"}`}
        >
          عربي
        </button>
        <span aria-hidden className="text-muted-foreground">|</span>
        <button
          type="button"
          aria-pressed={language === "en"}
          onClick={() => setLanguage("en")}
          className={`rounded-full px-3 py-1 transition ${language === "en" ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground"}`}
        >
          EN
        </button>
      </div>
    </div>
  );
}