"""Integration test with a separate LOCAL MySQL on port 13317 and a non-forwarding SMTP sink.
Usage: python scripts/integration_test.py --schema path/to/ansql.sql --mysql path/to/mysql.exe
Requires an already running disposable MySQL instance (root, empty password).
Creates a uniquely named database; never drops or modifies existing databases.
"""
import argparse
import email
import email.policy
import json
import os
from pathlib import Path
import re
import secrets
import socketserver
import subprocess
import threading
import time
import urllib.request
import urllib.error

parser = argparse.ArgumentParser()
parser.add_argument('--schema', required=True)
parser.add_argument('--mysql', required=True)
parser.add_argument('--java', default='java')
args = parser.parse_args()
root = Path(__file__).resolve().parents[1]
schema = 'sprint4_test_' + secrets.token_hex(6)

def sql(statement, database=False):
    command = [args.mysql, '--no-defaults', '--host=127.0.0.1', '--port=13317',
               '--user=root', '--default-character-set=utf8mb4', '--batch', '--skip-column-names']
    if database:
        command.append(schema)
    result = subprocess.run(command, input=statement, encoding='utf-8', capture_output=True)
    if result.returncode:
        raise RuntimeError(result.stderr)
    return result.stdout.strip()

source = Path(args.schema).read_text(encoding='utf-8-sig')
assert 'student_exchange' in source
sql(source.replace('student_exchange', schema))
sql("INSERT INTO ROLES(role_name) VALUES('MEMBER'),('ADMIN') ON DUPLICATE KEY UPDATE role_name=VALUES(role_name);"
    "INSERT INTO UNIVERSITIES(university_name) VALUES('Test University'),('Other University');"
    "INSERT INTO CAMPUSES(university_id,campus_name,address) VALUES(1,'Main','Test address'),(2,'Other','Other address');", True)

messages = []
reject_mail = False
class SMTP(socketserver.StreamRequestHandler):
    def handle(self):
        self.wfile.write(b'220 localhost test SMTP\r\n')
        while line := self.rfile.readline():
            command = line.decode('ascii', errors='replace').split()[0].upper()
            if command in ('EHLO', 'HELO'):
                self.wfile.write(b'250 localhost\r\n')
            elif command == 'DATA':
                if reject_mail:
                    self.wfile.write(b'451 Test SMTP unavailable\r\n')
                    continue
                self.wfile.write(b'354 End with dot\r\n')
                data = []
                while (line := self.rfile.readline()) not in (b'.\r\n', b''):
                    data.append(line)
                messages.append(email.message_from_bytes(b''.join(data), policy=email.policy.default))
                self.wfile.write(b'250 Accepted locally\r\n')
            elif command == 'QUIT':
                self.wfile.write(b'221 Bye\r\n')
                return
            else:
                self.wfile.write(b'250 OK\r\n')

server = socketserver.ThreadingTCPServer(('127.0.0.1', 0), SMTP)
server.daemon_threads = True
threading.Thread(target=server.serve_forever, daemon=True).start()
environment = os.environ.copy()
environment.update(DB_URL=f'jdbc:mysql://127.0.0.1:13317/{schema}?connectionTimeZone=UTC&forceConnectionTimeZoneToSession=true',
    DB_USERNAME='root', DB_PASSWORD='', JWT_SECRET=secrets.token_urlsafe(48), OTP_SECRET=secrets.token_urlsafe(48),
    STUDENT_EMAIL_DOMAINS='1=student.test;2=other.test', SMTP_HOST='127.0.0.1',
    SMTP_PORT=str(server.server_address[1]), SMTP_AUTH='false', SMTP_STARTTLS='false',
    SERVER_PORT='18083', SERVER_ADDRESS='127.0.0.1', MAIL_FROM='test@student.test')
log_path = root / 'target' / 'integration-server.log'
results = []

def request(method, path, body=None, token=None, expected=200):
    headers = {'Content-Type': 'application/json'}
    if token:
        headers['Authorization'] = 'Bearer ' + token
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request('http://127.0.0.1:18083/api/v1' + path, data=data, headers=headers, method=method)
    try:
        response = urllib.request.urlopen(req, timeout=10)
    except urllib.error.HTTPError as ex:
        response = ex
    content = response.read().decode()
    assert response.status == expected, (method, path, expected, response.status, content)
    return json.loads(content) if content else {}

def passed(name):
    results.append(name)
    print('PASS:', name, flush=True)

def otp():
    return re.search(r'\b\d{6}\b', messages[-1].get_content()).group()

