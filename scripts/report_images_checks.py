"""Exercise real multipart binding, private evidence and atomic writes on an isolated DB."""
import json
import secrets
import urllib.request
import urllib.error


def run(request, sql, passed, owner, reporter, admin, png):
    item = request('POST', '/items', dict(title='Report evidence fixture', description='Evidence tests',
        categoryId=1, campusId=1, tradeType='GIVEAWAY', price=0, itemCondition=85), owner, 201)
    item_id = item['itemId']
    request('PUT', f'/admin/items/{item_id}/moderation', dict(approve=True), admin)
    fields = dict(targetType='ITEM', targetId=str(item_id), reason='FRAUD', description='Bằng chứng tiếng Việt')

    def multipart(values, files, token=reporter, expected=201):
        boundary = 'evidence-' + secrets.token_hex(16)
        parts = []
        for key, value in values.items():
            parts.append(f'--{boundary}\r\nContent-Disposition: form-data; name="{key}"\r\n\r\n{value}\r\n'.encode())
        for data in files:
            parts.extend([f'--{boundary}\r\nContent-Disposition: form-data; name="files"; filename="evidence.png"\r\nContent-Type: image/png\r\n\r\n'.encode(), data, b'\r\n'])
        parts.append(f'--{boundary}--\r\n'.encode())
        headers = {'Content-Type': 'multipart/form-data; boundary=' + boundary}
        if token:
            headers['Authorization'] = 'Bearer ' + token
        req = urllib.request.Request('http://127.0.0.1:18083/api/v1/reports', data=b''.join(parts), headers=headers)
        try:
            response = urllib.request.urlopen(req, timeout=15)
        except urllib.error.HTTPError as error:
            response = error
        body = response.read().decode()
        assert response.status == expected, (expected, response.status, body)
        return json.loads(body) if body else None

    initial = sql('SELECT COUNT(*) FROM REPORTS', True)
    multipart(fields, [png], token=None, expected=401)
    multipart(fields, [png]*7, expected=400)
    multipart(fields, [png, b'not an image'], expected=400)
    multipart(fields, [b''], expected=400)
    multipart(dict(fields, reason='INVALID'), [png], expected=400)
    multipart(dict(fields, description='   '), [png], expected=400)
    multipart(dict(fields, description='a'*2001), [png], expected=400)
    multipart(dict(fields, description='bad\x00text'), [png], expected=400)
    multipart({key:value for key,value in fields.items() if key != 'targetId'}, [png], expected=400)
    multipart(fields, [b'x'*(5*1024*1024+1)], expected=413)
    assert sql('SELECT COUNT(*) FROM REPORTS', True) == initial
    passed('Evidence multipart rejects anonymous, >6 files, fake/empty/oversize images and invalid fields without partial reports')

    report = multipart(fields, [png]*6)
    report_id = report['reportId']
    assert report['description'] == fields['description']
    assert len(report['images']) == 6
    assert [image['position'] for image in report['images']] == list(range(1,7))
    assert all(image['contentType'] == 'image/jpeg' and image['sizeBytes'] > 0 for image in report['images'])
    assert sql(f'SELECT COUNT(*) FROM REPORT_IMAGES WHERE report_id={report_id}', True) == '6'
    multipart(fields, [png], expected=409)
    assert sql(f'SELECT COUNT(*) FROM REPORT_IMAGES WHERE report_id={report_id}', True) == '6'
    for path, token in [('/me/reports', reporter), ('/admin/reports', admin)]:
        listing = request('GET', path, token=token)
        match = next(row for row in listing['content'] if row['reportId'] == report_id)
        assert match['images'] == report['images']
    passed('Six evidence files persist atomically as JPEG and appear in reporter/admin lists; duplicate requests add no images')

    image = report['images'][0]
    def read_image(url, token, expected):
        headers = {'Authorization': 'Bearer '+token} if token else {}
        req = urllib.request.Request('http://127.0.0.1:18083'+url, headers=headers)
        try:
            response = urllib.request.urlopen(req, timeout=10)
        except urllib.error.HTTPError as error:
            response = error
        content = response.read()
        assert response.status == expected, (expected, response.status, content[:300])
        if expected == 200:
            assert content.startswith(b'\xff\xd8') and len(content) == image['sizeBytes']
            assert response.headers['Content-Type'].startswith('image/jpeg')
            assert response.headers['Cache-Control'] == 'no-store'
            assert response.headers['X-Content-Type-Options'] == 'nosniff'
    read_image(image['url'], reporter, 200)
    read_image(image['url'], admin, 200)
    read_image(image['url'], owner, 404)
    read_image(image['url'], None, 401)
    read_image(image['url'].replace(f'/reports/{report_id}/', '/reports/999999999/'), reporter, 404)
    passed('Evidence retrieval enforces JWT and reporter/admin privacy with no-store; mismatched report/image returns 404')

    request('PUT', f'/admin/reports/{report_id}/moderation', dict(status='RESOLVED',adminNote='Verified'), admin)
    assert len(next(row for row in request('GET','/me/reports',token=reporter)['content'] if row['reportId']==report_id)['images']) == 6
    no_images = multipart(fields, [])
    assert no_images['images'] == []
    request('PUT', f"/admin/reports/{no_images['reportId']}/moderation", dict(status='DISMISSED',adminNote='Test'), admin)
    legacy = request('POST', '/reports', dict(fields,targetId=item_id), reporter, 201)
    assert legacy['images'] == []
    for position in (1, 7):
        try:
            sql(f"INSERT INTO REPORT_IMAGES(report_id,image_position,image_data) SELECT report_id,{position},image_data FROM REPORT_IMAGES WHERE report_id={report_id} LIMIT 1", True)
        except RuntimeError:
            pass
        else:
            raise AssertionError('Database accepted duplicate or seventh evidence slot')
    sql(f'DELETE FROM REPORTS WHERE report_id={report_id}', True)
    assert sql(f'SELECT COUNT(*) FROM REPORT_IMAGES WHERE report_id={report_id}', True) == '0'
    passed('Evidence survives moderation; JSON and multipart without files work; DB enforces slots and ON DELETE CASCADE')
