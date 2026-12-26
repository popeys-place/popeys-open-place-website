import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL = 'https://xcariphntrpiwprxvjpq.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_Fp0z6sz8VNWYrFLpkHJwhQ_Lt6HRe8L';
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const root = document.querySelector('#pop-social');
if (!root) throw new Error('POP social panel mount was not found.');

root.innerHTML = `
  <div class="pop-social-heading"><div><p class="eyebrow">THE POP COMMUNITY</p><h2>YOUR PEOPLE.<br><em>YOUR PLACE.</em></h2><p>Sign in to find friends by POP tag, manage requests and chat across the POP community.</p></div><div class="pop-social-mark">POP<br><small>FRIENDS</small></div></div>
  <div class="pop-social-card" id="pop-auth">
    <h3>PLAYER LOGIN</h3><p class="pop-social-help">Use the email and password linked to your POP account.</p>
    <form id="pop-auth-form"><label id="pop-display-name-label">Display name (new accounts)<input id="pop-display-name" type="text" autocomplete="nickname" minlength="2" maxlength="40" placeholder="What should other POP members call you?"></label><label>Email<input id="pop-email" type="email" autocomplete="email" required></label><label>Password<input id="pop-password" type="password" autocomplete="current-password" minlength="6" required></label><div class="pop-social-actions"><button class="button" type="submit">SIGN IN</button><button class="button secondary" type="button" id="pop-signup">CREATE ACCOUNT</button><button class="button secondary" type="button" id="pop-forgot">FORGOT PASSWORD?</button></div></form><div class="pop-auth-divider"><span>OR CONTINUE WITH</span></div><div class="pop-auth-providers" aria-label="Other sign-in options"><button class="button secondary" type="button" data-pop-oauth="apple">Apple</button><button class="button secondary" type="button" data-pop-oauth="google">Google</button><button class="button secondary" type="button" data-pop-oauth="facebook">Facebook</button><button class="button secondary" type="button" data-pop-oauth="azure">Microsoft</button></div><p class="pop-social-message" id="pop-auth-message" role="status"></p>
  </div>
  <div id="pop-member" hidden>
    <div class="pop-social-toolbar"><div class="pop-account-identity"><div id="pop-account-avatar" class="pop-avatar-render" aria-hidden="true">🐔</div><div><span class="pop-social-kicker">SIGNED IN AS</span><strong id="pop-account-label"></strong><small id="pop-account-tag" class="pop-account-tag"></small></div></div><button class="button secondary" id="pop-signout" type="button">SIGN OUT</button></div>
    <section class="pop-social-card" id="pop-profile-card"><h3>YOUR POP PROFILE</h3><p class="pop-social-help">Your display name is what other members see. Your POP tag stays the same.</p><form id="pop-display-name-form" class="pop-inline-form"><input id="pop-current-display-name" type="text" minlength="2" maxlength="40" autocomplete="nickname" aria-label="Display name" required><button class="button" type="submit">SAVE NAME</button></form><p class="pop-social-message" id="pop-display-name-message" role="status" aria-live="polite"></p>
      <div class="pop-default-avatars"><h4>CHOOSE A POP CREATURE</h4><p class="pop-social-help">Pick a default creature portrait. These choices are available straight away.</p><div class="pop-avatar-options" role="group" aria-label="Default POP creature avatars">
        <button type="button" class="pop-avatar-choice" data-avatar="chook" aria-pressed="false"><span>🐔</span><small>Chook</small></button>
        <button type="button" class="pop-avatar-choice" data-avatar="boar" aria-pressed="false"><span>🐗</span><small>Boar</small></button>
        <button type="button" class="pop-avatar-choice" data-avatar="roo" aria-pressed="false"><span>🦘</span><small>Roo</small></button>
        <button type="button" class="pop-avatar-choice" data-avatar="galah" aria-pressed="false"><span>🦜</span><small>Galah</small></button>
        <button type="button" class="pop-avatar-choice" data-avatar="cockatoo" aria-pressed="false"><span>🦤</span><small>Cockatoo</small></button>
        <button type="button" class="pop-avatar-choice" data-avatar="red-ant" aria-pressed="false"><span>🐜</span><small>Red Ant</small></button>
      </div><p class="pop-social-message" id="pop-default-avatar-message" role="status" aria-live="polite"></p></div>
      <div class="pop-avatar-upload"><h4>UPLOAD YOUR OWN PICTURE</h4><p class="pop-social-help">Upload a JPEG, PNG or WebP image (maximum 5 MB). Your picture stays private until the automatic check approves it.</p><form id="pop-avatar-form"><label for="pop-avatar-file">Choose a picture</label><input id="pop-avatar-file" type="file" accept="image/jpeg,image/png,image/webp" required><button class="button" type="submit">UPLOAD & CHECK</button></form><p class="pop-social-message" id="pop-avatar-message" role="status" aria-live="polite"></p></div></section>
    <div class="pop-social-columns">
      <section class="pop-social-card"><h3>FIND A PLAYER</h3><p class="pop-social-help">Enter their exact POP tag, for example POP001.</p><form id="pop-search-form" class="pop-inline-form"><input id="pop-search-tag" aria-label="POP tag" placeholder="POP000" maxlength="20" required><button class="button" type="submit">SEARCH</button></form><div id="pop-search-results" class="pop-social-results" aria-live="polite"></div><p class="pop-social-message" id="pop-search-message" role="status" aria-live="polite"></p></section>
      <section class="pop-social-card"><h3>FRIEND REQUESTS</h3><div id="pop-requests" class="pop-social-results">Loading requests…</div></section>
      <section class="pop-social-card"><h3>YOUR FRIENDS</h3><div id="pop-friends" class="pop-social-results">Loading friends…</div></section>
      <section class="pop-social-card pop-chat-card"><h3 id="pop-chat-title">PRIVATE CHAT</h3><p class="pop-social-help" id="pop-chat-hint">Choose a friend to open a private conversation.</p><div id="pop-chat-messages" class="pop-chat-messages" aria-live="polite"></div><p id="pop-chat-typing" class="pop-typing-indicator" aria-live="polite" hidden></p><form id="pop-chat-form" class="pop-chat-compose"><input id="pop-chat-input" maxlength="4000" placeholder="Write a message…" aria-label="Message" disabled required><button class="button" type="submit" disabled>SEND</button></form></section>
    </div>
    <p class="pop-social-message" id="pop-member-message" role="status"></p>
  </div>`;

