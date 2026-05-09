// Main Application Logic

let currentChannel = 'general';
let currentDM = null;
let loadedChannels = [];
let loadedUsers = [];
let latestMessages = [];

async function initializeApp() {
    await initializeAuthState();
    updateUserDisplay();
    await Promise.all([loadChannels(), loadUsers()]);
    await loadMessages(currentChannel);
    document.getElementById('messageInput').addEventListener('keypress', handleKeyPress);
    scrollMessagesToBottom();
}

function updateUserDisplay() {
    const currentUser = getCurrentUser();
    const userNameEl = document.getElementById('currentUsername');
    const profileNameEl = document.getElementById('profileName');
    const profileImageEl = document.getElementById('profileImage');
    const profileStatusEl = document.getElementById('currentStatus');

    if (userNameEl) userNameEl.textContent = currentUser.username;
    if (profileNameEl) profileNameEl.textContent = currentUser.username;
    if (profileStatusEl) profileStatusEl.textContent = currentUser.status || (currentUser.isGuest ? 'Guest Mode' : 'Ready to chat');
    if (profileImageEl) {
        profileImageEl.src = currentUser.avatar || 'https://via.placeholder.com/150';
    }
}

async function loadChannels() {
    try {
        loadedChannels = await api.getChannels();
        const channelsList = document.getElementById('channelsList');
        channelsList.innerHTML = '';

        loadedChannels.forEach(channel => {
            const li = document.createElement('li');
            li.className = 'channel-item';
            if (channel.id === currentChannel) {
                li.classList.add('active');
            }
            li.innerHTML = `<i class="fas fa-hashtag"></i> ${channel.name}`;
            li.onclick = () => selectChannel(li, channel.id);
            channelsList.appendChild(li);
        });
    } catch (error) {
        console.error('Failed to load channels:', error);
        showToast('Unable to load channels', 'danger');
    }
}

async function loadUsers() {
    try {
        loadedUsers = await api.getUsers();
        const dmList = document.getElementById('dmList');
        dmList.innerHTML = '';

        loadedUsers.forEach(user => {
            const li = document.createElement('li');
            li.className = 'dm-item';
            li.innerHTML = `
                <div class="avatar-sm">
                    <i class="fas fa-user"></i>
                </div>
                <span>${user.username}</span>
            `;
            li.onclick = () => selectDM(li, user.id);
            dmList.appendChild(li);
        });
    } catch (error) {
        console.error('Failed to load users:', error);
        showToast('Unable to load direct message users', 'warning');
    }
}

function selectChannel(element, channelId) {
    document.querySelectorAll('.channel-item').forEach(item => item.classList.remove('active'));
    if (element) element.classList.add('active');
    currentChannel = channelId;
    currentDM = null;
    loadMessages(channelId);
    updateChatHeader(channelId);
}

function selectDM(element, userId) {
    document.querySelectorAll('.channel-item, .dm-item').forEach(item => item.classList.remove('active'));
    if (element) element.classList.add('active');
    currentChannel = null;
    currentDM = userId;
    loadMessages(userId);
    updateDMHeader(userId);
}

function updateChatHeader(channelId) {
    const channel = loadedChannels.find(c => c.id === channelId);
    if (!channel) return;
    document.getElementById('chatTitle').innerHTML = `<i class="fas fa-hashtag"></i> ${channel.name}`;
    document.getElementById('chatDescription').textContent = channel.description || 'Channel';
}

function updateDMHeader(userId) {
    const user = loadedUsers.find(u => u.id === userId);
    if (!user) return;
    document.getElementById('chatTitle').innerHTML = `<i class="fas fa-user"></i> ${user.username}`;
    document.getElementById('chatDescription').textContent = user.online ? 'Online' : 'Offline';
}

async function loadMessages(targetId) {
    const messagesContainer = document.getElementById('messagesContainer');

    try {
        let messages = [];
        if (currentChannel) {
            messages = await api.getChannelMessages(currentChannel);
        } else if (currentDM) {
            messages = await api.getDirectMessages(currentDM);
        }

        latestMessages = messages;

        if (!messages.length) {
            messagesContainer.innerHTML = `
                <div class="welcome-message">
                    <div class="welcome-icon">
                        <i class="fas fa-comments"></i>
                    </div>
                    <h4>No messages yet</h4>
                    <p>Start the conversation!</p>
                </div>
            `;
        } else {
            messagesContainer.innerHTML = '';
            messages.forEach(displayMessage);
        }

        scrollMessagesToBottom();
    } catch (error) {
        console.error('Failed to load messages:', error);
        showToast('Failed to load messages', 'danger');
    }
}

