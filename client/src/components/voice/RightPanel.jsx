import React, { useRef, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';

const formatTime = (ts) => {
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

const MarkdownContent = ({ text }) => (
  <div className="markdown-content text-[11px] sm:text-xs leading-relaxed" style={{ color: 'var(--text-primary)' }}>
    <ReactMarkdown
      components={{
        p: ({ children }) => <p className="my-1">{children}</p>,
        a: ({ href, children }) => (
          <a href={href} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--accent)' }}>
            {children}
          </a>
        ),
        code: ({ className, children, ...props }) => {
          const isInline = !className;
          if (isInline) {
            return (
              <code className="px-1 py-0.5 rounded text-[0.85em]" style={{ background: 'color-mix(in srgb, var(--accent) 10%, transparent)', color: 'var(--accent)' }}>
                {children}
              </code>
            );
          }
          return (
            <pre className="p-3 rounded-lg overflow-x-auto text-xs max-w-full" style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--border)' }}>
              <code className={className} {...props}>{children}</code>
            </pre>
          );
        },
        blockquote: ({ children }) => (
          <blockquote className="pl-3 my-2 italic" style={{ borderColor: 'var(--accent)', color: 'var(--text-secondary)' }}>
            {children}
          </blockquote>
        ),
        ul: ({ children }) => <ul className="pl-4 my-1 space-y-0.5">{children}</ul>,
        ol: ({ children }) => <ol className="pl-4 my-1 space-y-0.5">{children}</ol>,
        li: ({ children }) => <li className="text-xs">{children}</li>,
        hr: () => <hr className="my-3 border-t" style={{ borderColor: 'var(--border)' }} />,
        img: ({ src, alt }) => (
          <img src={src} alt={alt || ''} className="max-w-full h-auto rounded-lg my-2" loading="lazy" />
        ),
      }}
    >
      {text}
    </ReactMarkdown>
  </div>
);

const MessageBubble = ({ entry, timestamp }) => {
  const isAI = entry.type === 'ai';
  const isError = entry.type === 'error';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.25 }}
      className={`flex items-start gap-2 ${isAI ? '' : 'flex-row-reverse'} ${isError ? 'justify-center' : ''}`}
    >
      {isAI && (
        <div className="w-6 h-6 md:w-7 md:h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5" style={{ background: 'color-mix(in srgb, var(--accent) 12%, transparent)' }}>
          <svg viewBox="0 0 16 16" width="11" height="11" className="md:w-[13px] md:h-[13px]" fill="none" stroke="var(--accent)" strokeWidth="1.5">
            <rect x="4" y="5" width="8" height="7" rx="2" />
            <circle cx="6.5" cy="8" r="1" fill="var(--accent)" />
            <circle cx="9.5" cy="8" r="1" fill="var(--accent)" />
            <line x1="6" y1="4" x2="6" y2="3" /><line x1="8" y1="3.5" x2="8" y2="2.5" /><line x1="10" y1="4" x2="10" y2="3" />
          </svg>
        </div>
      )}

      <div className={`max-w-[88%] sm:max-w-[85%] ${isAI ? 'chat-bubble-ai' : isError ? '' : 'chat-bubble-user'} ${isError ? 'text-center' : ''} px-3 py-2 md:px-3.5 md:py-2.5`}>
        {isError ? (
          <p className="text-xs" style={{ color: '#ff6666' }}>{entry.text}</p>
        ) : (
          <>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[9px] md:text-[10px] font-semibold tracking-wide uppercase" style={{ color: isAI ? 'var(--accent)' : 'var(--text-secondary)' }}>
                {isAI ? 'JARVIS' : 'You'}
              </span>
              {timestamp && (
                <span className="text-[8px] md:text-[9px]" style={{ color: 'var(--text-muted)' }}>{timestamp}</span>
              )}
            </div>
            <MarkdownContent text={entry.text} />
          </>
        )}
      </div>
    </motion.div>
  );
};

const RightPanel = ({ conversation, isDark }) => {
  const bottomRef = useRef(null);
  const scrollContainerRef = useRef(null);
  const timestampsRef = useRef(new Map());
  const [, forceUpdate] = useState(0);

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  }, [conversation]);

  useEffect(() => {
    if (conversation.length === 0) {
      timestampsRef.current.clear();
    } else {
      let changed = false;
      conversation.forEach((_, i) => {
        if (!timestampsRef.current.has(i)) {
          timestampsRef.current.set(i, Date.now());
          changed = true;
        }
      });
      if (changed) forceUpdate(n => n + 1);
    }
  }, [conversation]);

  return (
    <div className="h-full flex flex-col panel-glass rounded-xl md:rounded-2xl overflow-hidden" style={{ boxShadow: 'var(--shadow)' }}>
      <div className="flex-none flex items-center gap-2 px-3 md:px-4 py-2.5 md:py-3 border-b" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <svg viewBox="0 0 16 16" width="12" height="12" className="md:w-[14px] md:h-[14px] shrink-0" fill="none" stroke="var(--accent)" strokeWidth="1.5">
            <path d="M5 11.5V4l7 3.75L5 11.5z" />
          </svg>
          <span className="text-[10px] md:text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
            Conversation
          </span>
          {conversation.length > 0 && (
            <span className="text-[9px] md:text-[10px] px-1.5 py-0.5 rounded-full shrink-0" style={{ background: 'color-mix(in srgb, var(--accent) 10%, transparent)', color: 'var(--accent)' }}>
              {conversation.length}
            </span>
          )}
        </div>
      </div>

      <div
        ref={scrollContainerRef}
        className="flex-1 overflow-y-auto custom-scrollbar px-2 md:px-3 py-2 md:py-3 space-y-2.5 md:space-y-3"
        style={{ overscrollBehavior: 'contain' }}
      >
        {conversation.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center px-4 md:px-6">
            <svg viewBox="0 0 24 24" width="28" height="28" className="md:w-8 md:h-8" fill="none" stroke="var(--text-muted)" strokeWidth="1" opacity="0.3">
              <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
            </svg>
            <p className="text-[11px] md:text-xs mt-2 md:mt-3" style={{ color: 'var(--text-muted)' }}>No messages yet.</p>
            <p className="text-[9px] md:text-[10px] mt-1" style={{ color: 'var(--text-muted)', opacity: 0.6 }}>Tap the robot to start speaking.</p>
          </div>
        ) : (
          <>
            {conversation.map((entry, i) => (
              <MessageBubble
                key={`${entry.type}-${i}`}
                entry={entry}
                timestamp={formatTime(timestampsRef.current.get(i) || Date.now())}
              />
            ))}
          </>
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
};

export default RightPanel;