const $ = (selector) => root.querySelector(selector);
let currentUser = null;
let selectedFriend = null;
let messageChannel = null;
let typingChannelReady = false;
let presenceChannel = null;
let typingTimeout = null;
let remoteTypingTimeout = null;
let refreshTimer = null;

function status(selector, message, isError = false) {
  const el = $(selector); el.textContent = message || ''; el.classList.toggle('is-error', isError);
}
function avatarEmoji(key) {
  return ({ chook: '🐔', boar: '🐗', roo: '🦘', galah: '🦜', cockatoo: '🦤', 'red-ant': '🐜' })[key] || '🐔';
}
function safeText(value) {
  const el = document.createElement('span'); el.textContent = value ?? ''; return el.innerHTML;
}
function showSignedOut() {
  currentUser = null; selectedFriend = null;
  $('#pop-auth').hidden = false; $('#pop-member').hidden = true;
  stopLiveUpdates();
}
function stopLiveUpdates() {
  if (refreshTimer) clearInterval(refreshTimer);
  refreshTimer = null;
  if (messageChannel) supabase.removeChannel(messageChannel);
  if (presenceChannel) supabase.removeChannel(presenceChannel);
  messageChannel = null; presenceChannel = null;
}
async function setPresence(online) {
  if (!currentUser) return;
  const { error } = await supabase.from('player_presence').upsert({
    user_id: currentUser.id, is_online: online, current_game: 'Popey’s Open Place',
    last_seen_at: new Date().toISOString(), updated_at: new Date().toISOString()
  }, { onConflict: 'user_id' });
  if (error) console.warn('POP presence update:', error.message);
}
async function refreshFriends() {
  const { data, error } = await supabase.rpc('list_friends');
  if (error) { $('#pop-friends').textContent = 'Could not load friends.'; return; }
  if (!data?.length) { $('#pop-friends').textContent = 'No friends yet. Search by POP tag to add someone.'; return; }
  const ids = data.map(friend => friend.friend_user_id).filter(Boolean);
  const { data: profiles } = await supabase.from('player_profiles')
    .select('user_id,avatar_key,avatar_path,avatar_status')
    .in('user_id', ids);
  const profileById = new Map((profiles || []).map(profile => [profile.user_id, profile]));
  const avatarUrls = new Map();
  await Promise.all((profiles || []).filter(profile => profile.avatar_path && profile.avatar_status === 'approved')
    .map(async profile => {
      const { data: signed } = await supabase.storage.from('pop-profile-pictures').createSignedUrl(profile.avatar_path, 600);
      if (signed?.signedUrl) avatarUrls.set(profile.user_id, signed.signedUrl);
    }));
  $('#pop-friends').innerHTML = data.map(friend => {
    const profile = profileById.get(friend.friend_user_id);
    const imageUrl = avatarUrls.get(friend.friend_user_id);
    const avatar = imageUrl
      ? `<img src="${safeText(imageUrl)}" alt="" loading="lazy">`
      : `<span>${avatarEmoji(profile?.avatar_key)}</span>`;
    return `
    <div class="pop-result-row"><div class="pop-friend-identity"><div class="pop-avatar-render pop-avatar-small">${avatar}</div><div><strong>${safeText(friend.friend_display_name || friend.friend_toon_name || 'Player')}</strong><small>${safeText(friend.friend_pop_tag)} · Lv ${Number(friend.friend_level || 1)} · <i class="${friend.friend_is_online ? 'online' : 'offline'}">${friend.friend_is_online ? 'Online' : 'Offline'}</i></small></div></div><button type="button" class="pop-mini-button" data-chat="${safeText(friend.friend_user_id)}" data-name="${safeText(friend.friend_toon_name || friend.friend_pop_tag)}">CHAT</button></div>`;
  }).join('');
}
async function refreshRequests() {
  const { data, error } = await supabase.rpc('list_friend_requests');
  if (error) { $('#pop-requests').textContent = 'Could not load requests.'; return; }
  const incoming = (data || []).filter(item => item.direction === 'incoming' && item.request_status === 'pending');
  if (!incoming.length) { $('#pop-requests').textContent = 'No pending friend requests.'; return; }
  $('#pop-requests').innerHTML = incoming.map(item => `
    <div class="pop-result-row"><div><strong>${safeText(item.requester_toon_name || 'Player')}</strong><small>Wants to be your friend</small></div><div class="pop-row-actions"><button class="pop-mini-button" data-accept="${safeText(item.request_id)}">ACCEPT</button><button class="pop-mini-button muted" data-decline="${safeText(item.request_id)}">DECLINE</button></div></div>`).join('');
}
async function refreshSocial() {
  await Promise.all([refreshFriends(), refreshRequests()]);
}
async function loadConversation() {
  if (!currentUser || !selectedFriend) return;
  const { data, error } = await supabase.from('private_messages').select('id,sender_id,recipient_id,body,created_at,read_at').or(`and(sender_id.eq.${currentUser.id},recipient_id.eq.${selectedFriend.id}),and(sender_id.eq.${selectedFriend.id},recipient_id.eq.${currentUser.id})`).order('created_at', { ascending: true }).limit(100);
  if (error) { status('#pop-member-message', 'Could not load this conversation.', true); return; }
  const messages = data || [];
  $('#pop-chat-messages').innerHTML = messages.map(m => `<div class="pop-message ${m.sender_id === currentUser.id ? 'mine' : 'theirs'}"><p>${safeText(m.body)}</p><time>${new Date(m.created_at).toLocaleString()}</time></div>`).join('') || '<p class="pop-social-help">No messages yet. Say g’day!</p>';
  $('#pop-chat-messages').scrollTop = $('#pop-chat-messages').scrollHeight;
  const unread = messages.filter(m => m.recipient_id === currentUser.id && !m.read_at).map(m => m.id);
  if (unread.length) await supabase.rpc('mark_pop_messages_read', { p_message_ids: unread });
}
async function openConversation(id, name) {
  if (typingTimeout) clearTimeout(typingTimeout);
  if (remoteTypingTimeout) clearTimeout(remoteTypingTimeout);
  $('#pop-chat-typing').hidden = true;
  selectedFriend = { id, name };
  $('#pop-chat-title').textContent = 'CHAT · ' + name;
  $('#pop-chat-hint').textContent = 'Private conversation with ' + name;
  $('#pop-chat-input').disabled = false; $('#pop-chat-form button').disabled = false;
  await loadConversation();
  if (messageChannel) supabase.removeChannel(messageChannel);
  typingChannelReady = false;
  messageChannel = supabase.channel('pop-typing-' + [currentUser.id, id].sort().join('-'))
    .on('postgres_changes', { event: '*', schema: 'public', table: 'private_messages' }, payload => {
      const row = payload.new || payload.old;
      if (row && ((row.sender_id === currentUser.id && row.recipient_id === id) || (row.sender_id === id && row.recipient_id === currentUser.id))) loadConversation();
    })
    .on('broadcast', { event: 'typing' }, ({ payload }) => {
      if (!payload || payload.sender_id === currentUser.id || payload.sender_id !== id) return;
      $('#pop-chat-typing').textContent = payload.typing ? '✍️ ' + name + ' is typing…' : '';
      $('#pop-chat-typing').hidden = !payload.typing;
      if (remoteTypingTimeout) clearTimeout(remoteTypingTimeout);
      if (payload.typing) remoteTypingTimeout = setTimeout(() => { $('#pop-chat-typing').hidden = true; }, 2200);
    }).subscribe(status => { typingChannelReady = status === 'SUBSCRIBED'; });
}
async function enterMemberArea(user) {
  currentUser = user;
  $('#pop-auth').hidden = true; $('#pop-member').hidden = false;
  $('#pop-account-label').textContent = 'Loading profile…';
  $('#pop-account-tag').textContent = '';
  const { data: profile, error: profileError } = await supabase
    .from('player_profiles')
    .select('display_name,pop_tag,avatar_key,avatar_path,avatar_status')
    .eq('user_id', user.id)
    .maybeSingle();
  if (!profileError && profile) {
    $('#pop-account-label').textContent = profile.display_name || 'POP player';
    $('#pop-account-tag').textContent = profile.pop_tag || '';
    $('#pop-current-display-name').value = profile.display_name || '';
    const ownAvatar = $('#pop-account-avatar');
    ownAvatar.innerHTML = `<span>${avatarEmoji(profile.avatar_key)}</span>`;
    if (profile.avatar_path && profile.avatar_status === 'approved') {
      const { data: signed } = await supabase.storage.from('pop-profile-pictures').createSignedUrl(profile.avatar_path, 600);
      if (signed?.signedUrl) ownAvatar.innerHTML = `<img src="${safeText(signed.signedUrl)}" alt="" />`;
    }
    root.querySelectorAll('[data-avatar]').forEach(button => { const selected = button.dataset.avatar === (profile.avatar_key || 'chook'); button.classList.toggle('is-selected', selected); button.setAttribute('aria-pressed', String(selected)); });
  }
  await setPresence(true);
  await refreshSocial();
  if (presenceChannel) supabase.removeChannel(presenceChannel);
  presenceChannel = supabase.channel('pop-presence-' + user.id).on('postgres_changes', { event: '*', schema: 'public', table: 'player_presence' }, () => refreshFriends()).subscribe();
  if (refreshTimer) clearInterval(refreshTimer);
  refreshTimer = setInterval(() => { setPresence(true); refreshSocial(); }, 45000);
}

