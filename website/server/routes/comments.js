const express = require('express');
const { body, param, query, validationResult } = require('express-validator');
const Comment = require('../models/Comment');
const Product = require('../models/Product');
const Notification = require('../models/Notification');
const { auth, optionalAuth } = require('../middleware/auth');
const router = express.Router();

// Validation middleware
const validateComment = [
  body('content')
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage('محتوى التعليق يجب أن يكون بين 1 و 1000 حرف'),
  body('ad_id')
    .isMongoId()
    .withMessage('معرف الإعلان غير صحيح'),
  body('parent_id')
    .optional()
    .isMongoId()
    .withMessage('معرف التعليق الأب غير صحيح')
];

// Get comments for a product
router.get('/product/:adId', [
  param('adId').isMongoId().withMessage('معرف الإعلان غير صحيح'),
  query('page').optional().isInt({ min: 1 }).withMessage('رقم الصفحة يجب أن يكون رقم موجب'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('الحد الأقصى يجب أن يكون بين 1 و 100')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { adId } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    // Check if product exists
    const product = await Product.findById(adId);
    if (!product) {
      return res.status(404).json({ message: 'الإعلان غير موجود' });
    }

    const comments = await Comment.getByAd(adId, { limit, skip });
    const total = await Comment.countDocuments({
      ad_id: adId,
      is_approved: true,
      is_deleted: false,
      parent_id: null
    });

    res.json({
      comments,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching comments:', error);
    res.status(500).json({ message: 'خطأ في الخادم' });
  }
});

// Get replies for a comment
router.get('/:commentId/replies', [
  param('commentId').isMongoId().withMessage('معرف التعليق غير صحيح'),
  query('page').optional().isInt({ min: 1 }).withMessage('رقم الصفحة يجب أن يكون رقم موجب'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('الحد الأقصى يجب أن يكون بين 1 و 50')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { commentId } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    // Check if parent comment exists
    const parentComment = await Comment.findById(commentId);
    if (!parentComment) {
      return res.status(404).json({ message: 'التعليق غير موجود' });
    }

    const replies = await Comment.getReplies(commentId, { limit, skip });
    const total = await Comment.countDocuments({
      parent_id: commentId,
      is_approved: true,
      is_deleted: false
    });

    res.json({
      replies,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching replies:', error);
    res.status(500).json({ message: 'خطأ في الخادم' });
  }
});

// Create a new comment
router.post('/', [auth, ...validateComment], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { content, ad_id, parent_id } = req.body;
    const user_id = req.user.id;

    // Check if product exists
    const product = await Product.findById(ad_id);
    if (!product) {
      return res.status(404).json({ message: 'الإعلان غير موجود' });
    }

    // If this is a reply, check if parent comment exists
    if (parent_id) {
      const parentComment = await Comment.findById(parent_id);
      if (!parentComment) {
        return res.status(404).json({ message: 'التعليق الأب غير موجود' });
      }
    }

    // Create comment
    const comment = new Comment({
      content,
      ad_id,
      user_id,
      parent_id
    });

    await comment.save();

    // Update replies count if this is a reply
    if (parent_id) {
      await Comment.findByIdAndUpdate(parent_id, {
        $inc: { replies_count: 1 }
      });
    }

    // Create notification for product owner
    if (product.user_id.toString() !== user_id) {
      await Notification.createNotification({
        recipient_id: product.user_id,
        sender_id: user_id,
        type: parent_id ? 'reply' : 'comment',
        title: parent_id ? 'رد جديد على تعليقك' : 'تعليق جديد على إعلانك',
        message: parent_id 
          ? `${req.user.username} رد على تعليقك`
          : `${req.user.username} علق على إعلانك "${product.title}"`,
        link: `/products/${ad_id}#comment-${comment._id}`,
        metadata: {
          product_id: ad_id,
          comment_id: comment._id,
          user_id: user_id
        }
      });
    }

    // Populate user info for response
    await comment.populate('user_id', 'username avatar fullName');

    res.status(201).json({
      message: 'تم إضافة التعليق بنجاح',
      comment
    });
  } catch (error) {
    console.error('Error creating comment:', error);
    res.status(500).json({ message: 'خطأ في الخادم' });
  }
});

// Update a comment
router.put('/:commentId', [
  auth,
  param('commentId').isMongoId().withMessage('معرف التعليق غير صحيح'),
  body('content')
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage('محتوى التعليق يجب أن يكون بين 1 و 1000 حرف')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { commentId } = req.params;
    const { content } = req.body;
    const user_id = req.user.id;

    const comment = await Comment.findById(commentId);
    if (!comment) {
      return res.status(404).json({ message: 'التعليق غير موجود' });
    }

    // Check if user owns the comment
    if (comment.user_id.toString() !== user_id) {
      return res.status(403).json({ message: 'غير مصرح لك بتعديل هذا التعليق' });
    }

    comment.content = content;
    comment.updated_at = new Date();
    await comment.save();

    res.json({
      message: 'تم تحديث التعليق بنجاح',
      comment
    });
  } catch (error) {
    console.error('Error updating comment:', error);
    res.status(500).json({ message: 'خطأ في الخادم' });
  }
});

// Delete a comment
router.delete('/:commentId', [
  auth,
  param('commentId').isMongoId().withMessage('معرف التعليق غير صحيح')
], async (req, res) => {
  try {
    const { commentId } = req.params;
    const user_id = req.user.id;

    const comment = await Comment.findById(commentId);
    if (!comment) {
      return res.status(404).json({ message: 'التعليق غير موجود' });
    }

    // Check if user owns the comment or is admin
    if (comment.user_id.toString() !== user_id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'غير مصرح لك بحذف هذا التعليق' });
    }

    // Soft delete
    comment.is_deleted = true;
    await comment.save();

    // Update replies count if this is a reply
    if (comment.parent_id) {
      await Comment.findByIdAndUpdate(comment.parent_id, {
        $inc: { replies_count: -1 }
      });
    }

    res.json({ message: 'تم حذف التعليق بنجاح' });
  } catch (error) {
    console.error('Error deleting comment:', error);
    res.status(500).json({ message: 'خطأ في الخادم' });
  }
});

