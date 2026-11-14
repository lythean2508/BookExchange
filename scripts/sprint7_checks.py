"""Sprint 7 HTTP/MySQL regression checks, using only disposable test data."""
from concurrent.futures import ThreadPoolExecutor


def run(request, sql, passed, owner, sender, admin):
    owner_id = request('GET', '/me', token=owner)['userId']
    sender_id = request('GET', '/me', token=sender)['userId']
    third = request('POST', '/auth/login',
                    dict(email='third@student.test', password='Password123!'))['accessToken']

    def post_item(token, trade_type='GIVEAWAY', approve=True):
        item = request('POST', '/items', dict(title='Sprint 7 textbook', description='Integration test',
                       categoryId=1, campusId=1, subjectId=1, tradeType=trade_type,
                       price=0 if trade_type == 'GIVEAWAY' else None, itemCondition=90), token, 201)
        key = item['itemId']
        if approve:
            request('PUT', f'/admin/items/{key}/moderation', dict(approve=True), admin)
        return key

    def start(target, offered=None, requester=sender):
        body = dict(offeredItemId=offered)
        created = request('POST', f'/items/{target}/exchange-requests', body, requester, 201)
        return f"/exchange-requests/{created['requestId']}"

    def accept(path):
        request('PUT', path + '/decision', dict(accept=True), owner)

    def confirm(path, token, expected=200):
        return request('PUT', path + '/completion', token=token, expected=expected)

    def review(path, token, rating, expected=201):
        return request('POST', path + '/reviews', dict(rating=rating, comment='  Trao đổi đúng hẹn.  '),
                       token, expected)

    baseline = request('GET', '/admin/dashboard', token=admin)
    target = post_item(owner, 'EXCHANGE')
    offered = post_item(sender)
    trade = start(target, offered)
    confirm(trade, sender, 409)
    accept(trade)
    confirm(trade, None, 401)
    confirm(trade, third, 404)
    review(trade, sender, 5, 409)
    first = confirm(trade, sender)
    assert first['status'] == 'SENDER_CONFIRMED' and first['completedAt'] is None
    assert first['targetItem']['status'] == first['offeredItem']['status'] == 'RESERVED'
    assert confirm(trade, sender)['status'] == 'SENDER_CONFIRMED'
    request('PUT', trade + '/cancellation', token=owner, expected=409)
    final = confirm(trade, owner)
    assert final['status'] == 'COMPLETED' and final['completedAt']
    assert final['targetItem']['status'] == final['offeredItem']['status'] == 'COMPLETED'
    assert confirm(trade, owner)['completedAt'] == final['completedAt']
    passed('Sprint 7 two distinct confirmations, reserved items, completion time and idempotency')

    second = start(post_item(owner))
    accept(second)
    assert confirm(second, owner)['status'] == 'RECEIVER_CONFIRMED'
    assert confirm(second, sender)['status'] == 'COMPLETED'
    third_trade = start(post_item(owner), requester=third)
    accept(third_trade)
    with ThreadPoolExecutor(2) as pool:
        states = list(pool.map(lambda jwt: confirm(third_trade, jwt)['status'], [third, owner]))
    assert states.count('COMPLETED') == 1
    assert len(set(states) & {'SENDER_CONFIRMED', 'RECEIVER_CONFIRMED'}) == 1
    assert request('GET', third_trade, token=third)['status'] == 'COMPLETED'
    passed('Sprint 7 reverse and concurrent confirmation both finish exactly once')

    review(trade, third, 4, 404)
    review(trade, sender, 1.5, 400)
    review(trade, sender, 6, 400)
    review(trade, sender, None, 400)
    created = review(trade, sender, 5)
    assert created['revieweeId'] == owner_id and created['comment'] == 'Trao đổi đúng hẹn.'
    review(trade, sender, 1, 409)
    assert review(trade, owner, 4)['revieweeId'] == sender_id
    with ThreadPoolExecutor(2) as pool:
        assert all(pool.map(lambda pair: review(*pair)['revieweeId'] == owner_id,
                            [(second, sender, 3), (third_trade, third, 3)]))
    assert request('GET', '/me/reputation', token=owner) == dict(trustScore=3.67, reviewCount=3)
    received = request('GET', f'/users/{owner_id}/reviews?size=1', token=sender)
    assert received['totalPages'] == 3 and received['trustScore'] == 3.67
    assert len(received['content']) == 1 and 'requestId' not in received['content'][0]
    request('GET', f'/users/{owner_id}/reviews', expected=401)
    passed('Sprint 7 participant-only reviews, duplicate prevention and concurrent reputation updates')

    public_item = post_item(owner)
    hidden_item = post_item(owner, approve=False)
    report = dict(targetType='ITEM', targetId=public_item, reason='SPAM', description='Nội dung rác.')
    request('POST', '/reports', report, expected=401)
    request('POST', '/reports', report, owner, 400)
    request('POST', '/reports', dict(report, description='   '), sender, 400)
    request('POST', '/reports', dict(report, targetId=hidden_item), sender, 404)
    request('POST', '/reports', dict(report, targetType='USER', targetId=sender_id), sender, 400)
    created_report = request('POST', '/reports', report, sender, 201)
    request('POST', '/reports', report, sender, 409)
    request('POST', '/reports', report, third, 201)
    request('POST', '/reports', dict(report, targetId=target, reason='NO_SHOW'), sender, 201)
    user_report = request('POST', '/reports', dict(report, targetType='USER', targetId=owner_id), sender, 201)
    assert created_report['status'] == 'OPEN'
    assert request('GET', '/me/reports', token=owner)['totalElements'] == 0
    request('GET', '/admin/reports', token=sender, expected=403)
    request('GET', '/admin/dashboard', token=sender, expected=403)
    queue = request('GET', '/admin/reports?targetType=ITEM&status=OPEN', token=admin)
    assert queue['totalElements'] == 3 and queue['content'][0]['targetLabel']
    passed('Sprint 7 report validation, repeated reports, private tracking and admin queue')

    route = f"/admin/reports/{created_report['reportId']}/moderation"
    request('PUT', route, dict(status='IN_REVIEW'), sender, 403)
    assert request('PUT', route, dict(status='IN_REVIEW'), admin)['status'] == 'IN_REVIEW'
    request('PUT', route, dict(status='RESOLVED', adminNote='   '), admin, 400)
    assert request('PUT', route, dict(status='RESOLVED', adminNote='Đã kiểm tra.'), admin)['resolvedBy']
    request('PUT', route, dict(status='IN_REVIEW'), admin, 409)
    request('PUT', f"/admin/reports/{user_report['reportId']}/moderation",
            dict(status='DISMISSED', adminNote='Không đủ căn cứ.'), admin)
    own = request('GET', '/me/reports?status=RESOLVED', token=sender)
    assert own['totalElements'] == 1 and 'adminNote' not in own['content'][0]
    passed('Sprint 7 moderation transitions, mandatory resolution notes and internal note privacy')

    request('GET', '/admin/dashboard?days=0', token=admin, expected=400)
    summary = request('GET', '/admin/dashboard?days=30&top=1', token=admin)
    assert summary['newItems'] == baseline['newItems'] + 6
    assert summary['pendingItems'] == baseline['pendingItems'] + 1
    assert summary['exchangeRequests'] == baseline['exchangeRequests'] + 3
    assert summary['completedExchanges'] == baseline['completedExchanges'] + 3
    assert abs(summary['exchangeSuccessRate'] - 100 * summary['completedExchanges'] / summary['exchangeRequests']) <= .005
    assert summary['openReports'] == 2 and summary['reportedItems'] == 2
    assert len(summary['topSubjects']) == 1 and summary['topSubjects'][0]['subjectId'] == 1
    passed('Sprint 7 dashboard aggregation, report targets, success rate and subject ranking')