root.querySelectorAll('[data-pop-oauth]').forEach(button => {
  button.addEventListener('click', async () => {
    const provider = button.dataset.popOauth;
    root.querySelectorAll('[data-pop-oauth]').forEach(item => { item.disabled = true; });
    status('#pop-auth-message', `Connecting to ${provider === 'azure' ? 'Microsoft' : provider[0].toUpperCase() + provider.slice(1)}…`);
    const { error } = await supabase.auth.signInWithOAuth({ provider, options: { redirectTo: window.location.href.split('#')[0] } });
    if (error) {
      status('#pop-auth-message', error.message, true);
      root.querySelectorAll('[data-pop-oauth]').forEach(item => { item.disabled = false; });
    }
  });
});

$('#pop-auth-form').addEventListener('submit', async event => {
  event.preventDefault();
  status('#pop-auth-message', 'Signing in…');
  const { data, error } = await supabase.auth.signInWithPassword({ email: $('#pop-email').value.trim(), password: $('#pop-password').value });
  if (error) { status('#pop-auth-message', error.message, true); return; }
  status('#pop-auth-message', '');
  await enterMemberArea(data.user);
});
$('#pop-forgot').addEventListener('click', async () => {
  const email = $('#pop-email').value.trim();
  if (!email || !email.includes('@')) { status('#pop-auth-message', 'Enter your email address first.', true); return; }
  status('#pop-auth-message', 'Sending password reset email…');
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: 'https://popeys-open-place.pages.dev/password-reset.html'
  });
  if (error) { status('#pop-auth-message', error.message, true); return; }
  status('#pop-auth-message', 'If an account exists for that email, a reset link is on its way. Open it to choose a new password.');
});
$('#pop-signup').addEventListener('click', async () => {
  const email = $('#pop-email').value.trim(), password = $('#pop-password').value;
  const displayName = $('#pop-display-name').value.trim();
  if (displayName.length < 2) { status('#pop-auth-message', 'Choose a display name of at least 2 characters.', true); $('#pop-display-name').focus(); return; }
  if (!email || password.length < 6) { status('#pop-auth-message', 'Enter an email and a password of at least 6 characters.', true); return; }
  status('#pop-auth-message', 'Creating your account…');
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { display_name: displayName } }
  });
  if (error) {
    const duplicateName = error.code === '23505' || /player_profiles_display_name_unique_ci|duplicate key/i.test(error.message || '');
    status('#pop-auth-message', duplicateName ? 'That display name is already taken. Please choose another one.' : error.message, true);
    return;
  }
  if (data.session) await enterMemberArea(data.user);
  else status('#pop-auth-message', 'Account created. Check your email to confirm, then sign in.');
});
$('#pop-signout').addEventListener('click', async () => {
  await setPresence(false); await supabase.auth.signOut(); showSignedOut();
});
$('#pop-display-name-form').addEventListener('submit', async event => {
  event.preventDefault();
  const displayName = $('#pop-current-display-name').value.trim();
  if (displayName.length < 2) {
    status('#pop-display-name-message', 'Display name must be at least 2 characters.', true);
    return;
  }
  const saveButton = $('#pop-display-name-form button');
  saveButton.disabled = true;
  status('#pop-display-name-message', 'Saving display name…');
  try {
    const { error } = await supabase.from('player_profiles')
      .update({ display_name: displayName, updated_at: new Date().toISOString() })
      .eq('user_id', currentUser.id);
    if (error) {
      const duplicateName = error.code === '23505' || /player_profiles_display_name_unique_ci|duplicate key/i.test(error.message || '');
      status('#pop-display-name-message', duplicateName ? 'That display name is already taken. Please choose another one.' : 'Could not save your display name. Please try again.', true);
    } else {
      status('#pop-display-name-message', 'Display name updated!');
      await refreshFriends();
    }
  } catch (error) {
    status('#pop-display-name-message', 'Could not save your display name. Please try again.', true);
  } finally {
    saveButton.disabled = false;
  }
});
$('#pop-avatar-form').addEventListener('submit', async event => {
  event.preventDefault();
  if (!currentUser) return;
  const file = $('#pop-avatar-file').files?.[0];
  if (!file) { status('#pop-avatar-message', 'Choose a picture first.', true); return; }
  const allowed = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowed.includes(file.type)) { status('#pop-avatar-message', 'Please choose a JPEG, PNG or WebP image.', true); return; }
  if (file.size > 5 * 1024 * 1024) { status('#pop-avatar-message', 'The picture must be 5 MB or smaller.', true); return; }

  const button = $('#pop-avatar-form button');
  button.disabled = true;
  status('#pop-avatar-message', 'Uploading your picture privately…');
  const ext = file.type === 'image/jpeg' ? 'jpg' : file.type === 'image/png' ? 'png' : 'webp';
  const path = currentUser.id + '/' + crypto.randomUUID() + '.' + ext;
  try {
    const { error: uploadError } = await supabase.storage.from('pop-profile-pictures')
      .upload(path, file, { contentType: file.type, upsert: false });
    if (uploadError) throw uploadError;

    const { error: profileError } = await supabase.from('player_profiles')
      .update({ avatar_path: path, avatar_status: 'pending', avatar_reviewed_at: null, avatar_reviewed_by: null, updated_at: new Date().toISOString() })
      .eq('user_id', currentUser.id);
    if (profileError) {
      await supabase.storage.from('pop-profile-pictures').remove([path]);
      throw profileError;
    }

    status('#pop-avatar-message', 'Picture uploaded. AI is checking it now…');
    const { data, error: moderationError } = await supabase.functions.invoke('moderate-profile-picture', { body: {} });
    if (moderationError) throw moderationError;
    if (data?.decision === 'approved') {
      status('#pop-avatar-message', '✅ Your picture passed the automatic check and is approved.');
    } else if (data?.decision === 'rejected') {
      status('#pop-avatar-message', 'This picture was declined by the automatic check. You can try another picture or contact a POP admin.');
    } else {
      status('#pop-avatar-message', data?.message || 'Your picture is still awaiting review.');
    }
  } catch (error) {
    console.error('POP profile picture upload:', error);
    status('#pop-avatar-message', error?.message || 'The picture could not be uploaded or checked. It has not been approved.', true);
  } finally {
    button.disabled = false;
  }
});

