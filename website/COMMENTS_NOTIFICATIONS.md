# نظام التعليقات والإشعارات - سوق سوريا

## نظرة عامة

تم إضافة نظام متكامل للتعليقات والإشعارات إلى موقع السوق السوري، مما يتيح للمستخدمين التفاعل مع الإعلانات وتلقي إشعارات فورية عن الأنشطة المختلفة.

## الميزات الرئيسية

### نظام التعليقات
- ✅ إضافة تعليقات على الإعلانات
- ✅ ردود على التعليقات (نظام متداخل)
- ✅ الإعجاب وعدم الإعجاب بالتعليقات
- ✅ تعديل وحذف التعليقات
- ✅ ترقيم الصفحات والبحث
- ✅ إشعارات تلقائية لأصحاب الإعلانات

### نظام الإشعارات
- ✅ إشعارات فورية للأنشطة المختلفة
- ✅ أنواع متعددة من الإشعارات
- ✅ تمييز الإشعارات المقروءة وغير المقروءة
- ✅ إحصائيات مفصلة
- ✅ تنظيف تلقائي للإشعارات المنتهية الصلاحية

## أنواع الإشعارات

| النوع | الوصف | مدة الصلاحية |
|-------|-------|---------------|
| `comment` | تعليق جديد على إعلانك | 90 يوم |
| `reply` | رد جديد على تعليقك | 90 يوم |
| `like` | إعجاب جديد بتعليقك | 90 يوم |
| `favorite` | إضافة إعلانك للمفضلة | 90 يوم |
| `message` | رسالة جديدة | 30 يوم |
| `offer` | عرض جديد على إعلانك | 7 أيام |
| `approval` | موافقة على إعلانك | 90 يوم |
| `rejection` | رفض إعلانك | 90 يوم |
| `system` | إشعارات النظام | 90 يوم |

## API Endpoints

### التعليقات

#### الحصول على تعليقات الإعلان
```http
GET /api/comments/product/:adId?page=1&limit=20
```

#### إضافة تعليق جديد
```http
POST /api/comments
Authorization: Bearer <token>
Content-Type: application/json

{
  "content": "محتوى التعليق",
  "ad_id": "64f1a2b3c4d5e6f7g8h9i0j1",
  "parent_id": "64f1a2b3c4d5e6f7g8h9i0j2" // اختياري للردود
}
```

#### تعديل تعليق
```http
PUT /api/comments/:commentId
Authorization: Bearer <token>
Content-Type: application/json

{
  "content": "المحتوى المحدث"
}
```

#### حذف تعليق
```http
DELETE /api/comments/:commentId
Authorization: Bearer <token>
```

#### الإعجاب بتعليق
```http
POST /api/comments/:commentId/like
Authorization: Bearer <token>
```

#### عدم الإعجاب بتعليق
```http
POST /api/comments/:commentId/dislike
Authorization: Bearer <token>
```

#### الحصول على ردود التعليق
```http
GET /api/comments/:commentId/replies?page=1&limit=20
```

#### تعليقات المستخدم
```http
GET /api/comments/user/me?page=1&limit=20
Authorization: Bearer <token>
```

### الإشعارات

#### الحصول على إشعارات المستخدم
```http
GET /api/notifications?page=1&limit=20&unread=true&type=comment
Authorization: Bearer <token>
```

#### عدد الإشعارات غير المقروءة
```http
GET /api/notifications/unread-count
Authorization: Bearer <token>
```

#### تمييز إشعار كمقروء
```http
PUT /api/notifications/:notificationId/read
Authorization: Bearer <token>
```

#### تمييز إشعار كغير مقروء
```http
PUT /api/notifications/:notificationId/unread
Authorization: Bearer <token>
```

#### تمييز جميع الإشعارات كمقروءة
```http
PUT /api/notifications/mark-all-read
Authorization: Bearer <token>
```

#### حذف إشعار
```http
DELETE /api/notifications/:notificationId
Authorization: Bearer <token>
```

#### إحصائيات الإشعارات
```http
GET /api/notifications/stats/summary
Authorization: Bearer <token>
```

#### تنظيف الإشعارات المنتهية (للمديرين فقط)
```http
DELETE /api/notifications/cleanup/expired
Authorization: Bearer <token>
```

## أمثلة الاستخدام

