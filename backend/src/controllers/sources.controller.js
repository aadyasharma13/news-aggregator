const Source = require('../models/Source');
const User = require('../models/User');

exports.getSources = async (req, res, next) => {
  try {
    const sources = await Source.find({ isActive: true }).lean();
    res.json(sources);
  } catch (err) {
    next(err);
  }
};

exports.getCategories = async (req, res, next) => {
  try {
    const categories = await Source.distinct('category', { isActive: true });
    res.json(categories);
  } catch (err) {
    next(err);
  }
};

exports.subscribe = async (req, res, next) => {
  try {
    const { category } = req.body;
    if (!category) return res.status(400).json({ message: 'Category is required' });

    const user = await User.findById(req.user._id);
    if (!user.subscriptions.includes(category)) {
      user.subscriptions.push(category);
      await user.save();
    }
    res.json({ subscriptions: user.subscriptions });
  } catch (err) {
    next(err);
  }
};

exports.unsubscribe = async (req, res, next) => {
  try {
    const { category } = req.body;
    if (!category) return res.status(400).json({ message: 'Category is required' });

    const user = await User.findById(req.user._id);
    user.subscriptions = user.subscriptions.filter((s) => s !== category);
    await user.save();
    res.json({ subscriptions: user.subscriptions });
  } catch (err) {
    next(err);
  }
};
