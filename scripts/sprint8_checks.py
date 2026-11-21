"""Sprint 8 regression and latency checks on the integration runner's isolated database."""
import json
import math
from pathlib import Path
import statistics
import time
import unicodedata
from concurrent.futures import ThreadPoolExecutor
from urllib.parse import urlencode


def run(request, sql, passed, owner, sender, admin, postgres):
    owner_id = request('GET', '/me', token=owner)['userId']
    sender_id = request('GET', '/me', token=sender)['userId']
    admin_id = request('GET', '/me', token=admin)['userId']
    third = request('POST', '/auth/login', dict(email='third@student.test', password='Password123!'))['accessToken']
    item = dict(title='Sprint8 validation', description='Regression fixture', categoryId=1,
                subjectId=1, campusId=1, tradeType='GIVEAWAY', price=0, itemCondition=90)

    for field, value in [('title', '\u2003'), ('title', 'bad\0title'), ('title', 'bad\ud800text'), ('description', 'bad\x08text'),
                         ('desiredExchange', 'bad\0text'), ('conditionNote', 'bad\0text'),
                         ('title', 'x' * 201), ('itemCondition', -1), ('itemCondition', 101),
                         ('price', 0.5), ('campusId', 2), ('subjectId', 2)]:
        request('POST', '/items', dict(item, **{field: value}), owner, 400)
    request('POST', '/items', dict(item, tradeType='SALE', price=10**12), owner, 400)
    request('GET', '/items?' + urlencode(dict(q='bad\0query')), expected=400)
    for query in ['page=-1', 'size=51', 'minCondition=101', 'minPrice=20&maxPrice=10',
                  'sort=created_at;DROP%20TABLE%20USERS']:
        request('GET', '/items?' + query, expected=400)
    passed('Sprint 8 input limits, money precision, invalid Unicode and query allowlists return 400')

    text = 'Sách tiếng Việt\n<script>alert("test")</script> 🙂'
    normalized = unicodedata.normalize('NFD', text)
    created = request('POST', '/items', dict(item, title='  ' + unicodedata.normalize('NFD', 'Sách Sprint8') + '  ',
                                         description=normalized), owner, 201)
    assert created['title'] == 'Sách Sprint8' and created['description'] == text
    item_id = created['itemId']
    request('PUT', '/me', dict(fullName='bad\0name', campusId=1), owner, 400)
    passed('Sprint 8 NFC Vietnamese and literal plain text round-trip without corrupting stored content')

    for path in ['/me/items', '/me/conversations', '/me/reports', '/admin/reports', '/admin/dashboard']:
        request('GET', path, expected=401)
    for path in ['/admin/reports', '/admin/dashboard', '/admin/items']:
        request('GET', path, token=sender, expected=403)
    private = request('GET', f'/items/{item_id}', token=owner)
    assert 'rejectionReason' in private
    pending = request('GET', '/admin/items?size=50', token=admin)['content']
    assert any(row['itemId'] == item_id and row['status'] == 'PENDING'
               and 'rejectionReason' in row for row in pending)
    request('GET', f'/items/{item_id}', token=sender, expected=404)
    request('PUT', f'/admin/items/{item_id}/moderation', dict(approve=True), admin)
    public = request('GET', f'/items/{item_id}')
    assert 'rejectionReason' not in public and 'password' not in json.dumps(public)
    injection = request('GET', '/items?' + urlencode(dict(q="' OR 1=1 --")))
    assert injection['totalElements'] <= request('GET', '/items')['totalElements']
    passed('Sprint 8 anonymous and MEMBER access matrix, private item fields and parameterized search')

    conversation = request('POST', '/conversations', dict(itemId=item_id, otherUserId=sender_id), owner, 201)
    conversation_id = conversation['conversationId']
    path = f'/conversations/{conversation_id}'
    for key, value in [('TEXT', 'bad\0text'), ('TEXT', '\u2003'), ('TEXT', 'x' * 5001),
                       ('IMAGE', 'data:image/png,abc'), ('IMAGE', 'https://user:pass@example.com/x'),
                       ('IMAGE', 'https://example.com/x#fragment')]:
        request('POST', path + '/messages', dict(messageType=key, content=value), sender, 400)
    message = request('POST', path + '/messages', dict(messageType='TEXT', content=normalized,
                                                     senderId=owner_id, conversationId=0), sender, 201)
    assert message['senderId'] == sender_id and message['conversationId'] == conversation_id
    assert message['content'] == text
    for jwt in [third, admin]:
        request('GET', path, token=jwt, expected=404)
        request('GET', path + '/messages', token=jwt, expected=404)
        request('POST', path + '/messages', dict(messageType='TEXT', content='unauthorized'), jwt, 404)
        request('PUT', path + '/read-receipt', dict(throughMessageId=message['messageId']), jwt, 404)
    passed('Sprint 8 chat rejects unsafe payloads, derives identity from JWT and blocks outsiders including ADMIN')

    offer = request('POST', f'/items/{item_id}/exchange-requests', dict(note='  Hẹn trao đổi  '), sender, 201)
    exchange = f"/exchange-requests/{offer['requestId']}"
    assert offer['note'] == 'Hẹn trao đổi'
    request('PUT', exchange + '/completion', token=sender, expected=409)
    request('PUT', exchange + '/decision', dict(accept=True), owner)
    assert request('PUT', exchange + '/completion', token=sender)['status'] == 'SENDER_CONFIRMED'
    assert request('PUT', exchange + '/completion', token=sender)['status'] == 'SENDER_CONFIRMED'
    request('PUT', exchange + '/cancellation', token=owner, expected=409)
    request('PUT', exchange + '/completion', token=third, expected=404)
    finished = request('PUT', exchange + '/completion', token=owner)
    assert finished['status'] == finished['targetItem']['status'] == 'COMPLETED'
    assert request('PUT', exchange + '/completion', token=sender)['completedAt'] == finished['completedAt']
    request('POST', exchange + '/reviews', dict(rating=5, comment='bad\0comment'), sender, 400)
    review = request('POST', exchange + '/reviews', dict(rating=5, comment='  Đúng hẹn  '), sender, 201)
    assert review['reviewerId'] == sender_id and review['revieweeId'] == owner_id and review['comment'] == 'Đúng hẹn'
    request('POST', exchange + '/reviews', dict(rating=5), sender, 409)
    request('POST', '/reports', dict(targetType='USER', targetId=owner_id, reason='OTHER', description='bad\0report'), sender, 400)
    passed('Sprint 8 sanitized offers keep completion idempotent, protect terminal states and prevent repeated reviews')

    race_item = request('POST', '/items', item, owner, 201)['itemId']
    request('PUT', f'/admin/items/{race_item}/moderation', dict(approve=True), admin)
    race_offer = request('POST', f'/items/{race_item}/exchange-requests', {}, sender, 201)['requestId']
    race_path = f'/exchange-requests/{race_offer}'
    request('PUT', race_path + '/decision', dict(accept=True), owner)

    def race_operation(operation):
        suffix, jwt = operation
        try:
            return request('PUT', race_path + suffix, token=jwt)['status']
        except AssertionError as error:
            assert error.args[0][3] == 409, error
            return 'CONFLICT'

    with ThreadPoolExecutor(2) as pool:
        outcomes = list(pool.map(race_operation, [('/completion', sender), ('/cancellation', owner)]))
    final = request('GET', race_path, token=owner)
    assert outcomes.count('CONFLICT') == 1
    if final['status'] == 'CANCELLED':
        assert final['targetItem']['status'] == 'AVAILABLE' and final['completedAt'] is None
    else:
        assert final['status'] == 'SENDER_CONFIRMED' and final['targetItem']['status'] == 'RESERVED'
        request('PUT', race_path + '/completion', token=owner)
    passed('Sprint 8 competing cancellation and first confirmation leave transaction and item states consistent')

    # Bulk fixtures remain inside this runner's fresh local database.
    values = ','.join(f"({owner_id},1,1,1,'Sprint8performance {n}','Benchmark fixture','GIVEAWAY',0,90,'AVAILABLE',{admin_id})"
                      for n in range(60))
    sql('INSERT INTO ITEMS(user_id,category_id,subject_id,campus_id,title,description,trade_type,price,item_condition,status,approved_by) VALUES' + values, True)
    item_ids = [int(value) for value in sql("SELECT item_id FROM ITEMS WHERE title LIKE 'Sprint8performance %' ORDER BY item_id", True).splitlines()]
    sql('INSERT INTO ITEM_IMAGES(item_id,image_url,is_thumbnail,image_position) VALUES' +
        ','.join(f"({key},'12345678-1234-1234-1234-123456789abc.jpg',TRUE,1)" for key in item_ids), True)
    sql('INSERT INTO CONVERSATIONS(item_id,user_one_id,user_two_id) VALUES' +
        ','.join(f'({key},{min(owner_id,sender_id)},{max(owner_id,sender_id)})' for key in item_ids), True)
    sql('INSERT INTO MESSAGES(conversation_id,sender_id,content,message_type) VALUES' +
        ','.join(f"({conversation_id},{owner_id},'message {n}','TEXT')" for n in range(65)), True)
    first = request('GET', path + '/messages?size=50', token=sender)
    second = request('GET', path + '/messages?' + urlencode(dict(size=50, afterId=first['nextAfterId'])), token=sender)
    assert first['hasMore'] and not second['hasMore']
    messages = first['content'] + second['content']
    assert len(messages) == 66 and len({msg['messageId'] for msg in messages}) == 66
    request('PUT', path + '/read-receipt', dict(throughMessageId=messages[-1]['messageId']), sender, 204)
    assert request('GET', path, token=sender)['unreadCount'] == 0
    catalog = request('GET', '/items?q=Sprint8performance&size=50')
    assert catalog['totalElements'] == 60 and len(catalog['content']) == 50
    assert all(len(row['images']) == 1 and row['images'][0]['isThumbnail'] and 'rejectionReason' not in row for row in catalog['content'])
    assert len(request('GET', '/items?q=Sprint8performance&size=50&page=1')['content']) == 10
    own_requests = request('GET', '/me/exchange-requests?size=50', token=sender)
    assert any(row['requestId'] == offer['requestId'] and row['targetItem']['itemId'] == item_id
               and row['offeredItem'] is None for row in own_requests['content'])
    assert all('password' not in row['otherUser'] for row in request('GET', '/me/conversations?size=50', token=sender)['content'])
    passed('Sprint 8 batched item images, 50-row inbox and message cursors preserve results and read receipts')

    timings = {}
    for name, route, jwt in [('items_1', '/items?q=Sprint8performance&size=1', None),
                             ('items_50', '/items?q=Sprint8performance&size=50', None),
                             ('inbox_50', '/me/conversations?size=50', sender),
                             ('messages_50', path + '/messages?size=50', sender)]:
        request('GET', route, token=jwt)  # Warm up separately.
        samples = []
        for _ in range(12):
            start = time.perf_counter()
            request('GET', route, token=jwt)
            samples.append((time.perf_counter() - start) * 1000)
        timings[name] = dict(samples=len(samples), p50Ms=round(statistics.median(samples), 2),
                             p95Ms=round(sorted(samples)[math.ceil(.95 * len(samples)) - 1], 2))
    if postgres:
        explain = sql(f'EXPLAIN SELECT * FROM MESSAGES WHERE conversation_id={conversation_id} AND message_id>0 ORDER BY message_id LIMIT 51', True)
        timings['messageQueryPlan'] = explain
    output = Path(__file__).resolve().parents[1] / 'target/sprint8-performance.json'
    output.write_text(json.dumps(timings, ensure_ascii=False, indent=2), encoding='utf-8')
    passed('Sprint 8 local API latency recorded with 60 listings and 66 messages')