### إضافة تعليق جديد
```javascript
const response = await fetch('/api/comments', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    content: 'إعلان رائع! هل السعر قابل للتفاوض؟',
    ad_id: '64f1a2b3c4d5e6f7g8h9i0j1'
  })
});

const result = await response.json();
console.log(result.message); // "تم إضافة التعليق بنجاح"
```

### الرد على تعليق
```javascript
const response = await fetch('/api/comments', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    content: 'نعم، السعر قابل للتفاوض',
    ad_id: '64f1a2b3c4d5e6f7g8h9i0j1',
    parent_id: '64f1a2b3c4d5e6f7g8h9i0j2'
  })
});
```

### الحصول على الإشعارات
```javascript
const response = await fetch('/api/notifications?unread=true', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
});

const { notifications, pagination } = await response.json();
notifications.forEach(notification => {
  console.log(`${notification.title}: ${notification.message}`);
});
```

### تمييز إشعار كمقروء
```javascript
const response = await fetch(`/api/notifications/${notificationId}/read`, {
  method: 'PUT',
  headers: {
    'Authorization': `Bearer ${token}`
  }
});

const result = await response.json();
console.log(result.message); // "تم تحديث الإشعار بنجاح"
```

## التكامل مع Base44 API

يمكنك أيضاً استخدام Base44 API لإدارة التعليقات والإشعارات:

### قراءة التعليقات
```javascript
async function fetchCommentEntities() {
  const response = await fetch(`https://app.base44.com/api/apps/68b1d085eac894fdf99a6744/entities/Comment`, {
    headers: {
      'api_key': 'd06bfb2ed65743299cf9f4df92115f45',
      'Content-Type': 'application/json'
    }
  });
  const data = await response.json();
  console.log(data);
}
```

### تحديث التعليقات
```javascript
async function updateCommentEntity(entityId, updateData) {
  const response = await fetch(`https://app.base44.com/api/apps/68b1d085eac894fdf99a6744/entities/Comment/${entityId}`, {
    method: 'PUT',
    headers: {
      'api_key': 'd06bfb2ed65743299cf9f4df92115f45',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(updateData)
  });
  const data = await response.json();
  console.log(data);
}
```

### قراءة الإشعارات
```javascript
async function fetchNotificationEntities() {
  const response = await fetch(`https://app.base44.com/api/apps/68b1d085eac894fdf99a6744/entities/Notification`, {
    headers: {
      'api_key': 'd06bfb2ed65743299cf9f4df92115f45',
      'Content-Type': 'application/json'
    }
  });
  const data = await response.json();
  console.log(data);
}
```

### تحديث الإشعارات
```javascript
async function updateNotificationEntity(entityId, updateData) {
  const response = await fetch(`https://app.base44.com/api/apps/68b1d085eac894fdf99a6744/entities/Notification/${entityId}`, {
    method: 'PUT',
    headers: {
      'api_key': 'd06bfb2ed65743299cf9f4df92115f45',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(updateData)
  });
  const data = await response.json();
  console.log(data);
}
```

## الأمان والصلاحيات

- **المستخدمون العاديون**: يمكنهم إضافة وتعديل وحذف تعليقاتهم الخاصة
- **أصحاب الإعلانات**: يتلقون إشعارات تلقائية عند التعليق على إعلاناتهم
- **المديرون**: يمكنهم حذف أي تعليق وتنظيف الإشعارات المنتهية الصلاحية

## الأداء والتحسين

- **الفهرسة**: تم إنشاء فهارس على الحقول الأكثر استخداماً
- **الترقيم**: دعم الترقيم لجميع الاستعلامات
- **الحذف الناعم**: لا يتم حذف البيانات نهائياً بل تمييزها كمحذوفة
- **التنظيف التلقائي**: حذف الإشعارات المنتهية الصلاحية تلقائياً

## استكشاف الأخطاء

### مشاكل شائعة

1. **خطأ 403**: تأكد من أن المستخدم يملك الصلاحية المناسبة
2. **خطأ 404**: تأكد من وجود التعليق أو الإشعار
3. **خطأ 400**: تأكد من صحة البيانات المرسلة

### سجلات الأخطاء

جميع الأخطاء يتم تسجيلها في وحدة التحكم مع تفاصيل كاملة لتسهيل الاستكشاف.

## الدعم والمساهمة

للمساعدة أو الإبلاغ عن مشاكل، يرجى التواصل مع فريق التطوير أو إنشاء issue في المستودع.
