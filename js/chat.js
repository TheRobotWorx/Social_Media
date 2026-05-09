// Chat-specific functionality

/**
 * Initialize chat features
 */
function initializeChat() {
    // Update messages periodically (polling for demo purposes)
    setInterval(updateMessageDisplay, 1000);
    
    // Handle typing indicator
    let typingTimeout;
    document.getElementById('messageInput').addEventListener('input', function() {
        clearTimeout(typingTimeout);
        showTypingIndicator();
        
        typingTimeout = setTimeout(() => {
            hideTypingIndicator();
        }, 3000);
    });
}

/**
 * Show typing indicator
 */
function showTypingIndicator() {
    // Demo: Could show "User is typing..." indicator
}

/**
 * Hide typing indicator
 */
function hideTypingIndicator() {
    // Demo: Hide typing indicator
}

/**
 * Update message display
 */
function updateMessageDisplay() {
    // In a real app, this would fetch new messages from a server
    // For demo purposes, we just update the display
}

/**
 * Edit message
 */
function editMessage(messageId) {
    const messages = getLocalStorage('messages') || [];
    const message = messages.find(m => m.id === messageId);
    
    if (!message) return;
    
    const currentUser = getCurrentUser();
    if (message.senderId !== currentUser.id) {
        showToast('You can only edit your own messages', 'warning');
        return;
    }
    
    const newText = prompt('Edit message:', message.text);
    if (!newText) return;
    
    message.text = newText;
    message.edited = true;
    message.editedAt = Date.now();
    
    setLocalStorage('messages', messages);
    loadMessages(currentChannel);
    
    showToast('Message updated', 'success');
}

/**
 * Delete message
 */
function deleteMessage(messageId) {
    if (!confirm('Delete this message?')) return;
    
    const messages = getLocalStorage('messages') || [];
    const messageIndex = messages.findIndex(m => m.id === messageId);
    
    if (messageIndex === -1) return;
    
    const message = messages[messageIndex];
    const currentUser = getCurrentUser();
    
    if (message.senderId !== currentUser.id) {
        showToast('You can only delete your own messages', 'warning');
        return;
    }
    
    messages.splice(messageIndex, 1);
    setLocalStorage('messages', messages);
    loadMessages(currentChannel);
    
    showToast('Message deleted', 'success');
}

/**
 * React to message
 */
function reactToMessage(messageId, emoji) {
    const messages = getLocalStorage('messages') || [];
    const message = messages.find(m => m.id === messageId);
    
    if (!message) return;
    
    if (!message.reactions) {
        message.reactions = {};
    }
    
    if (!message.reactions[emoji]) {
        message.reactions[emoji] = [];
    }
    
    const currentUser = getCurrentUser();
    const hasReacted = message.reactions[emoji].includes(currentUser.id);
    
    if (hasReacted) {
        message.reactions[emoji] = message.reactions[emoji].filter(id => id !== currentUser.id);
    } else {
        message.reactions[emoji].push(currentUser.id);
    }
    
    setLocalStorage('messages', messages);
    loadMessages(currentChannel);
}

/**
 * Reply to message
 */
function replyToMessage(messageId) {
    const messages = getLocalStorage('messages') || [];
    const message = messages.find(m => m.id === messageId);
    
    if (!message) return;
    
    const input = document.getElementById('messageInput');
    input.value = `@${message.senderName}: `;
    input.focus();
}

/**
 * Share message
 */
function shareMessage(messageId) {
    const messages = getLocalStorage('messages') || [];
    const message = messages.find(m => m.id === messageId);
    
    if (!message) return;
    
    const shareUrl = `${window.location.origin}${window.location.pathname}?msg=${messageId}`;
    
    if (navigator.share) {
        navigator.share({
            title: 'CHATZ Message',
            text: message.text,
            url: shareUrl
        });
    } else {
        // Fallback: copy to clipboard
        navigator.clipboard.writeText(shareUrl);
        showToast('Link copied to clipboard', 'success');
    }
}

/**
 * Pin message
 */
function pinMessage(messageId) {
    const messages = getLocalStorage('messages') || [];
    const message = messages.find(m => m.id === messageId);
    
    if (!message) return;
    
    const currentUser = getCurrentUser();
    if (!currentUser.isAdmin) {
        showToast('Only admins can pin messages', 'warning');
        return;
    }
    
    message.pinned = !message.pinned;
    setLocalStorage('messages', messages);
    
    showToast(message.pinned ? 'Message pinned' : 'Message unpinned', 'success');
}

/**
 * Get pinned messages
 */
function getPinnedMessages(channelId) {
    const messages = getChannelMessages(channelId);
    return messages.filter(m => m.pinned);
}

/**
 * Mark as read
 */
function markAsRead(messageId) {
    const messages = getLocalStorage('messages') || [];
    const message = messages.find(m => m.id === messageId);
    
    if (!message) return;
    
    if (!message.readBy) {
        message.readBy = [];
    }
    
    const currentUser = getCurrentUser();
    if (!message.readBy.includes(currentUser.id)) {
        message.readBy.push(currentUser.id);
        setLocalStorage('messages', messages);
    }
}

/**
 * Get unread messages count
 */
function getUnreadCount(channelId) {
    const messages = getChannelMessages(channelId);
    const currentUser = getCurrentUser();
    
    return messages.filter(msg => {
        return !msg.readBy || !msg.readBy.includes(currentUser.id);
    }).length;
}

/**
 * Search in channel
 */
function searchInChannel(channelId, term) {
    const messages = getChannelMessages(channelId);
    
    return messages.filter(msg => 
        (msg.text && msg.text.toLowerCase().includes(term.toLowerCase())) ||
        (msg.senderName && msg.senderName.toLowerCase().includes(term.toLowerCase()))
    );
}

/**
 * Get messages from time range
 */
function getMessagesInTimeRange(channelId, startTime, endTime) {
    const messages = getChannelMessages(channelId);
    
    return messages.filter(msg => 
        msg.timestamp >= startTime && msg.timestamp <= endTime
    );
}

/**
 * Export messages
 */
function exportMessages(channelId) {
    const messages = getChannelMessages(channelId);
    const channel = getAllChannels().find(c => c.id === channelId);
    
    const csv = [
        ['Timestamp', 'Author', 'Message'],
        ...messages.map(msg => [
            new Date(msg.timestamp).toISOString(),
            msg.senderName,
            msg.text || '[Image]'
        ])
    ]
    .map(row => row.map(cell => `"${cell}"`).join(','))
    .join('\n');
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${channel.name}-messages.csv`;
    a.click();
    
    showToast('Messages exported', 'success');
}

/**
 * Get message statistics
 */
function getMessageStats(channelId) {
    const messages = getChannelMessages(channelId);
    const stats = {
        total: messages.length,
        users: new Set(messages.map(m => m.senderId)).size,
        images: messages.filter(m => m.image).length,
        edited: messages.filter(m => m.edited).length
    };
    
    return stats;
}

/**
 * Initialize chat when page loads
 */
document.addEventListener('DOMContentLoaded', () => {
    if (document.body.classList.contains('chat-page')) {
        initializeChat();
    }
});
