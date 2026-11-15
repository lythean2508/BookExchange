"""Sprint 6 HTTP/MySQL/WebSocket checks. Uses only the Python standard library and local fixtures."""
import base64
import concurrent.futures
import hashlib
import json
import os
import socket
import struct
import urllib.request
import urllib.error


class WebSocket:
    def __init__(self, token=None, origin='http://localhost:5173'):
        self.sock=socket.create_connection(('127.0.0.1',18083),timeout=5)
        key=base64.b64encode(os.urandom(16)).decode()
        self.sock.sendall((f'GET /ws/chat HTTP/1.1\r\nHost: 127.0.0.1:18083\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: {key}\r\nSec-WebSocket-Version: 13\r\nOrigin: {origin}\r\n\r\n').encode())
        headers=b''
        while not headers.endswith(b'\r\n\r\n'):
            part=self.sock.recv(1)
            if not part:raise AssertionError('WebSocket handshake closed')
            headers+=part
        if b' 101 ' not in headers.split(b'\r\n')[0]:
            self.sock.close();raise AssertionError(headers.decode(errors='replace'))
        expected=base64.b64encode(hashlib.sha1((key+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').encode()).digest())
        assert expected in headers
        if token:
            self.send(dict(type='AUTH',accessToken=token))
            assert self.recv()['type']=='AUTHENTICATED'

    def send(self,data):
        payload=json.dumps(data).encode(); mask=os.urandom(4)
        frame=bytes([0x81,0x80|len(payload)]) if len(payload)<126 else bytes([0x81,0x80|126])+struct.pack('!H',len(payload))
        self.sock.sendall(frame+mask+bytes(b^mask[i%4] for i,b in enumerate(payload)))

    def exact(self,n):
        result=b''
        while len(result)<n:
            part=self.sock.recv(n-len(result))
            if not part:raise EOFError('Socket closed')
            result+=part
        return result

    def recv(self,timeout=5):
        self.sock.settimeout(timeout); first,second=self.exact(2); length=second&127
        if length==126:length=struct.unpack('!H',self.exact(2))[0]
        if length==127:length=struct.unpack('!Q',self.exact(8))[0]
        payload=self.exact(length)
        if first&15==8:return dict(type='CLOSE',code=struct.unpack('!H',payload[:2])[0])
        assert first&15==1
        return json.loads(payload)

    def close(self):
        self.sock.close()


def run(request,sql,passed,owner,other,admin,png):
    owner_id=request('GET','/me',token=owner)['userId']
    other_id=request('GET','/me',token=other)['userId']
    sql("INSERT INTO USERS(role_id,university_id,campus_id,student_code,full_name,email,password,status) SELECT r.role_id,1,1,'SPRINT6THIRD','Third','third@student.test',u.password,'ACTIVE' FROM USERS u CROSS JOIN ROLES r WHERE u.email='an@student.test' AND r.role_name='MEMBER';",True)
    third=request('POST','/auth/login',dict(email='third@student.test',password='Password123!'))['accessToken']
    third_id=request('GET','/me',token=third)['userId']

    def item(auth=owner,kind='EXCHANGE'):
        result=request('POST','/items',dict(title='Sprint six textbook',description='Book for exchange tests',categoryId=1,campusId=1,tradeType=kind,price=50000 if kind=='SALE' else (0 if kind=='GIVEAWAY' else None),itemCondition=90),auth,201)
        request('PUT',f"/admin/items/{result['itemId']}/moderation",dict(approve=True),admin)
        return result['itemId']

    def offer(target,sender=other,offered=None,amount=None,expected=201):
        body=dict(offeredItemId=offered,compensationAmount=amount,note='Integration fixture')
        return request('POST',f'/items/{target}/exchange-requests',body,sender,expected)

    def decision(r,who=owner,accept=True,expected=200):
        return request('PUT',f"/exchange-requests/{r['requestId']}/decision",dict(accept=accept),who,expected)

    def cancel(r,who=owner,expected=200):
        return request('PUT',f"/exchange-requests/{r['requestId']}/cancellation",token=who,expected=expected)

    target=item(); offered=item(other); alternative=item(third)
    request('POST',f'/items/{target}/exchange-requests',{},expected=401)
    offer(target,owner,offered,expected=400)
    offer(target,offered=None,expected=400)
    offer(target,offered=alternative,expected=403)
    offer(target,offered=offered,amount=1,expected=400)
    first=offer(target,offered=offered)
    assert first['senderId']==other_id and first['receiverId']==owner_id
    offer(target,offered=offered,expected=409)
    second=offer(target,third,alternative)
    decision(first,other,expected=403)
    request('GET',f"/exchange-requests/{first['requestId']}",token=third,expected=404)
    assert request('GET','/me/exchange-requests?direction=SENT&status=PENDING',token=other)['totalElements']==1
    passed('Sprint 6 offer creation validates ownership, trade terms, duplicate requests and participant privacy')

    def competing(r):
        try:decision(r);return 200
        except AssertionError as e:return e.args[0][3]
    with concurrent.futures.ThreadPoolExecutor(2) as pool:codes=list(pool.map(competing,[first,second]))
    assert sorted(codes)==[200,409],codes
    winner,loser=(first,second) if codes[0]==200 else (second,first)
    winner_offer=winner['offeredItemId'];loser_offer=loser['offeredItemId']
    assert sql(f"SELECT status FROM ITEMS WHERE item_id={target}",True)=='RESERVED'
    assert sql(f"SELECT status FROM ITEMS WHERE item_id={winner_offer}",True)=='RESERVED'
    assert sql(f"SELECT status FROM ITEMS WHERE item_id={loser_offer}",True)=='AVAILABLE'
    assert sql(f"SELECT status FROM EXCHANGE_REQUESTS WHERE request_id={loser['requestId']}",True)=='CANCELLED'
    request('DELETE',f'/items/{target}',token=owner,expected=409)
    cancel(winner);cancel(winner)
    assert sql(f"SELECT COUNT(*) FROM ITEMS WHERE item_id IN ({target},{winner_offer}) AND status='AVAILABLE'",True)=='2'
    assert sql(f"SELECT status FROM EXCHANGE_REQUESTS WHERE request_id={loser['requestId']}",True)=='CANCELLED'
    passed('Concurrent accept keeps exactly one exchange, reserves both items, cancels competitors and cancellation releases both')

    left=offer(target,other,offered);right=offer(offered,owner,target)
    def reciprocal(pair):
        try:decision(pair[0],pair[1]);return 200
        except AssertionError as e:return e.args[0][3]
    with concurrent.futures.ThreadPoolExecutor(2) as pool:codes=list(pool.map(reciprocal,[(left,owner),(right,other)]))
    assert sorted(codes)==[200,409],codes
    cancel(left if codes[0]==200 else right)
    passed('Reciprocal exchanges lock items in stable order and cannot reserve the same pair twice')

    sale=item(kind='SALE');gift=item(kind='GIVEAWAY')
    offer(sale,amount=0,expected=400);offer(sale,offered=offered,amount=40000,expected=400)
    offer(gift,amount=1,expected=400)
    purchase=offer(sale,amount=40000)
    assert purchase['compensationAmount']==40000
    decision(purchase);cancel(purchase,other)
    rejected=offer(gift);decision(rejected,accept=False)
    assert sql(f'SELECT status FROM ITEMS WHERE item_id={gift}',True)=='AVAILABLE'
    cancel(rejected,expected=409)
    pending=offer(gift);cancel(pending,other)
    accepted=offer(gift);decision(accepted)
    sql(f"UPDATE EXCHANGE_REQUESTS SET status='SENDER_CONFIRMED' WHERE request_id={accepted['requestId']}",True)
    cancel(accepted,expected=409)
    sql(f"UPDATE EXCHANGE_REQUESTS SET status='ACCEPTED' WHERE request_id={accepted['requestId']}",True)
    cancel(accepted)
    passed('SALE permits negotiated positive price; GIVEAWAY rules, rejection and terminal/confirmed state guards work')

    stale=offer(target,offered=offered)
    updated=dict(title='Changed book',description='Changed description',categoryId=1,campusId=1,tradeType='EXCHANGE',price=None,itemCondition=90)
    request('PUT',f'/items/{offered}',updated,other)
    assert sql(f"SELECT status FROM EXCHANGE_REQUESTS WHERE request_id={stale['requestId']}",True)=='CANCELLED'
    request('PUT',f'/admin/items/{offered}/moderation',dict(approve=True),admin)
    stale=offer(target,offered=offered)
    request('DELETE',f'/items/{offered}',token=other,expected=204)
    assert sql(f"SELECT status FROM EXCHANGE_REQUESTS WHERE request_id={stale['requestId']}",True)=='CANCELLED'
    image_item=item(kind='GIVEAWAY');image_offer=offer(image_item)
    def upload(data):
        boundary='Sprint6Boundary'
        body=f'--{boundary}\r\nContent-Disposition: form-data; name="files"; filename="a.png"\r\nContent-Type: image/png\r\n\r\n'.encode()+data+f'\r\n--{boundary}--\r\n'.encode()
        req=urllib.request.Request(f'http://127.0.0.1:18083/api/v1/items/{image_item}/images',data=body,headers={'Content-Type':'multipart/form-data; boundary='+boundary,'Authorization':'Bearer '+owner})
        try:r=urllib.request.urlopen(req,timeout=10)
        except urllib.error.HTTPError as e:r=e
        r.read();return r.status
    assert upload(b'fake')==400
    assert sql(f"SELECT status FROM EXCHANGE_REQUESTS WHERE request_id={image_offer['requestId']}",True)=='PENDING'
    assert upload(png)==201
    assert sql(f"SELECT status FROM EXCHANGE_REQUESTS WHERE request_id={image_offer['requestId']}",True)=='CANCELLED'
    passed('Editing, hiding or changing images invalidates stale offers; failed image mutation rolls cancellation back')

    chat_item=item(kind='GIVEAWAY')
    conv=request('POST','/conversations',dict(itemId=chat_item,otherUserId=owner_id),other,201)
    key=conv['conversationId']
    same=request('POST','/conversations',dict(itemId=chat_item,otherUserId=other_id),owner)
    assert same['conversationId']==key and conv['userOneId']<conv['userTwoId']
    request('POST','/conversations',dict(itemId=chat_item,otherUserId=other_id),third,400)
    request('POST','/conversations',dict(itemId=chat_item,otherUserId=owner_id),owner,400)
    for method,path,body in [('GET',f'/conversations/{key}',None),('GET',f'/conversations/{key}/messages',None),('POST',f'/conversations/{key}/messages',dict(messageType='TEXT',content='Intrusion')),('PUT',f'/conversations/{key}/read-receipt',dict(throughMessageId=1))]:
        request(method,path,body,third,404)
    assert request('GET','/me/conversations',token=third)['totalElements']==0
    passed('Conversation creation deduplicates reversed user pairs and enforces private two-party access')

    request('POST',f'/conversations/{key}/messages',dict(messageType='TEXT',content=' '),owner,400)
    request('POST',f'/conversations/{key}/messages',dict(messageType='TEXT',content='x'*5001),owner,400)
    request('POST',f'/conversations/{key}/messages',dict(messageType='IMAGE',content='javascript:alert(1)'),owner,400)
    msg=request('POST',f'/conversations/{key}/messages',dict(messageType='TEXT',content='Hello',senderId=third_id),owner,201)
    reply=request('POST',f'/conversations/{key}/messages',dict(messageType='IMAGE',content='https://example.com/a.jpg'),other,201)
    assert msg['senderId']==owner_id and reply['messageType']=='IMAGE'
    history=request('GET',f'/conversations/{key}/messages?size=1',token=other)
    assert history['hasMore'] and len(history['content'])==1
    assert request('GET',f"/conversations/{key}/messages?afterId={history['nextAfterId']}",token=other)['content'][0]['messageId']==reply['messageId']
    request('PUT',f'/conversations/{key}/read-receipt',dict(throughMessageId=reply['messageId']),other,204)
    assert sql(f"SELECT CASE WHEN is_read THEN 1 ELSE 0 END FROM MESSAGES WHERE message_id={msg['messageId']}",True)=='1'
    assert sql(f"SELECT CASE WHEN is_read THEN 1 ELSE 0 END FROM MESSAGES WHERE message_id={reply['messageId']}",True)=='0'
    another=request('POST','/conversations',dict(itemId=chat_item,otherUserId=third_id),owner,201)['conversationId']
    foreign=request('POST',f'/conversations/{another}/messages',dict(messageType='TEXT',content='Foreign conversation'),third,201)
    request('PUT',f'/conversations/{key}/read-receipt',dict(throughMessageId=foreign['messageId']),other,404)
    passed('Chat validates text/image payloads, derives sender from JWT, supports cursor history and scoped read receipts')

    try:WebSocket(origin='https://unapproved.example')
    except AssertionError as e:assert '403' in str(e)
    else:raise AssertionError('Wrong WebSocket origin was accepted')
    unauthorized=WebSocket();unauthorized.send(dict(type='PING'))
    assert unauthorized.recv()['code']==1008;unauthorized.close()
    bad=WebSocket();bad.send(dict(type='AUTH',accessToken='invalid'))
    assert bad.recv()['code']==1008;bad.close()
    passed('WebSocket rejects unapproved origins, missing authentication and invalid JWT')

    sockets=[WebSocket(owner),WebSocket(other),WebSocket(third)]
    try:
        fresh=request('POST',f'/conversations/{key}/messages',dict(messageType='TEXT',content='Realtime delivery'),owner,201)
        for ws in sockets[:2]:
            event=ws.recv();assert event['type']=='MESSAGE_CREATED' and event['data']['messageId']==fresh['messageId'],event
        try:sockets[2].recv(timeout=0.3)
        except socket.timeout:pass
        else:raise AssertionError('Realtime event leaked to third member')
        request('PUT',f'/conversations/{key}/read-receipt',dict(throughMessageId=fresh['messageId']),other,204)
        for ws in sockets[:2]:assert ws.recv()['type']=='MESSAGES_READ'
        sql(f"UPDATE USERS SET status='LOCKED',banned_reason='Sprint6 fixture' WHERE user_id={other_id}",True)
        request('POST',f'/conversations/{key}/messages',dict(messageType='TEXT',content='Blocked'),owner,409)
        sockets[1].send(dict(type='PING'));assert sockets[1].recv()['code']==1008
        request('GET',f'/conversations/{key}/messages',token=other,expected=401)
        sql(f"UPDATE USERS SET status='ACTIVE',banned_reason=NULL WHERE user_id={other_id}",True)
    finally:
        for ws in sockets:ws.close()
    passed('Committed messages/read receipts reach only both participants; locked users cannot retain realtime access')

    request('DELETE',f'/items/{chat_item}',token=owner,expected=204)
    assert request('GET',f'/conversations/{key}/messages',token=other)['content']
    request('POST',f'/conversations/{key}/messages',dict(messageType='TEXT',content='History retained'),other,201)
    request('GET','/me/exchange-requests?size=51',token=owner,expected=400)
    request('GET',f'/conversations/{key}/messages?afterId=-1',token=owner,expected=400)
    passed('Chat history survives hidden posts; list pagination rejects invalid limits and cursors')
