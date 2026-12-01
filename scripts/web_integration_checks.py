"""Smoke checks for the packaged React shell, without changing production data."""
import re
import urllib.request
import urllib.error

def check_shell(passed):
    base='http://127.0.0.1:18083'
    for path in ['/', '/auth/login', '/posts/42', '/profile/me', '/admin/reports']:
        with urllib.request.urlopen(base+path,timeout=10) as response:
            html=response.read().decode()
            assert response.status==200 and '<div id="root"></div>' in html,(path,html[:200])
    assets=re.findall(r'(?:src|href)="(/assets/[^"]+)"',html)
    assert assets,'Packaged frontend assets missing'
    for asset in assets:
        with urllib.request.urlopen(base+asset,timeout=10) as response:
            assert 'text/html' not in response.headers.get('Content-Type','')
            assert response.read()
    passed('React deep links and packaged JS/CSS load from the Spring Boot origin')
    with urllib.request.urlopen(base+'/docs/openapi.json',timeout=10) as response:
        assert b'"openapi"' in response.read()
    for path,expected in [('/api/v1/admin/reports',401),('/assets/missing.js',404)]:
        try: response=urllib.request.urlopen(base+path,timeout=10)
        except urllib.error.HTTPError as error: response=error
        assert response.status==expected,(path,response.status)
        assert b'<div id="root">' not in response.read()
    passed('SPA routing preserves Swagger, API authorization and missing asset status')
