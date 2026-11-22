const SUPABASE_URL = (import.meta.env.VITE_SUPABASE_URL || '').replace(/\/+$/, '');
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Reads use the public anon key. Row-level security (see supabase/migrations) limits what it can
// see to approved stories and their comments, and no secret data lives in these tables.
const PUBLIC_STORY_COLUMNS = '*';
const STORY_PAGE_SIZE = 1000;
const STORY_MAX_ROWS = 20000;

const CLIENT_ID_KEY = 'hopebridge_client_id';
const ADMIN_SESSION_KEY = 'hb_admin_session';

const safeJsonParse = (value, fallback) => {
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
};

const hasSupabaseConfig = () => Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

// ── Safe storage helpers (storage can throw in private mode / when blocked) ──
const storageGet = (storage, key) => {
  try {
    return storage?.getItem(key) ?? null;
  } catch {
    return null;
  }
};

const storageSet = (storage, key, value) => {
  try {
    storage?.setItem(key, value);
    return true;
  } catch {
    return false;
  }
};

const storageRemove = (storage, key) => {
  try {
    storage?.removeItem(key);
  } catch {
    // ignore
  }
};

const getLocalStorage = () => {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
};

const getSessionStorage = () => {
  try {
    return typeof window !== 'undefined' ? window.sessionStorage : null;
  } catch {
    return null;
  }
};

// ── Errors ──
const GENERIC_ERROR = 'Something went wrong. Please try again.';

const formatWait = (seconds) => {
  if (!Number.isFinite(seconds) || seconds <= 0) return '';
  if (seconds < 90) return ` in about ${Math.ceil(seconds)} second${Math.ceil(seconds) === 1 ? '' : 's'}`;
  const minutes = Math.ceil(seconds / 60);
  if (minutes < 90) return ` in about ${minutes} minute${minutes === 1 ? '' : 's'}`;
  return ' later';
};

const buildError = (response, payload, fallbackMessage) => {
  let message;
  if (response.status === 429) {
    const retryAfter = Number(response.headers.get('Retry-After'));
    message = `You're going a little fast. Please wait a moment and try again${formatWait(retryAfter)}.`;
  } else if (payload && typeof payload.error === 'string' && payload.error.trim()) {
    message = payload.error;
  } else if (payload && typeof payload.message === 'string' && payload.message.trim()) {
    message = payload.message;
  } else {
    message = fallbackMessage || GENERIC_ERROR;
  }

  const error = new Error(message);
  error.status = response.status;
  error.data = payload && typeof payload === 'object' ? payload : null;
  if (error.data?.crisis_support) {
    error.crisisSupport = true;
    if (typeof error.data.message === 'string' && error.data.message.trim()) {
      // A supportive crisis message takes priority over the generic error text.
      error.message = error.data.message;
    }
  }
  return error;
};

const networkError = () => {
  const error = new Error("We couldn't reach the server. Please check your connection and try again.");
  error.network = true;
  return error;
};

// POST JSON to a Supabase Edge Function. Resolves with the parsed payload on
// 2xx; otherwise throws an Error whose `message` is safe to show to the user.
const callFunction = async (name, body, { fallbackMessage } = {}) => {
  if (!hasSupabaseConfig()) throw new Error('The service is not configured right now.');

  let response;
  try {
    response = await fetch(`${SUPABASE_URL}/functions/v1/${name}`, {
      method: 'POST',
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    });
  } catch {
    throw networkError();
  }

  const payload = await response.json().catch(() => null);
  if (!response.ok) throw buildError(response, payload, fallbackMessage);
  return payload;
};

const mapSupabaseStory = (story = {}) => ({
  ...story,
  media_urls: Array.isArray(story.media_urls) ? story.media_urls : [],
  tags: Array.isArray(story.tags) ? story.tags : [],
  comments_count: Number(story.comments_count || 0),
  likes: Number(story.likes || 0),
  created_date: story.created_date || story.created_at || new Date().toISOString(),
  source: story.source || 'supabase'
});