// Toggle like on comment
router.post('/:commentId/like', [
  auth,
  param('commentId').isMongoId().withMessage('معرف التعليق غير صحيح')
], async (req, res) => {
  try {
    const { commentId } = req.params;
    const user_id = req.user.id;

    const comment = await Comment.findById(commentId);
    if (!comment) {
      return res.status(404).json({ message: 'التعليق غير موجود' });
    }

    if (comment.is_deleted) {
      return res.status(400).json({ message: 'التعليق محذوف' });
    }

    await comment.toggleLike(user_id);

    // Create notification for comment owner if liked by someone else
    if (comment.user_id.toString() !== user_id && comment.isLikedBy(user_id)) {
      await Notification.createNotification({
        recipient_id: comment.user_id,
        sender_id: user_id,
        type: 'like',
        title: 'إعجاب جديد بتعليقك',
        message: `${req.user.username} أعجب بتعليقك`,
        link: `/products/${comment.ad_id}#comment-${comment._id}`,
        metadata: {
          product_id: comment.ad_id,
          comment_id: comment._id,
          user_id: user_id
        }
      });
    }

    res.json({
      message: 'تم تحديث الإعجاب بنجاح',
      likes_count: comment.likes_count,
      dislikes_count: comment.dislikes_count,
      is_liked: comment.isLikedBy(user_id),
      is_disliked: comment.isDislikedBy(user_id)
    });
  } catch (error) {
    console.error('Error toggling like:', error);
    res.status(500).json({ message: 'خطأ في الخادم' });
  }
});

// Toggle dislike on comment
router.post('/:commentId/dislike', [
  auth,
  param('commentId').isMongoId().withMessage('معرف التعليق غير صحيح')
], async (req, res) => {
  try {
    const { commentId } = req.params;
    const user_id = req.user.id;

    const comment = await Comment.findById(commentId);
    if (!comment) {
      return res.status(404).json({ message: 'التعليق غير موجود' });
    }

    if (comment.is_deleted) {
      return res.status(400).json({ message: 'التعليق محذوف' });
    }

    await comment.toggleDislike(user_id);

    res.json({
      message: 'تم تحديث عدم الإعجاب بنجاح',
      likes_count: comment.likes_count,
      dislikes_count: comment.dislikes_count,
      is_liked: comment.isLikedBy(user_id),
      is_disliked: comment.isDislikedBy(user_id)
    });
  } catch (error) {
    console.error('Error toggling dislike:', error);
    res.status(500).json({ message: 'خطأ في الخادم' });
  }
});

// Get user's comments
router.get('/user/me', [auth], async (req, res) => {
  try {
    const user_id = req.user.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const comments = await Comment.find({
      user_id,
      is_deleted: false
    })
      .populate('ad_id', 'title images')
      .populate('parent_id', 'content')
      .sort({ created_at: -1 })
      .limit(limit)
      .skip(skip);

    const total = await Comment.countDocuments({
      user_id,
      is_deleted: false
    });

    res.json({
      comments,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching user comments:', error);
    res.status(500).json({ message: 'خطأ في الخادم' });
  }
});

module.exports = router;
