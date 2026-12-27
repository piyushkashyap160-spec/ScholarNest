import { processChatbotMessage } from '../services/chatbotService.js';

export const handleChatbotMessage = async (req, res, next) => {
  try {
    const { message, lang = 'en' } = req.body;
    const userId = req.user ? req.user._id : null;
    if (!message || !message.trim()) {
      return res.status(400).json({ success: false, message: 'Message cannot be empty.' });
    }
    const response = await processChatbotMessage(userId, message, lang);
    res.json({ success: true, ...response });
  } catch (error) {
    next(error);
  }
};
