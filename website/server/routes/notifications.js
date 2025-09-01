const express = require('express');
const { param, query, validationResult } = require('express-validator');
const Notification = require('../models/Notification');
const { auth } = require('../middleware/auth');
const router = express.Router();

// Get user's notifications
router.get('/', [auth], async (req, res) => {
  try {
    const user_id = req.user.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const unreadOnly = req.query.unread === 'true';
    const type = req.query.type;

    const options = {
      limit,
      skip,
      unreadOnly,
      type
    };

    const notifications = await Notification.getByUser(user_id, options);
    const total = await Notification.countDocuments({
      recipient_id: user_id,
      is_deleted: false,
      ...(unreadOnly && { is_read: false }),
      ...(type && { type })
    });

    res.json({
      notifications,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({ message: 'خطأ في الخادم' });
  }
});

// Get unread count
router.get('/unread-count', [auth], async (req, res) => {
  try {
    const user_id = req.user.id;
    const count = await Notification.getUnreadCount(user_id);
    
    res.json({ unread_count: count });
  } catch (error) {
    console.error('Error fetching unread count:', error);
    res.status(500).json({ message: 'خطأ في الخادم' });
  }
});

// Mark notification as read
router.put('/:notificationId/read', [
  auth,
  param('notificationId').isMongoId().withMessage('معرف الإشعار غير صحيح')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { notificationId } = req.params;
    const user_id = req.user.id;

    const notification = await Notification.findById(notificationId);
    if (!notification) {
      return res.status(404).json({ message: 'الإشعار غير موجود' });
    }

    // Check if user owns the notification
    if (notification.recipient_id.toString() !== user_id) {
      return res.status(403).json({ message: 'غير مصرح لك بتعديل هذا الإشعار' });
    }

    await notification.markAsRead();

    res.json({
      message: 'تم تحديث الإشعار بنجاح',
      notification
    });
  } catch (error) {
    console.error('Error marking notification as read:', error);
    res.status(500).json({ message: 'خطأ في الخادم' });
  }
});

// Mark notification as unread
router.put('/:notificationId/unread', [
  auth,
  param('notificationId').isMongoId().withMessage('معرف الإشعار غير صحيح')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { notificationId } = req.params;
    const user_id = req.user.id;

    const notification = await Notification.findById(notificationId);
    if (!notification) {
      return res.status(404).json({ message: 'الإشعار غير موجود' });
    }

    // Check if user owns the notification
    if (notification.recipient_id.toString() !== user_id) {
      return res.status(403).json({ message: 'غير مصرح لك بتعديل هذا الإشعار' });
    }

    await notification.markAsUnread();

    res.json({
      message: 'تم تحديث الإشعار بنجاح',
      notification
    });
  } catch (error) {
    console.error('Error marking notification as unread:', error);
    res.status(500).json({ message: 'خطأ في الخادم' });
  }
});

// Mark all notifications as read
router.put('/mark-all-read', [auth], async (req, res) => {
  try {
    const user_id = req.user.id;
    
    const result = await Notification.markAllAsRead(user_id);
    
    res.json({
      message: 'تم تحديث جميع الإشعارات بنجاح',
      updated_count: result.modifiedCount
    });
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    res.status(500).json({ message: 'خطأ في الخادم' });
  }
});

// Delete notification
router.delete('/:notificationId', [
  auth,
  param('notificationId').isMongoId().withMessage('معرف الإشعار غير صحيح')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { notificationId } = req.params;
    const user_id = req.user.id;

    const notification = await Notification.findById(notificationId);
    if (!notification) {
      return res.status(404).json({ message: 'الإشعار غير موجود' });
    }

    // Check if user owns the notification
    if (notification.recipient_id.toString() !== user_id) {
      return res.status(403).json({ message: 'غير مصرح لك بحذف هذا الإشعار' });
    }

    await notification.softDelete();

    res.json({ message: 'تم حذف الإشعار بنجاح' });
  } catch (error) {
    console.error('Error deleting notification:', error);
    res.status(500).json({ message: 'خطأ في الخادم' });
  }
});

// Get notification by ID
router.get('/:notificationId', [
  auth,
  param('notificationId').isMongoId().withMessage('معرف الإشعار غير صحيح')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { notificationId } = req.params;
    const user_id = req.user.id;

    const notification = await Notification.findById(notificationId)
      .populate('sender_id', 'username avatar fullName')
      .populate('metadata.product_id', 'title images')
      .populate('metadata.comment_id', 'content')
      .populate('metadata.user_id', 'username avatar fullName');

    if (!notification) {
      return res.status(404).json({ message: 'الإشعار غير موجود' });
    }

    // Check if user owns the notification
    if (notification.recipient_id.toString() !== user_id) {
      return res.status(403).json({ message: 'غير مصرح لك بعرض هذا الإشعار' });
    }

    // Mark as read if not already read
    if (!notification.is_read) {
      await notification.markAsRead();
    }

    res.json({ notification });
  } catch (error) {
    console.error('Error fetching notification:', error);
    res.status(500).json({ message: 'خطأ في الخادم' });
  }
});

// Get notification statistics
router.get('/stats/summary', [auth], async (req, res) => {
  try {
    const user_id = req.user.id;
    
    const [total, unread, byType] = await Promise.all([
      Notification.countDocuments({
        recipient_id: user_id,
        is_deleted: false
      }),
      Notification.getUnreadCount(user_id),
      Notification.aggregate([
        {
          $match: {
            recipient_id: new require('mongoose').Types.ObjectId(user_id),
            is_deleted: false
          }
        },
        {
          $group: {
            _id: '$type',
            count: { $sum: 1 },
            unread: {
              $sum: { $cond: ['$is_read', 0, 1] }
            }
          }
        },
        {
          $sort: { count: -1 }
        }
      ])
    ]);

    res.json({
      total,
      unread,
      by_type: byType
    });
  } catch (error) {
    console.error('Error fetching notification stats:', error);
    res.status(500).json({ message: 'خطأ في الخادم' });
  }
});

// Cleanup expired notifications (admin only)
router.delete('/cleanup/expired', [auth], async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'غير مصرح لك بتنظيف الإشعارات' });
    }

    const result = await Notification.cleanupExpired();
    
    res.json({
      message: 'تم تنظيف الإشعارات المنتهية الصلاحية بنجاح',
      deleted_count: result.deletedCount
    });
  } catch (error) {
    console.error('Error cleaning up expired notifications:', error);
    res.status(500).json({ message: 'خطأ في الخادم' });
  }
});

module.exports = router;
