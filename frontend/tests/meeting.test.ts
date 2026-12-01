import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildMeetingUpdate, canEditMeeting, directionsUrl, localDateTime, meetingDraft, meetingPoint, parsePoint, validPoint } from '../src/features/maps/utils/meeting.ts';
import type { MeetingLocation } from '../src/features/maps/types/index.ts';

const saved: MeetingLocation = { requestId: 10, address: 'Cổng trường', meetingTime: '2030-12-05T02:30:00Z', latitude: 0, longitude: 0, version: 3, updatedAt: null, updatedBy: null };
test('map points keep the equator/prime meridian and reject blanks, missing values and invalid ranges', () => {
  assert.deepEqual(meetingPoint(saved), { latitude: 0, longitude: 0 });
  assert.deepEqual(parsePoint('0', '0'), { latitude: 0, longitude: 0 });
  for (const pair of [['', '0'], ['0', ' '], ['NaN', '0'], ['91', '0'], ['0', '-181'], ['Infinity', '0']]) assert.equal(parsePoint(...pair as [string, string]), null);
  assert.equal(validPoint(null, 0), false);
  assert.equal(validPoint(undefined, 0), false);
  assert.equal(validPoint(90, -180), true);
  assert.equal(meetingPoint({ ...saved, latitude: null }), null);
});
test('only either participant may edit before handover confirmation', () => {
  for (const status of ['PENDING', 'ACCEPTED']) {
    assert.equal(canEditMeeting(status, 1, 1, 2), true);
    assert.equal(canEditMeeting(status, 2, 1, 2), true);
    assert.equal(canEditMeeting(status, 3, 1, 2), false);
  }
  for (const status of ['SENDER_CONFIRMED', 'RECEIVER_CONFIRMED', 'COMPLETED', 'CANCELLED', 'REJECTED']) assert.equal(canEditMeeting(status, 1, 1, 2), false);
  assert.equal(canEditMeeting('PENDING', 0, 0, 2), false);
});
test('local date-time round-trips to the same appointment and preserves the captured version', () => {
  const draft = meetingDraft(saved);
  assert.equal(draft.time, localDateTime(saved.meetingTime));
  const body = buildMeetingUpdate(draft, 3, Date.parse('2029-01-01T00:00:00Z'));
  assert.equal(body.meetingTime, saved.meetingTime?.replace('Z', '.000Z'));
  assert.equal(body.expectedVersion, 3);
  assert.equal(body.latitude, 0);
  assert.equal(new Date(body.meetingTime).getHours(), Number(draft.time.slice(11, 13)));
});
test('saving rejects impossible or past dates, missing address/coordinates and invalid versions', () => {
  const draft = meetingDraft(saved), now = Date.parse('2029-01-01T00:00:00Z');
  for (const patch of [{ time: '2030-02-31T12:00' }, { time: '2028-01-01T12:00' }, { time: '' }, { address: ' ' }, { address: 'a'.repeat(256) }, { latitude: '' }, { longitude: '181' }])
    assert.throws(() => buildMeetingUpdate({ ...draft, ...patch }, 3, now));
  assert.throws(() => buildMeetingUpdate(draft, -1, now));
  assert.throws(() => buildMeetingUpdate(draft, 1.5, now));
});
test('navigation uses saved valid coordinates and a fixed Google Maps origin without API keys', () => {
  const url = new URL(directionsUrl(meetingPoint(saved))!);
  assert.equal(url.origin, 'https://www.google.com');
  assert.equal(url.pathname, '/maps/dir/');
  assert.equal(url.searchParams.get('destination'), '0,0');
  assert.equal(url.searchParams.get('api'), '1');
  assert.equal(directionsUrl(null), null);
  assert.equal(directionsUrl({ latitude: 200, longitude: 0 }), null);
});
