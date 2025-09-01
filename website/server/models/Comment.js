const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
  ad_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
    index: true
  },
  user_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  content: {
    type: String,
    required: true,
    trim: true,
    maxlength: 1000
  },
  parent_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Comment',
    default: null
  },
  is_approved: {
    type: Boolean,
    default: true
  },
  is_deleted: {
    type: Boolean,
    default: false
  },
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  dislikes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  replies_count: {
    type: Number,
    default: 0
  },
  created_at: {
    type: Date,
    default: Date.now
  },
  updated_at: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtuals
commentSchema.virtual('likes_count').get(function() {
  return this.likes.length;
});

commentSchema.virtual('dislikes_count').get(function() {
  return this.dislikes.length;
});

// Indexes
commentSchema.index({ ad_id: 1, created_at: -1 });
commentSchema.index({ user_id: 1, created_at: -1 });
commentSchema.index({ parent_id: 1 });
commentSchema.index({ is_approved: 1, is_deleted: 1 });

// Pre-save middleware
commentSchema.pre('save', function(next) {
  this.updated_at = new Date();
  next();
});

// Methods
commentSchema.methods.toggleLike = function(userId) {
  const likeIndex = this.likes.indexOf(userId);
  const dislikeIndex = this.dislikes.indexOf(userId);
  
  if (likeIndex > -1) {
    this.likes.splice(likeIndex, 1);
  } else {
    this.likes.push(userId);
    if (dislikeIndex > -1) {
      this.dislikes.splice(dislikeIndex, 1);
    }
  }
  
  return this.save();
};

commentSchema.methods.toggleDislike = function(userId) {
  const dislikeIndex = this.dislikes.indexOf(userId);
  const likeIndex = this.likes.indexOf(userId);
  
  if (dislikeIndex > -1) {
    this.dislikes.splice(dislikeIndex, 1);
  } else {
    this.dislikes.push(userId);
    if (likeIndex > -1) {
      this.likes.splice(likeIndex, 1);
    }
  }
  
  return this.save();
};

commentSchema.methods.isLikedBy = function(userId) {
  return this.likes.includes(userId);
};

commentSchema.methods.isDislikedBy = function(userId) {
  return this.dislikes.includes(userId);
};

// Static methods
commentSchema.statics.getByAd = function(adId, options = {}) {
  const query = {
    ad_id: adId,
    is_approved: true,
    is_deleted: false,
    parent_id: null // Only top-level comments
  };
  
  return this.find(query)
    .populate('user_id', 'username avatar fullName')
    .populate({
      path: 'replies',
      match: { is_approved: true, is_deleted: false },
      populate: { path: 'user_id', select: 'username avatar fullName' }
    })
    .sort({ created_at: -1 })
    .limit(options.limit || 50)
    .skip(options.skip || 0);
};

commentSchema.statics.getReplies = function(parentId, options = {}) {
  return this.find({
    parent_id: parentId,
    is_approved: true,
    is_deleted: false
  })
    .populate('user_id', 'username avatar fullName')
    .sort({ created_at: 1 })
    .limit(options.limit || 20)
    .skip(options.skip || 0);
};

module.exports = mongoose.model('Comment', commentSchema);