export const fileToDataUrl = async (file) => {
  if (!file) return null;
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

// ── Bundled sample stories (public/stories.json) ──
const listBundledStories = async () => {
  try {
    const response = await fetch('/stories.json');
    if (!response.ok) throw new Error(`Request failed (${response.status})`);
    const rows = await response.json();
    return Array.isArray(rows) ? rows.map(mapSupabaseStory) : [];
  } catch (error) {
    console.error('Failed to load bundled stories:', error);
    return [];
  }
};

// ── Public reads ──
export const listSupabaseStories = async ({ status = 'approved' } = {}) => {
  // Standalone build: with no Supabase config, read the bundled sample stories.
  if (!hasSupabaseConfig()) return listBundledStories();

  try {
    const statusFilter = status ? `&status=eq.${encodeURIComponent(status)}` : '';
    // Supabase caps a single response (1000 rows by default), so read in pages until a short page.
    const rows = [];
    for (let from = 0; from < STORY_MAX_ROWS; from += STORY_PAGE_SIZE) {
      const response = await fetch(
        `${SUPABASE_URL}/rest/v1/stories?select=${PUBLIC_STORY_COLUMNS}&order=created_date.desc,id.asc${statusFilter}`,
        {
          headers: {
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
            'Range-Unit': 'items',
            Range: `${from}-${from + STORY_PAGE_SIZE - 1}`
          }
        }
      );
      if (!response.ok) throw new Error(`Request failed (${response.status})`);
      const page = await response.json().catch(() => null);
      if (!Array.isArray(page)) break;
      rows.push(...page);
      if (page.length < STORY_PAGE_SIZE) break;
    }
    return rows.map(mapSupabaseStory);
  } catch (error) {
    console.error('Failed to load stories:', error);
    return [];
  }
};

// ── Story submission ──
// Resolves with { id, status, deleteToken, message, crisisSupport }.
// The delete token is shown to the submitter once and is never stored by us.
export const submitStory = async ({ title, author_name = 'Anonymous', content, topic, mediaFiles = [] }) => {
  const media_urls = [];
  for (const file of mediaFiles) {
    const dataUrl = await fileToDataUrl(file);
    if (dataUrl) media_urls.push(dataUrl);
  }

  const payload = await callFunction(
    'submitStory',
    { title, author_name, content, topic, media_urls },
    { fallbackMessage: "We couldn't submit your story right now. Please try again." }
  );

  return {
    id: payload?.id ?? null,
    status: payload?.status ?? null,
    deleteToken: typeof payload?.delete_token === 'string' ? payload.delete_token : null,
    message: typeof payload?.message === 'string' ? payload.message : null,
    crisisSupport: Boolean(payload?.crisis_support)
  };
};

// ── Comments ──
// Only approved stories' comments are readable. `comments_count` is maintained
// by the server; the client never writes it.
export const listComments = async (storyId) => {
  if (!hasSupabaseConfig() || !storyId) return [];
  const response = await fetch(
    `${SUPABASE_URL}/rest/v1/story_comments?select=*&story_id=eq.${encodeURIComponent(storyId)}&order=created_date.asc`,
    {
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`
      }
    }
  );
  if (!response.ok) throw new Error(`Request failed (${response.status})`);
  const data = await response.json().catch(() => null);
  return Array.isArray(data) ? data : [];
};

// Resolves with the created comment (or null). Throws a user-safe Error otherwise.
export const submitComment = async ({ storyId, content }) => {
  const payload = await callFunction(
    'submitComment',
    { story_id: storyId, content },
    { fallbackMessage: "Your comment couldn't be posted right now. Please try again in a bit." }
  );
  return payload?.comment || null;
};

// ── Likes ──
// A persistent random id lets the server de-duplicate likes without accounts.
const generateClientId = () => {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-';
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => alphabet[byte % alphabet.length]).join('');
};

let memoryClientId = null;

export const getClientId = () => {
  const storage = getLocalStorage();
  const existing = storageGet(storage, CLIENT_ID_KEY);
  if (existing && /^[A-Za-z0-9_-]{16,64}$/.test(existing)) return existing;
  if (memoryClientId) return memoryClientId;

  memoryClientId = generateClientId();
  storageSet(storage, CLIENT_ID_KEY, memoryClientId);
  return memoryClientId;
};

const updateLike = async (storyId, action) => {
  const payload = await callFunction(
    'updateStoryLike',
    { story_id: storyId, action, client_id: getClientId() },
    { fallbackMessage: "Your like couldn't be saved. Please try again." }
  );
  return typeof payload?.likes === 'number' ? payload.likes : null;
};

export const likeStory = (storyId) => updateLike(storyId, 'like');
export const unlikeStory = (storyId) => updateLike(storyId, 'unlike');

// ── Reports & self-service deletion ──
export const reportContent = async ({ contentType, contentId, reason }) => {
  const body = { content_type: contentType, content_id: contentId };
  if (reason && reason.trim()) body.reason = reason.trim().slice(0, 300);
  await callFunction('reportContent', body, {
    fallbackMessage: "We couldn't send your report. Please try again."
  });
  return true;
};

export const deleteOwnStory = async ({ storyId, deleteToken }) => {
  await callFunction(
    'deleteOwnStory',
    { story_id: String(storyId || '').trim(), delete_token: String(deleteToken || '').trim() },
    { fallbackMessage: "We couldn't remove that story. Please check the story ID and code and try again." }
  );
  return true;
};

// ── Admin ──
export const adminLogin = async (password) => {
  const payload = await callFunction('adminLogin', { password }, { fallbackMessage: 'Incorrect password' });
  storageSet(getSessionStorage(), ADMIN_SESSION_KEY, JSON.stringify(payload));
  return payload;
};

export const getAdminSession = () => {
  const storage = getSessionStorage();
  const raw = storageGet(storage, ADMIN_SESSION_KEY);
  if (!raw) return null;

  const session = safeJsonParse(raw, null);
  if (!session?.token || !session?.expiresAt || session.expiresAt < Date.now()) {
    storageRemove(storage, ADMIN_SESSION_KEY);
    return null;
  }

  return session;
};

export const clearAdminSession = () => {
  storageRemove(getSessionStorage(), ADMIN_SESSION_KEY);
};

// Revokes the token server-side (best effort) and always clears the local session.
export const adminLogout = async () => {
  const session = getAdminSession();
  clearAdminSession();
  if (!session || !hasSupabaseConfig()) return;
  try {
    await callFunction('adminLogout', { token: session.token });
  } catch (error) {
    console.error('Admin logout request failed:', error);
  }
};

const adminCall = async (name, body, fallbackMessage) => {
  const session = getAdminSession();
  if (!session) throw new Error('Admin session expired. Please log in again.');
  try {
    return await callFunction(name, { ...body, token: session.token }, { fallbackMessage });
  } catch (error) {
    if (error?.status === 401 || error?.status === 403) clearAdminSession();
    throw error;
  }
};

export const adminDeleteStory = async (storyId) => {
  await adminCall('adminDeleteStory', { storyId }, 'Failed to delete story');
  return true;
};

export const adminApproveStory = async (storyId) => {
  await adminCall('adminApproveStory', { storyId }, 'Failed to approve story');
  return true;
};

export const adminListPendingStories = async () => {
  const payload = await adminCall('adminListPendingStories', {}, 'Failed to load pending stories');
  const stories = Array.isArray(payload?.stories) ? payload.stories : [];
  return stories.map(mapSupabaseStory);
};

export const isSupabaseConfigured = hasSupabaseConfig;
