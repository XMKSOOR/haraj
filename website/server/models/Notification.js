const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  recipient_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  sender_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false
  },
  type: {
    type: String,
    required: true,
    enum: [
      'comment',           // تعليق جديد على إعلانك
      'reply',            // رد على تعليقك
      'like',             // إعجاب بتعليقك
      'favorite',         // إضافة إعلانك للمفضلة
      'message',          // رسالة جديدة
      'offer',            // عرض جديد على إعلانك
      'approval',         // موافقة على إعلانك
      'rejection',        // رفض إعلانك
      'system'            // إشعارات النظام
    ]
  },
  title: {
    type: String,
    required: true,
    maxlength: 200
  },
  message: {
    type: String,
    required: true,
    maxlength: 500
  },
  link: {
    type: String,
    required: false,
    maxlength: 500
  },
  is_read: {
    type: Boolean,
    default: false,
    index: true
  },
  is_deleted: {
    type: Boolean,
    default: false
  },
  metadata: {
    product_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product'
    },
    comment_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Comment'
    },
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    extra_data: mongoose.Schema.Types.Mixed
  },
  priority: {
    type: String,
    enum: ['low', 'normal', 'high', 'urgent'],
    default: 'normal'
  },
  expires_at: {
    type: Date,
    default: null
  },
  created_at: {
    type: Date,
    default: Date.now,
    index: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtuals
notificationSchema.virtual('is_expired').get(function() {
  if (!this.expires_at) return false;
  return new Date() > this.expires_at;
});

notificationSchema.virtual('age_in_hours').get(function() {
  const now = new Date();
  const diffMs = now - this.created_at;
  return Math.floor(diffMs / (1000 * 60 * 60));
});

// Indexes
notificationSchema.index({ recipient_id: 1, is_read: 1, created_at: -1 });
notificationSchema.index({ recipient_id: 1, type: 1 });
notificationSchema.index({ created_at: -1 });
notificationSchema.index({ expires_at: 1 });

// Pre-save middleware
notificationSchema.pre('save', function(next) {
  // Set default expiration for certain types
  if (!this.expires_at) {
    switch (this.type) {
      case 'offer':
        this.expires_at = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
        break;
      case 'message':
        this.expires_at = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days
        break;
      default:
        this.expires_at = new Date(Date.now() + 90 * 24 * 60 * 60 * 1000); // 90 days
    }
  }
  next();
});

// Methods
notificationSchema.methods.markAsRead = function() {
  this.is_read = true;
  return this.save();
};

notificationSchema.methods.markAsUnread = function() {
  this.is_read = false;
  return this.save();
};

notificationSchema.methods.softDelete = function() {
  this.is_deleted = true;
  return this.save();
};

// Static methods
notificationSchema.statics.getUnreadCount = function(userId) {
  return this.countDocuments({
    recipient_id: userId,
    is_read: false,
    is_deleted: false
  });
};

notificationSchema.statics.getByUser = function(userId, options = {}) {
  const query = {
    recipient_id: userId,
    is_deleted: false
  };
  
  if (options.unreadOnly) {
    query.is_read = false;
  }
  
  if (options.type) {
    query.type = options.type;
  }
  
  return this.find(query)
    .populate('sender_id', 'username avatar fullName')
    .populate('metadata.product_id', 'title images')
    .populate('metadata.comment_id', 'content')
    .sort({ created_at: -1 })
    .limit(options.limit || 50)
    .skip(options.skip || 0);
};

notificationSchema.statics.markAllAsRead = function(userId) {
  return this.updateMany(
    {
      recipient_id: userId,
      is_read: false,
      is_deleted: false
    },
    {
      is_read: true
    }
  );
};

notificationSchema.statics.cleanupExpired = function() {
  return this.deleteMany({
    expires_at: { $lt: new Date() }
  });
};

// Create notification helper
notificationSchema.statics.createNotification = function(data) {
  const notification = new this({
    recipient_id: data.recipient_id,
    sender_id: data.sender_id,
    type: data.type,
    title: data.title,
    message: data.message,
    link: data.link,
    priority: data.priority || 'normal',
    metadata: data.metadata || {},
    expires_at: data.expires_at
  });
  
  return notification.save();
};

module.exports = mongoose.model('Notification', notificationSchema);
