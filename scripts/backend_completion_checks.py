"""Real HTTP/SQL checks against the disposable LOCAL integration database only."""
import concurrent.futures
import json
from pathlib import Path
import re
import urllib.error
import urllib.request
import uuid


def run(request, sql, passed, owner, other, admin, png, postgres):
    base = 'http://127.0.0.1:18083'

    def raw(method, path, token=None, body=None, content_type='application/json'):
        headers = {'Content-Type': content_type}
        if token:
            headers['Authorization'] = 'Bearer ' + token
        req = urllib.request.Request(base + '/api/v1' + path, method=method, data=body, headers=headers)
        try:
            response = urllib.request.urlopen(req, timeout=15)
        except urllib.error.HTTPError as error:
            response = error
        return response.status, response.read(), response.headers

    def upload(path, token, field='file', data=png):
        boundary = 'LocalTest' + uuid.uuid4().hex
        body = (f'--{boundary}\r\nContent-Disposition: form-data; name="{field}"; filename="image.png"\r\n'
                'Content-Type: image/png\r\n\r\n').encode() + data + f'\r\n--{boundary}--\r\n'.encode()
        return raw('POST', path, token, body, 'multipart/form-data; boundary=' + boundary)

    # Additive DDL can run repeatedly without resetting accounts or business rows.
    schema = sql('SELECT current_database()' if postgres else 'SELECT DATABASE()', True)
    assert re.fullmatch(r'bookexchange_test_[0-9a-f]{12}', schema), schema
    migration = Path(__file__).resolve().parents[1] / 'src/main/resources/db' / (
        'backend-completion-postgres.sql' if postgres else 'backend-completion-mysql.sql')
    before = sql('SELECT COUNT(*) FROM USERS', True)
    sql(migration.read_text(encoding='utf-8'), True)
    sql(migration.read_text(encoding='utf-8'), True)
    assert sql('SELECT COUNT(*) FROM USERS', True) == before
    passed('Backend extension migrations repeat safely without changing existing accounts')

    request('GET', '/admin/users', expected=401)
    request('GET', '/admin/users', token=other, expected=403)
    users = request('GET', '/admin/users', token=admin)
    assert 'password' not in json.dumps(users).lower()
    request('GET', '/admin/users?size=51', token=admin, expected=400)
    administrator = request('GET', '/me', token=admin)['userId']
    request('PUT', f'/admin/users/{administrator}/action', dict(action='LOCK', reason='self'), admin, 409)
    request('PUT', f'/admin/users/{administrator}/role', dict(role='MEMBER'), admin, 409)
    request('GET', '/admin/catalog/users', token=admin, expected=404)
    passed('Admin APIs deny guests/members, omit password hashes and prevent self-removal')

    school = request('POST', '/admin/catalog/universities', dict(universityName='Backend Extension Test'), admin, 201)['universityId']
    campus_body = dict(universityId=school, campusName='New Campus', address='Test address')
    campus = request('POST', '/admin/catalog/campuses', campus_body, admin, 201)['campusId']
    request('POST', '/admin/catalog/campuses', campus_body, admin, 409)
    subject_body = dict(universityId=school, subjectCode='EXT101', subjectName='Backend Course')
    subject = request('POST', '/admin/catalog/subjects', subject_body, admin, 201)['subjectId']
    request('PUT', f'/admin/catalog/subjects/{subject}', dict(subject_body, subjectName='Updated Course'), admin)
    root = request('POST', '/admin/catalog/categories', dict(categoryName='Extension root'), admin, 201)['categoryId']
    child = request('POST', '/admin/catalog/categories', dict(categoryName='Extension child', parentId=root), admin, 201)['categoryId']
    request('PUT', f'/admin/catalog/categories/{root}', dict(categoryName='Extension root', parentId=child), admin, 400)
    request('DELETE', '/admin/catalog/universities/1', token=admin, expected=409)
    request('PUT', '/admin/catalog/campuses/1', dict(campus_body, campusName='Main'), admin, 409)
    request('POST', '/admin/catalog/subjects', dict(subject_body, universityId=9999999), admin, 400)
    passed('Catalog CRUD validates duplicates, references, school consistency and category cycles')

    assert request('GET', '/maps/config')['geocodingEnabled'] is False
    request('GET', '/maps/search?q=UIT', expected=401)
    request('GET', '/maps/search?q=UIT', token=other, expected=503)
    request('GET', '/maps/search?q=ab', token=other, expected=400)
    request('GET', '/maps/reverse?latitude=NaN&longitude=106', token=other, expected=400)
    request('GET', '/maps/reverse?latitude=91&longitude=106', token=other, expected=400)
    distance = request('POST', '/maps/distance', dict(
        **{'from': dict(latitude=0, longitude=0)}, to=dict(latitude=0, longitude=1)), other)
    assert distance['distanceType'] == 'STRAIGHT_LINE' and abs(distance['distanceMeters'] - 111195) < 2
    request('PUT', f'/admin/catalog/campuses/{campus}/location', dict(latitude=91, longitude=106), admin, 400)
    location = request('PUT', f'/admin/catalog/campuses/{campus}/location', dict(latitude=10.87, longitude=106.8), admin)
    assert 'openstreetmap.org' in location['mapUrl'] and 'google.com/maps/dir/' in location['directionsUrl']
    assert request('GET', f'/maps/campuses?universityId={school}')['content'][0]['latitude'] == 10.87
    passed('Map endpoints validate WGS84, compute actual Haversine distance and support campus points without an API key')

    # This fixture is separate from all users/tokens used by the existing suites.
    sql("""INSERT INTO USERS(role_id,university_id,campus_id,student_code,full_name,email,password,status)
        SELECT role_id,1,1,'EXTADMINCHECK','Extension member','extension@student.test',password,'ACTIVE'
        FROM USERS WHERE email='other@student.test';""", True)
    member_id = int(sql("SELECT user_id FROM USERS WHERE email='extension@student.test'", True))
    login = dict(email='extension@student.test', password='Password123!')
    member = request('POST', '/auth/login', login)['accessToken']
    item_body = dict(categoryId=root, campusId=1, title='Backend map and image check',
                     description='Isolated fixture for maps and durable images.', tradeType='GIVEAWAY', price=0, itemCondition=90)
    item = request('POST', '/items', item_body, owner, 201)['itemId']
    code, image_body, _ = upload(f'/items/{item}/images', owner, 'files')
    assert code == 201, image_body
    image = json.loads(image_body)[0]['imageId']
    filename = sql(f'SELECT image_url FROM ITEM_IMAGES WHERE image_id={image}', True)
    assert not (Path(__file__).resolve().parents[1] / 'target' / schema / 'uploads' / filename).exists()
    code, data, headers = raw('GET', f'/items/{item}/images/{image}/content', owner)
    assert code == 200 and data.startswith(b'\xff\xd8') and headers['Content-Type'].startswith('image/jpeg')
    request('GET', f'/items/{item}/images/{image}/content', token=other, expected=404)
    request('PUT', f'/admin/items/{item}/moderation', dict(approve=True), admin)
    assert raw('GET', f'/items/{item}/images/{image}/content')[0] == 200
    request('DELETE', f'/admin/catalog/categories/{root}', token=admin, expected=409)
    passed('Item images load from DB with no filesystem copy while keeping private/public authorization')

    pending=[request('POST','/items',dict(item_body,title=f'Batch item {number}'),owner,201)['itemId'] for number in range(2)]
    request('PUT','/admin/items/batch/moderation',dict(ids=[pending[0],item],decision='approve'),admin,409)
    assert request('GET',f'/items/{pending[0]}',token=owner)['status']=='PENDING'
    assert request('PUT','/admin/items/batch/moderation',dict(ids=pending,decision='approve'),admin)['updatedCount']==2
    passed('Batch moderation rolls back all changes on conflict and approves valid pending items atomically')


    conversation = request('POST', '/conversations', dict(itemId=item, otherUserId=request('GET', '/me', token=owner)['userId']), member, 201)['conversationId']
    code, _, _ = upload(f'/conversations/{conversation}/images', other)
    assert code == 404
    assert upload(f'/conversations/{conversation}/images', member, data=b'not an image')[0] == 400
    code, message_body, _ = upload(f'/conversations/{conversation}/images', member)
    assert code == 201, message_body
    message = json.loads(message_body)
    assert message['messageType'] == 'IMAGE'
    path = message['content'].removeprefix('/api/v1')
    for who, status in [(member, 200), (owner, 200), (other, 404), (admin, 404), (None, 401)]:
        assert raw('GET', path, who)[0] == status
    assert request('GET', f'/conversations/{conversation}/messages', token=owner)['content'][-1]['messageId'] == message['messageId']
    passed('Chat image uploads persist JPEG and enforce conversation membership for every image read')

    exchange = request('POST', f'/items/{item}/exchange-requests', dict(compensationAmount=0), member, 201)['requestId']
    assert request('GET', f'/exchange-requests/{exchange}/meeting', token=member)['version'] == 0
    meeting = dict(address='Public meeting place', latitude=10.87, longitude=106.8,
                   meetingTime='2099-01-01T10:00:00+07:00', expectedVersion=0)
    for stranger in (other, admin):
        request('GET', f'/exchange-requests/{exchange}/meeting', token=stranger, expected=404)
        request('PUT', f'/exchange-requests/{exchange}/meeting', meeting, stranger, 404)
    saved_meeting = request('PUT', f'/exchange-requests/{exchange}/meeting', meeting, member)
    assert saved_meeting['version'] == 1
    from datetime import datetime, timezone
    assert datetime.fromisoformat(saved_meeting['meetingTime'].replace('Z', '+00:00')) == datetime(2099, 1, 1, 3, tzinfo=timezone.utc)
    request('PUT', f'/exchange-requests/{exchange}/meeting', meeting, owner, 409)

    def racing_update(who):
        return raw('PUT', f'/exchange-requests/{exchange}/meeting', who,
                   json.dumps(dict(meeting, expectedVersion=1)).encode())[0]
    with concurrent.futures.ThreadPoolExecutor(2) as pool:
        assert sorted(pool.map(racing_update, [member, owner])) == [200, 409]
    assert request('GET', f'/exchange-requests/{exchange}/meeting', token=owner)['version'] == 2
    request('PUT', f'/exchange-requests/{exchange}/decision', dict(accept=True), owner)
    request('PUT', f'/exchange-requests/{exchange}/completion', token=member)
    request('PUT', f'/exchange-requests/{exchange}/meeting', dict(meeting, expectedVersion=2), owner, 409)
    request('PUT', f'/exchange-requests/{exchange}/completion', token=owner)
    assert raw('GET', f'/items/{item}/images/{image}/content',member)[0]==200
    assert raw('GET', f'/items/{item}/images/{image}/content',other)[0]==404
    passed('Meeting locations are private, versioned under concurrent edits and immutable after handover starts')

    request('PUT', f'/admin/users/{member_id}/note', dict(note='Internal test note'), admin)
    request('PUT', f'/admin/users/{member_id}/note', dict(note='Internal test note'), admin)
    assert sql(f'SELECT COUNT(*) FROM USER_ADMIN_NOTES WHERE user_id={member_id}',True)=='1'
    request('PUT', f'/admin/users/{member_id}/action', dict(action='WARN', reason='Test warning'), admin)
    before = request('GET', '/me/notifications', token=member)
    assert before['unreadCount'] > 0
    announcement = dict(requestId=str(uuid.uuid4()), title='System test', message='Only local fixtures', userIds=[member_id])
    sent = request('POST', '/admin/announcements', announcement, admin, 201)
    replay = request('POST', '/admin/announcements', announcement, admin, 201)
    assert replay['replayed'] is True and replay['announcementId'] == sent['announcementId']
    request('POST', '/admin/announcements', dict(announcement, title='Changed'), admin, 409)
    request('POST', '/admin/announcements', dict(announcement, requestId=str(uuid.uuid4()), userIds=[99999999]), admin, 400)
    notification = request('GET', '/me/notifications', token=member)['content'][0]['notificationId']
    request('PUT', f'/me/notifications/{notification}/read', token=other, expected=404)
    request('PUT', f'/me/notifications/{notification}/read', token=member)
    request('PUT', '/me/notifications/read-all', token=member)
    assert request('GET', '/me/notifications?unread=true', token=member)['unreadCount'] == 0
    passed('Notifications persist, enforce ownership and deduplicate Admin announcements by requestId')

    request('PUT', f'/admin/users/{member_id}/action', dict(action='LOCK', reason='Local moderation test'), admin)
    request('GET', '/me', token=member, expected=401)
    request('PUT', f'/admin/users/{member_id}/action', dict(action='UNLOCK'), admin)
    request('GET', '/me', token=member, expected=401)
    member = request('POST', '/auth/login', login)['accessToken']
    request('PUT', f'/admin/users/{member_id}/role', dict(role='ADMIN'), admin)
    request('GET', '/me', token=member, expected=401)
    elevated = request('POST', '/auth/login', login)['accessToken']
    request('GET', '/admin/users', token=elevated)
    request('PUT', f'/admin/users/{member_id}/role', dict(role='MEMBER'), admin)
    request('GET', '/admin/users', token=elevated, expected=401)
    passed('Account lock/unlock and role changes permanently revoke pre-change JWTs')

    logs = request('GET', '/admin/logs', token=admin)
    assert logs['totalElements'] > 0 and 'password' not in json.dumps(logs).lower()
    assert request('GET', f'/admin/logs?actorId={administrator}&action=USER_LOCK', token=admin)['totalElements'] >= 1
    request('GET', '/admin/logs', token=other, expected=403)
    summary = request('GET', '/admin/dashboard', token=admin)
    assert summary['newMembers'] > 0 and summary['giveawayItems'] > 0 and summary['dailyItems']
    request('DELETE', f'/admin/catalog/subjects/{subject}', token=admin, expected=204)
    request('DELETE', f'/admin/catalog/campuses/{campus}', token=admin, expected=204)
    request('DELETE', f'/admin/catalog/universities/{school}', token=admin, expected=204)
    assert sql(f'SELECT COUNT(*) FROM CAMPUS_LOCATIONS WHERE campus_id={campus}', True) == '0'
    passed('Audit logs and extended dashboard return real records; deleting unused catalog entries cascades only extension data')
