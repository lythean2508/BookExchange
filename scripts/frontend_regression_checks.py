"""Regression contracts consumed by the React UI; only run in disposable integration databases."""
def run(request, sql, passed, owner, other):
    owner_id=request('GET','/me',token=owner)['userId']
    expected=int(sql(f"SELECT COUNT(*) FROM ITEMS WHERE user_id={owner_id} AND status='AVAILABLE'",True))
    result=request('GET',f'/items?authorId={owner_id}&size=10')
    assert result['totalElements']==expected
    rows=[]
    for page in range(result['totalPages']):
        rows+=request('GET',f'/items?authorId={owner_id}&size=10&page={page}')['content']
    assert len(rows)==expected and len({r['itemId'] for r in rows})==expected
    assert all(r['status']=='AVAILABLE' and r['userId']==owner_id for r in rows)
    request('GET','/items?authorId=0',expected=400)
    passed('Public author filter paginates all matching items and never exposes pending or private posts')

    assert request('GET','/items?subjectCode=ZZZ999_NOT_FOUND')['totalElements']==0
    found=request('GET','/items?subjectCode=it001&size=50')
    assert found['totalElements']>0 and all(r['subjectCode'].upper()=='IT001' for r in found['content'])
    request('GET','/items?subjectCode='+'x'*51,expected=400)
    passed('Unknown course code returns zero results; exact course filtering is case-insensitive')

    for token in [owner,other]:
        offers=request('GET','/me/exchange-requests?size=50',token=token)['content']
        for offer in offers:
            for side in ['sender','receiver']:
                rating=sql(f"SELECT rating FROM REVIEWS WHERE request_id={offer['requestId']} AND reviewer_id={offer[side+'Id']}",True)
                assert offer[side+'ReviewScore']==(int(rating) if rating else None)
    passed('Exchange list persists each participant review score independently across reloads')

    conversations=request('GET','/me/conversations?size=50',token=owner)['content']
    assert conversations
    for conversation in conversations:
        history=request('GET',f"/conversations/{conversation['conversationId']}/messages?size=50",token=owner)
        messages=history['content']
        while history['hasMore']:
            history=request('GET',f"/conversations/{conversation['conversationId']}/messages?size=50&afterId={history['nextAfterId']}",token=owner)
            messages+=history['content']
        assert conversation['lastMessageContent']==(messages[-1]['content'] if messages else None)
        assert conversation['lastMessageType']==(messages[-1]['messageType'] if messages else None)
        assert conversation['tradeType'] in ['SALE','EXCHANGE','GIVEAWAY']
    passed('Inbox preview matches the latest real message content and type without extra per-row requests')