with log_path.open('w', encoding='utf-8') as log:
    process = subprocess.Popen([args.java, '-jar', str(root/'target/bookexchange-0.0.1-SNAPSHOT.jar')],
        cwd=root, env=environment, stdout=log, stderr=subprocess.STDOUT)
    try:
        for _ in range(90):
            try:
                request('GET','/health')
                break
            except (OSError, AssertionError):
                if process.poll() is not None:
                    raise RuntimeError('Application startup failed; see target/integration-server.log')
                time.sleep(0.5)
        else:
            raise RuntimeError('Application startup timed out')
        passed('Application starts against real MySQL')
        request('GET','/me', expected=401)
        passed('Anonymous profile access rejected')
        registration = dict(email='an@student.test',password='Password123!',fullName='Ly The An',
                            studentCode='TEST01',universityId=1,campusId=1)
        request('POST','/auth/register', dict(registration,email='an@other.test'), expected=400)
        request('POST','/auth/register', dict(registration,campusId=2), expected=400)
        passed('Wrong school domain and cross-school campus rejected')
        request('POST','/auth/register', registration, expected=201)
        verification = otp()
        assert sql("SELECT status FROM USERS WHERE email='an@student.test'",True) == 'PENDING_VERIFICATION'
        assert sql("SELECT otp_code FROM ACCOUNT_TOKENS WHERE email='an@student.test'",True) != verification
        passed('Registration persists pending account and sends hashed OTP through SMTP')
        login = dict(email=registration['email'], password=registration['password'])
        request('POST','/auth/login', login, expected=403)
        request('POST','/auth/verify-email', dict(email=login['email'],otp=verification))
        request('POST','/auth/verify-email', dict(email=login['email'],otp=verification),expected=400)
        token = request('POST','/auth/login',login)['accessToken']
        passed('Email verification is single use; login succeeds only after verification')
        profile = request('GET','/me',token=token)
        assert profile['email'] == login['email'] and 'password' not in profile
        request('PUT','/me',dict(fullName='An Updated',phone='0901234567',avatar=None,campusId=1),token)
        assert request('GET','/me',token=token)['fullName'] == 'An Updated'
        assert request('GET','/me/reputation',token=token)['reviewCount'] == 0
        passed('Profile update and basic reputation work')
        request('POST','/me/change-password',dict(currentPassword=login['password'],newPassword='Changed123!'),token)
        request('GET','/me',token=token,expected=401)
        login['password']='Changed123!'
        token=request('POST','/auth/login',login)['accessToken']
        passed('Password change invalidates previous JWT')
        request('POST','/auth/forgot-password',dict(email=login['email']))
        reset_code=otp()
        request('POST','/auth/reset-password',dict(email=login['email'],otp=reset_code,newPassword='ResetPassword123!'))
        request('GET','/me',token=token,expected=401)
        login['password']='ResetPassword123!'
        token=request('POST','/auth/login',login)['accessToken']
        passed('Password reset by emailed OTP invalidates previous JWT')
        request('POST','/auth/register',dict(registration,email='wrong@student.test',studentCode='TEST02'),expected=201)
        original=otp()
        wrong='000000' if original != '000000' else '111111'
        request('POST','/auth/verify-email',dict(email='wrong@student.test',otp=wrong),expected=400)
        request('POST','/auth/verify-email',dict(email='wrong@student.test',otp=original),expected=400)
        passed('Wrong OTP invalidation commits despite HTTP 400')
        reject_mail=True
        request('POST','/auth/register',dict(registration,email='rollback@student.test',studentCode='TEST03'),expected=503)
        assert sql("SELECT COUNT(*) FROM USERS WHERE email='rollback@student.test'",True) == '0'
        assert sql("SELECT COUNT(*) FROM ACCOUNT_TOKENS WHERE email='rollback@student.test'",True) == '0'
        reject_mail=False
        passed('SMTP failure rolls back account and OTP transaction')
        sql("UPDATE USERS SET status='LOCKED',banned_reason='Integration test' WHERE email='an@student.test'",True)
        request('GET','/me',token=token,expected=401)
        passed('Locked account cannot reuse JWT')
        for _ in range(31):
            try:
                request('POST','/auth/login',login,expected=403)
            except AssertionError as error:
                assert error.args[0][3] == 429, error
                break
        else:
            raise AssertionError('Rate limit was not enforced')
        passed('HTTP authentication rate limit enforced')
        (root/'target/integration-results.json').write_text(json.dumps(dict(database=schema,checks=results),indent=2),encoding='utf-8')
        print(f'{len(results)} integration checks passed. Isolated test database retained: {schema}',flush=True)
    finally:
        process.terminate()
        try:
            process.wait(timeout=15)
        except subprocess.TimeoutExpired:
            process.kill()
            process.wait()
        server.shutdown()
        server.server_close()