$('#pop-search-form').addEventListener('submit', async event => {
  event.preventDefault();
  const tag = $('#pop-search-tag').value.trim().toUpperCase();
  $('#pop-search-results').textContent = 'Searching…';
  const { data, error } = await supabase.rpc('search_players', { p_pop_tag: tag });
  if (error) { $('#pop-search-results').textContent = 'Search failed. Please try again.'; return; }
  const players = (data || []).filter(player => player.user_id !== currentUser.id);
  if (!players.length) { $('#pop-search-results').textContent = 'No player found with that POP tag.'; return; }
  $('#pop-search-results').innerHTML = players.map(player => `<div class="pop-result-row"><div><strong>${safeText(player.display_name || player.toon_name || 'Player')}</strong><small>${safeText(player.pop_tag)} · Lv ${Number(player.level || 1)}</small></div><button class="pop-mini-button" type="button" data-add="${safeText(player.user_id)}">ADD FRIEND</button></div>`).join('');
});
root.addEventListener('click', async event => {
  const avatar = event.target.closest('[data-avatar]');
  if (avatar && currentUser) {
    const allowed = ['chook','boar','roo','galah','cockatoo','red-ant'];
    if (!allowed.includes(avatar.dataset.avatar)) return;
    root.querySelectorAll('[data-avatar]').forEach(button => { button.disabled = true; });
    status('#pop-default-avatar-message', 'Saving your POP creature…');
    const { error } = await supabase.from('player_profiles')
      .update({ avatar_key: avatar.dataset.avatar, updated_at: new Date().toISOString() })
      .eq('user_id', currentUser.id);
    root.querySelectorAll('[data-avatar]').forEach(button => { button.disabled = false; const selected = button === avatar && !error; button.classList.toggle('is-selected', selected); button.setAttribute('aria-pressed', String(selected)); });
    status('#pop-default-avatar-message', error ? 'Could not save that avatar. Please try again.' : 'Your POP creature avatar is saved!');
    if (error) console.warn('POP default avatar update:', error.message);
    return;
  }
  const add = event.target.closest('[data-add]');
  const accept = event.target.closest('[data-accept]');
  const decline = event.target.closest('[data-decline]');
  const chat = event.target.closest('[data-chat]');
  if (add) {
    if (add.disabled) return;
    const originalLabel = add.textContent;
    add.disabled = true;
    add.textContent = 'SENDING…';
    status('#pop-search-message', 'Sending friend request…');
    try {
      const { data, error } = await supabase.rpc('send_friend_request', { p_target_user_id: add.dataset.add });
      if (error) {
        status('#pop-search-message', error.message || 'Friend request could not be sent.', true);
        add.disabled = false;
        add.textContent = originalLabel;
      } else {
        status('#pop-search-message', data || 'Friend request sent.');
        add.textContent = 'REQUEST SENT';
        add.disabled = true;
        await refreshRequests();
      }
    } catch (error) {
      status('#pop-search-message', error?.message || 'Could not contact the POP server. Please try again.', true);
      add.disabled = false;
      add.textContent = originalLabel;
    }
  } else if (accept || decline) {
    const { error } = await supabase.rpc('respond_friend_request', { p_request_id: (accept || decline).dataset[accept ? 'accept' : 'decline'], p_accept: !!accept });
    status('#pop-member-message', error ? error.message : (accept ? 'Friend request accepted.' : 'Friend request declined.'), !!error);
    await refreshSocial();
  } else if (chat) {
    await openConversation(chat.dataset.chat, chat.dataset.name || 'Friend');
  }
});
function sendTypingState(typing) {
  if (!messageChannel || !typingChannelReady || !selectedFriend || !currentUser) return;
  messageChannel.send({ type: 'broadcast', event: 'typing', payload: { sender_id: currentUser.id, typing } });
}
$('#pop-chat-input').addEventListener('input', () => {
  if (!selectedFriend) return;
  sendTypingState(true);
  if (typingTimeout) clearTimeout(typingTimeout);
  typingTimeout = setTimeout(() => sendTypingState(false), 1600);
});
$('#pop-chat-input').addEventListener('blur', () => {
  if (typingTimeout) clearTimeout(typingTimeout);
  sendTypingState(false);
});
$('#pop-chat-form').addEventListener('submit', async event => {
  if (typingTimeout) clearTimeout(typingTimeout);
  sendTypingState(false);
  event.preventDefault();
  const body = $('#pop-chat-input').value.trim();
  if (!body || !selectedFriend) return;
  const { error } = await supabase.from('private_messages').insert({ sender_id: currentUser.id, recipient_id: selectedFriend.id, body });
  if (error) { status('#pop-member-message', 'Message could not be sent: ' + error.message, true); return; }
  $('#pop-chat-input').value = '';
  await loadConversation();
});
supabase.auth.onAuthStateChange((event, session) => {
  if (event === 'SIGNED_OUT') showSignedOut();
  else if (session?.user && !currentUser) enterMemberArea(session.user);
});

