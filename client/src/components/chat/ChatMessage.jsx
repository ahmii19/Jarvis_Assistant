import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  User, Bot, Copy, Check, RefreshCw, Trash2, Star, Edit3, Volume2,
  Pause, Download, Pen
} from 'lucide-react';
import MarkdownRenderer from '../common/MarkdownRenderer';
import { formatTimestamp } from '../../utils/helpers';
import { copyToClipboard } from '../../utils/helpers';

const ChatMessage = ({ message, onDelete, onRegenerate, onToggleFavorite, onEdit }) => {
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editContent, setEditContent] = useState(message.content);
  const isUser = message.role === 'user';
  const isError = message.isError;

  const handleCopy = async () => {
    await copyToClipboard(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleEditSubmit = () => {
    if (editContent.trim() && editContent !== message.content) {
      onEdit(message.id, editContent.trim());
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleEditSubmit();
    }
    if (e.key === 'Escape') {
      setIsEditing(false);
      setEditContent(message.content);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 200, damping: 25 }}
      className={`flex items-start gap-3 px-4 py-3 group ${isUser ? 'flex-row-reverse' : ''}`}
    >
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
        isUser
          ? 'bg-gradient-to-br from-purple-500 to-pink-600'
          : isError
            ? 'bg-gradient-to-br from-red-500 to-orange-600'
            : 'bg-gradient-to-br from-cyan-500 to-blue-600'
      }`}>
        {isUser ? <User className="w-4 h-4 text-white" /> : <Bot className="w-4 h-4 text-white" />}
      </div>

      <div className={`max-w-[85%] min-w-0 ${isUser ? 'items-end' : 'items-start'}`}>
        <div className="flex items-center gap-2 mb-1">
          <span className={`text-xs font-semibold ${isUser ? 'text-purple-400' : isError ? 'text-red-400' : 'text-cyan-400'}`}>
            {isUser ? 'You' : 'JARVIS'}
          </span>
          <span className="text-[10px] text-gray-600">{formatTimestamp(message.timestamp)}</span>
          {message.edited && <span className="text-[10px] text-gray-600">(edited)</span>}
          {message.favorited && <Star className="w-3 h-3 text-yellow-400" />}
        </div>

        <div className={`rounded-2xl px-4 py-3 ${
          isUser
            ? 'bg-jarvis-user border border-purple-500/20 rounded-tr-none'
            : isError
              ? 'bg-red-500/10 border border-red-500/20 rounded-tl-none'
              : 'bg-jarvis-assistant border border-cyan-500/10 rounded-tl-none'
        }`}>
          {isEditing ? (
            <div className="flex flex-col gap-2">
              <textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                onKeyDown={handleKeyDown}
                className="w-full bg-transparent text-sm text-gray-200 border border-cyan-500/30 rounded-lg p-2 resize-none focus:border-cyan-500/50"
                rows={3}
                autoFocus
              />
              <div className="flex gap-2">
                <button
                  onClick={handleEditSubmit}
                  className="text-xs px-3 py-1 rounded-lg bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30 transition-colors"
                >
                  Save
                </button>
                <button
                  onClick={() => { setIsEditing(false); setEditContent(message.content); }}
                  className="text-xs px-3 py-1 rounded-lg bg-gray-500/20 text-gray-400 hover:bg-gray-500/30 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className={`text-sm leading-relaxed ${isUser ? 'text-gray-100' : isError ? 'text-red-300' : 'text-gray-200'}`}>
              {isUser ? (
                <p className="whitespace-pre-wrap">{message.content}</p>
              ) : (
                <MarkdownRenderer content={message.content} />
              )}
            </div>
          )}
        </div>

        <div className={`flex items-center gap-1 mt-1 opacity-0 group-hover:opacity-100 transition-opacity ${isUser ? 'justify-end' : 'justify-start'}`}>
          {!isUser && (
            <>
              <button onClick={handleCopy} className="p-1 rounded hover:bg-white/5 transition-colors" aria-label="Copy">
                {copied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3 text-gray-500" />}
              </button>
              <button onClick={onRegenerate} className="p-1 rounded hover:bg-white/5 transition-colors" aria-label="Regenerate">
                <RefreshCw className="w-3 h-3 text-gray-500" />
              </button>
            </>
          )}
          {isUser && (
            <button onClick={() => { setIsEditing(true); setEditContent(message.content); }} className="p-1 rounded hover:bg-white/5 transition-colors" aria-label="Edit">
              <Pen className="w-3 h-3 text-gray-500" />
            </button>
          )}
          <button onClick={() => onToggleFavorite(message.id)} className="p-1 rounded hover:bg-white/5 transition-colors" aria-label="Favorite">
            <Star className={`w-3 h-3 ${message.favorited ? 'text-yellow-400' : 'text-gray-500'}`} />
          </button>
          <button onClick={() => onDelete(message.id)} className="p-1 rounded hover:bg-red-500/20 transition-colors" aria-label="Delete">
            <Trash2 className="w-3 h-3 text-gray-500 hover:text-red-400" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

export default ChatMessage;
