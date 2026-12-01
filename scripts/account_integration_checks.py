"""Avatar regression checks against the isolated integration database."""
import base64
import json
import secrets
import urllib.error
import urllib.request

PNG = base64.b64decode(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFAAH/iZk9HQAAAABJRU5ErkJggg=="
)
BASE = 'http://127.0.0.1:18083'


def send(method, path, expected, headers=None, data=None):
    req = urllib.request.Request(BASE + path, method=method, headers=headers or {}, data=data)
    try:
        response = urllib.request.urlopen(req, timeout=10)
    except urllib.error.HTTPError as error:
        response = error
    with response:
        content = response.read()
        assert response.status == expected, (path, response.status, content[:200])
        return response.headers, content


def check_avatar(request, passed, owner_token, other_token):
    def upload(content, expected, token=None):
        boundary = secrets.token_hex(16)
        headers = {'Content-Type': 'multipart/form-data; boundary=' + boundary}
        if token:
            headers['Authorization'] = 'Bearer ' + token
        body = (f'--{boundary}\r\nContent-Disposition: form-data; name="file"; filename="avatar.png"\r\n'
                f'Content-Type: image/png\r\n\r\n').encode() + content + f'\r\n--{boundary}--\r\n'.encode()
        _, raw = send('POST', '/api/v1/me/avatar', expected, headers, body)
        return json.loads(raw)

    upload(PNG, 401)
    upload(b'invalid image', 400, owner_token)
    first_url = upload(PNG, 200, owner_token)['avatar']
    assert request('GET', '/me', token=owner_token)['avatar'] == first_url
    assert request('GET', '/me', token=other_token)['avatar'] is None
    headers, raw = send('GET', first_url, 200)
    assert headers.get_content_type() == 'image/jpeg' and raw.startswith(b'\xff\xd8')
    request('PUT', '/me', dict(fullName='An Updated', phone='0901234567', avatar=None, campusId=1), owner_token)
    assert request('GET', '/me', token=owner_token)['avatar'] == first_url
    second_url = upload(PNG, 200, owner_token)['avatar']
    assert second_url != first_url
    send('GET', first_url, 404)
    assert request('DELETE', '/me/avatar', token=owner_token)['avatar'] is None
    send('GET', second_url, 404)
    passed('Avatar upload validates files, persists independently, replaces version, and removes old URLs')