const communityFeed = document.querySelector('#pop-community-feed');
const communityForm = document.querySelector('#pop-community-form');
const communityStatus = document.querySelector('#pop-community-status');
const communityBody = document.querySelector('#pop-community-body');
const communityType = document.querySelector('#pop-community-type');
const communitySend = document.querySelector('#pop-community-send');
let communityChannel = null;

function communityMessage(message, isError = false) {
  if (!communityStatus) return;
  communityStatus.textContent = message;
  communityStatus.classList.toggle('is-error', isError);
}
async function loadCommunityPosts() {
  if (!communityFeed) return;
  const { data, error } = await supabase
    .from('community_posts')
    .select('id,author_name,pop_tag,post_type,body,created_at')
    .order('created_at', { ascending: false })
    .limit(80);
  if (error) {
    communityFeed.textContent = 'The community chat is temporarily unavailable. Please try again shortly.';
    console.warn('POP community posts:', error.message);
    return;
  }
  if (!data?.length) {
    communityFeed.innerHTML = '<p class="community-empty">It’s quiet in here. Be the first to say g’day or share a suggestion!</p>';
    return;
  }
  communityFeed.innerHTML = data.map(post => `
    <article class="community-post ${post.post_type === 'suggestion' ? 'is-suggestion' : ''}">
      <div class="community-post-meta"><strong>${safeText(post.author_name)}</strong><span>${safeText(post.pop_tag)}</span><b>${post.post_type === 'suggestion' ? 'SUGGESTION' : 'GENERAL CHAT'}</b><time>${new Date(post.created_at).toLocaleString()}</time></div>
      <p>${safeText(post.body)}</p>
    </article>`).join('');
}
if (communityFeed) {
  loadCommunityPosts();
  communityChannel = supabase.channel('pop-public-community')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'community_posts' }, () => loadCommunityPosts())
    .subscribe();
}
if (communityForm) {
  communityForm.addEventListener('submit', async event => {
    event.preventDefault();
    if (!currentUser) {
      communityMessage('Please sign in in the Members Area above before posting.', true);
      return;
    }
    const body = communityBody.value.trim();
    if (!body) return;
    communitySend.disabled = true;
    communityMessage('Posting…');
    const { data: profile, error: profileError } = await supabase
      .from('player_profiles')
      .select('display_name,pop_tag')
      .eq('user_id', currentUser.id)
      .single();
    if (profileError || !profile) {
      communityMessage('Your POP profile could not be loaded. Please sign out and back in, then try again.', true);
      communitySend.disabled = false;
      return;
    }
    const { error } = await supabase.from('community_posts').insert({
      user_id: currentUser.id,
      author_name: profile.display_name,
      pop_tag: profile.pop_tag,
      post_type: communityType.value,
      body
    });
    if (error) {
      communityMessage('Your post could not be sent. Please try again.', true);
      console.warn('POP community post:', error.message);
    } else {
      communityBody.value = '';
      communityMessage('Posted to the community. Thanks for joining in!');
      await loadCommunityPosts();
    }
    communitySend.disabled = false;
  });
}

const { data: { session } } = await supabase.auth.getSession();
if (session?.user) await enterMemberArea(session.user);