function displayMessage(message) {
    const messagesContainer = document.getElementById('messagesContainer');
    const currentUser = getCurrentUser();
    const isOwn = message.senderId === currentUser.id;

    const messageEl = document.createElement('div');
    messageEl.className = `message ${isOwn ? 'own' : ''}`;

    let contentHtml = `
        <div class="message-avatar" style="background: ${getUserAvatarColor(message.senderId)}">
            ${getInitials(message.senderName || 'U')}
        </div>
        <div class="message-content">
            <div class="message-header">
                <span class="message-author">${message.senderName || 'Unknown'}</span>
                <span class="message-time">${formatTime(message.timestamp)}</span>
            </div>
    `;

    if (message.text) {
        contentHtml += `<div class="message-text">${escapeHtml(message.text)}</div>`;
    }

    if (message.image) {
        contentHtml += `<img src="${message.image}" class="message-image" onclick="viewImage(this.src)">`;
    }

    contentHtml += `</div>`;
    messageEl.innerHTML = contentHtml;
    messagesContainer.appendChild(messageEl);
}

async function sendMessage() {
    const input = document.getElementById('messageInput');
    const filePreview = document.getElementById('filePreview');
    const text = input.value.trim();
    let image = null;

    const imageEl = filePreview.querySelector('img');
    if (imageEl) {
        image = imageEl.src;
    }

    if (!text && !image) {
        showToast('Type a message or upload an image', 'warning');
        return;
    }

    try {
        if (currentChannel) {
            await api.sendChannelMessage(currentChannel, text, image);
        } else if (currentDM) {
            await api.sendDirectMessage(currentDM, text, image);
        } else {
            showToast('Please select a channel or user', 'warning');
            return;
        }

        input.value = '';
        filePreview.innerHTML = '';
        await loadMessages(currentChannel || currentDM);
    } catch (error) {
        console.error('Failed to send message:', error);
        showToast(error.message || 'Failed to send message', 'danger');
    }
}

function handleKeyPress(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
}

function attachFile() {
    document.getElementById('fileInput').click();
}

function previewFile() {
    const file = document.getElementById('fileInput').files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
        showToast('Please select an image file', 'warning');
        return;
    }

    fileToBase64(file).then(base64 => {
        const preview = document.getElementById('filePreview');
        preview.innerHTML = `
            <div style="position: relative; display: inline-block;">
                <img src="${base64}" style="max-width: 150px; max-height: 150px; border-radius: 5px;">
                <button type="button" class="btn btn-sm btn-close" style="position: absolute; top: -10px; right: -10px;" onclick="clearFilePreview()"></button>
            </div>
        `;
    });
}

function clearFilePreview() {
    document.getElementById('fileInput').value = '';
    document.getElementById('filePreview').innerHTML = '';
}

function viewImage(src) {
    const img = new Image();
    img.onload = function() {
        const win = window.open();
        win.document.write('<img src="' + src + '" style="max-width: 100%; max-height: 100%;">');
    };
    img.src = src;
}

function createChannel() {
    requireAuth(() => {
        new bootstrap.Modal(document.getElementById('createChannelModal')).show();
    });
}

async function createChannelSubmit() {
    const name = document.getElementById('channelName').value.trim();
    const description = document.getElementById('channelDesc').value.trim();

    if (!name) {
        showToast('Channel name is required', 'warning');
        return;
    }

    try {
        await api.createChannel(name, description);
        showToast(`Channel #${name} created!`, 'success');
        document.getElementById('channelName').value = '';
        document.getElementById('channelDesc').value = '';
        bootstrap.Modal.getInstance(document.getElementById('createChannelModal')).hide();
        await loadChannels();
    } catch (error) {
        console.error('Failed to create channel:', error);
        showToast(error.message || 'Failed to create channel', 'danger');
    }
}

function startDirectMessage() {
    if (!loadedUsers.length) {
        showToast('No users available to message yet', 'info');
        return;
    }

    const usernames = loadedUsers.map(user => user.username).join(', ');
    const targetUsername = prompt(`Enter a username to message:\n${usernames}`);
    if (!targetUsername) return;

    const user = loadedUsers.find(u => u.username.toLowerCase() === targetUsername.toLowerCase());
    if (!user) {
        showToast('User not found', 'warning');
        return;
    }

    selectDM(null, user.id);
    showToast(`Direct message opened with ${user.username}`, 'success');
}

function searchMessages() {
    if (!latestMessages.length) {
        showToast('No messages loaded to search', 'info');
        return;
    }

    const searchTerm = prompt('Search messages:');
    if (!searchTerm) return;

    const results = latestMessages.filter(msg => msg.text && msg.text.toLowerCase().includes(searchTerm.toLowerCase()));
    showToast(`Found ${results.length} matching message(s)`, 'success');
}

