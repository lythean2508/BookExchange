import { test } from 'node:test';
import assert from 'node:assert/strict';
import { catalogBody, parseRecipients } from '../src/features/admin/utils/catalog.ts';
import { normalizeApiResponse } from '../src/api/interceptors/responseNormalize.ts';
import { notificationRoute } from '../src/features/notifications/utils/notificationRoute.ts';
import type { PaginatedResponse } from '../src/types/api.ts';
import type { UserNotification } from '../src/features/notifications/types/index.ts';

test('catalog writes contain only the full resource contract, including optional null values', () => {
  assert.deepEqual(catalogBody('universities', { universityName: ' UIT ', address: '', role: 'ADMIN' }), { universityName: 'UIT', address: null });
  assert.deepEqual(catalogBody('campuses', { universityId: '3', campusName: ' Main ', address: 'Gate' }), { universityId: 3, campusName: 'Main', address: 'Gate' });
  assert.deepEqual(catalogBody('subjects', { universityId: '3', subjectCode: 'IT001', subjectName: 'Programming' }), { universityId: 3, subjectCode: 'IT001', subjectName: 'Programming' });
  assert.deepEqual(catalogBody('categories', { categoryName: 'Books', parentId: '' }), { categoryName: 'Books', parentId: null });
  assert.deepEqual(catalogBody('categories', { categoryName: 'Books', parentId: '2' }), { categoryName: 'Books', parentId: 2 });
});
test('catalog forms reject missing required fields, noninteger foreign keys and length overflow', () => {
  for (const universityId of ['-1', '0', '1.5', 'abc', '9007199254740993']) assert.throws(() => catalogBody('subjects', { universityId, subjectCode: 'IT001', subjectName: 'Programming' }));
  assert.throws(() => catalogBody('campuses', { universityId: '1', campusName: 'Main', address: '' }));
  assert.throws(() => catalogBody('categories', { categoryName: ' '.repeat(3) }));
  assert.throws(() => catalogBody('subjects', { universityId: '1', subjectCode: 'x'.repeat(31), subjectName: 'Programming' }));
});
test('announcement recipient IDs are deduplicated and validated against the server limit', () => {
  assert.equal(parseRecipients(' '), undefined);
  assert.deepEqual(parseRecipients('3, 5; 3\n8'), [3, 5, 8]);
  for (const input of ['0', '-2', '1.5', 'abc', '9007199254740993', Array.from({ length: 1001 }, (_, n) => n + 1).join(',')]) assert.throws(() => parseRecipients(input));
});
test('notification unread count survives normalization independently from the current page', () => {
  const response = normalizeApiResponse({ content: [], page: 2, size: 20, totalElements: 60, totalPages: 3, unreadCount: 42 }) as PaginatedResponse<UserNotification>;
  assert.equal(response.meta.unreadCount, 42); assert.equal(response.meta.page, 2); assert.equal(response.meta.totalItems, 60);
  const empty = normalizeApiResponse({ content: [], page: 0, size: 20, totalElements: 0, totalPages: 0, unreadCount: 0 }) as PaginatedResponse<UserNotification>;
  assert.equal(empty.meta.unreadCount, 0);
});
test('notification destinations use known local routes and preserve the exact exchange ID', () => {
  const notice: UserNotification = { notificationId: 1, type: 'EXCHANGE', referenceId: 52, title: 'Meeting', message: '', isRead: false, createdAt: '' };
  assert.equal(notificationRoute(notice), '/my-offers?requestId=52');
  assert.equal(notificationRoute({ ...notice, type: 'ITEM' }), '/posts/52');
  assert.equal(notificationRoute({ ...notice, type: 'REPORT' }), '/profile/reports');
  assert.equal(notificationRoute({ ...notice, type: 'REVIEW' }), '/profile/me');
  assert.equal(notificationRoute({ ...notice, type: 'SYSTEM', referenceId: null }), null);
  assert.equal(notificationRoute({ ...notice, referenceId: -1 }), null);
  assert.equal(notificationRoute({ ...notice, referenceId: NaN }), null);
});
