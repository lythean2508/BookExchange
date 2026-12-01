import type { PostDraft } from '../types/draft';

const DATABASE = 'unipass-local-drafts';
const STORE = 'posts';

/** IndexedDB stores File blobs, unlike localStorage's temporary object URLs. */
const open = (): Promise<IDBDatabase> => new Promise((resolve, reject) => {
  const request = indexedDB.open(DATABASE, 1);
  request.onupgradeneeded = () => request.result.createObjectStore(STORE);
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
  request.onblocked = () => reject(new Error('Không mở được kho bản nháp. Hãy đóng tab cũ và thử lại.'));
});

const transaction = async <T>(userId: string, mode: IDBTransactionMode,
  operation: (store: IDBObjectStore, key: string) => IDBRequest<T>): Promise<T> => {
  if (!userId) throw new Error('Cần đăng nhập để lưu bản nháp.');
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const request = operation(tx.objectStore(STORE), userId);
    tx.oncomplete = () => { db.close(); resolve(request.result); };
    tx.onabort = () => { db.close(); reject(tx.error ?? request.error); };
    tx.onerror = () => { db.close(); reject(tx.error ?? request.error); };
  });
};

export const postDraftStore = {
  load: (userId: string): Promise<PostDraft | undefined> => transaction(userId, 'readonly', (store, key) => store.get(key)),
  save: (userId: string, draft: PostDraft) => transaction(userId, 'readwrite', (store, key) => store.put(draft, key)),
  clear: (userId: string) => transaction(userId, 'readwrite', (store, key) => store.delete(key)),
};