function renderMembersPanel() {
    const membersList = document.getElementById('membersList');
    const currentUser = getCurrentUser();
    const users = [currentUser, ...loadedUsers.filter(user => user.id !== currentUser.id)];

    if (!membersList) return;
    membersList.innerHTML = '';

    users.forEach(user => {
        const item = document.createElement('div');
        item.className = 'member-item';
        item.innerHTML = `
            <div class="member-avatar" style="background: ${getUserAvatarColor(user.id)}">
                ${getInitials(user.username)}
            </div>
            <div class="member-info">
                <span class="member-name">${user.username}</span>
                <span class="member-role">${user.online ? 'Online' : 'Offline'}</span>
            </div>
        `;
        item.addEventListener('click', () => selectDM(item, user.id));
        membersList.appendChild(item);
    });
}

function showMembers() {
    renderMembersPanel();
    const panel = document.querySelector('.members-panel');
    panel.classList.remove('d-none');
    panel.classList.add('show');
}

function hideMembers() {
    const panel = document.querySelector('.members-panel');
    panel.classList.remove('show');
    panel.classList.add('d-none');
}

function populateUserProfile() {
    const currentUser = getCurrentUser();
    document.getElementById('profileName').textContent = currentUser.username;
    document.getElementById('profileStatus').textContent = currentUser.status || 'Ready to chat';
    document.getElementById('profileEditUsername').value = currentUser.username;
    document.getElementById('profileEditStatus').value = currentUser.status || '';
    document.getElementById('profileEditAbout').value = currentUser.about || '';
    document.getElementById('profileImage').src = currentUser.avatar || 'https://via.placeholder.com/150';
    document.getElementById('profileAvatarPreview').style.backgroundImage = currentUser.avatar ? `url('${currentUser.avatar}')` : 'none';
    document.getElementById('profileAvatarPreview').classList.toggle('has-avatar', !!currentUser.avatar);

    const messages = getLocalStorage('messages') || [];
    const directMessages = getLocalStorage('directmessages') || [];
    const profileMessages = messages.filter(m => m.senderId === currentUser.id).length;
    const dmCount = directMessages.filter(dm => dm.senderId === currentUser.id || dm.recipientId === currentUser.id).length;
    document.getElementById('profileMessageCount').textContent = profileMessages;
    document.getElementById('profileChannelCount').textContent = loadedChannels.length;
    document.getElementById('profileDirectCount').textContent = dmCount;
}

function previewProfileImage() {
    const file = document.getElementById('profileImageInput').files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
        showToast('Please choose a valid image file', 'warning');
        return;
    }

    fileToBase64(file).then(base64 => {
        document.getElementById('profileImage').src = base64;
        document.getElementById('profileAvatarPreview').style.backgroundImage = `url('${base64}')`;
        document.getElementById('profileAvatarPreview').classList.add('has-avatar');
    });
}

async function saveProfile(event) {
    event.preventDefault();
    const currentUser = getCurrentUser();
    const username = document.getElementById('profileEditUsername').value.trim();
    const status = document.getElementById('profileEditStatus').value.trim();
    const about = document.getElementById('profileEditAbout').value.trim();
    const avatar = document.getElementById('profileImage').src;

    if (!username || username.length < 3) {
        showToast('Display name must be at least 3 characters', 'warning');
        return;
    }

    try {
        const updated = await api.updateUser(currentUser.id, username, avatar, status, about);
        setCurrentUser({ ...currentUser, username: updated.username, avatar: updated.avatar, status: updated.status, about: updated.about });
        updateUserDisplay();
        populateUserProfile();
        showToast('Profile saved successfully', 'success');
    } catch (error) {
        console.error('Profile save error:', error);
        showToast(error.message || 'Could not save profile', 'danger');
    }
}

function openUserProfile() {
    populateUserProfile();
    new bootstrap.Modal(document.getElementById('userProfileModal')).show();
}

function openSettings() {
    showToast('Settings coming soon!', 'info');
}

function showSettings() {
    showToast('Channel settings coming soon!', 'info');
}

function formatText(format) {
    const input = document.getElementById('messageInput');
    const start = input.selectionStart;
    const end = input.selectionEnd;
    const text = input.value;
    const selectedText = text.substring(start, end);

    if (!selectedText) return;

    let formatted = selectedText;
    if (format === 'bold') {
        formatted = `**${selectedText}**`;
    } else if (format === 'italic') {
        formatted = `*${selectedText}*`;
    }

    input.value = text.substring(0, start) + formatted + text.substring(end);
    input.focus();
    input.setSelectionRange(start + formatted.length, start + formatted.length);
}

function insertEmoji() {
    const input = document.getElementById('messageInput');
    input.value += '😊';
    input.focus();
}

function scrollMessagesToBottom() {
    const container = document.getElementById('messagesContainer');
    container.scrollTop = container.scrollHeight;
}

document.addEventListener('DOMContentLoaded', initializeApp);
