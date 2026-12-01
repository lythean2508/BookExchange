"""Integration tests with a separate LOCAL database and a non-forwarding SMTP sink.
Use --mysql path/to/mysql.exe for a disposable MySQL instance (port 13317, root, empty password).
Use --psql path/to/psql.exe for a disposable PostgreSQL instance (port 15432, postgres, local trust).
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
import socket
import socketserver
import subprocess
import threading
import time
import urllib.request
import urllib.error

parser = argparse.ArgumentParser()
parser.add_argument('--schema')
database_client = parser.add_mutually_exclusive_group(required=True)
database_client.add_argument('--mysql')
database_client.add_argument('--psql')
parser.add_argument('--pg-port', default='15432')
parser.add_argument('--java', default='java')
parser.add_argument('--ui-hold', action='store_true', help='Keep the isolated server for manual UI checks until target/ui-qa.stop exists (max 30 minutes).')
args = parser.parse_args()
with socket.socket() as port_check:
    port_check.settimeout(0.3)
    if port_check.connect_ex(('127.0.0.1', 18083)) == 0:
        raise RuntimeError('Integration port 18083 is occupied. Stop that QA instance before starting another suite.')
root = Path(__file__).resolve().parents[1]
schema = 'bookexchange_test_' + secrets.token_hex(6)

def sql(statement, database=False):
    env = os.environ.copy()
    if args.psql:
        command = [args.psql, '-XqAt', '-w', '-v', 'ON_ERROR_STOP=1', '-h', '127.0.0.1',
                   '-p', args.pg_port, '-U', 'postgres', '-d', schema if database else 'postgres']
        env.update(PGCLIENTENCODING='UTF8', PGOPTIONS='-c search_path=bookexchange,pg_catalog -c timezone=UTC')
    else:
        command = [args.mysql, '--no-defaults', '--host=127.0.0.1', '--port=13317',
                   '--user=root', '--default-character-set=utf8mb4', '--batch', '--skip-column-names']
        if database:
            command.append(schema)
    result = subprocess.run(command, input=statement, encoding='utf-8', capture_output=True, env=env)
    if result.returncode:
        raise RuntimeError(result.stderr)
    return result.stdout.strip()

if args.psql:
    sql('CREATE DATABASE ' + schema)
    source = Path(args.schema or root/'database/supabase-schema.sql').read_text(encoding='utf-8-sig')
    sql(source, True)
    sql("INSERT INTO ROLES(role_name) VALUES('MEMBER'),('ADMIN');", True)
    jdbc_url = f'jdbc:postgresql://127.0.0.1:{args.pg_port}/{schema}?currentSchema=bookexchange'
    db_user = 'postgres'
else:
    source = Path(args.schema or root/'database/schema.sql').read_text(encoding='utf-8-sig')
    assert 'student_exchange' in source
    sql(source.replace('student_exchange', schema))
    sql("INSERT INTO ROLES(role_name) VALUES('MEMBER'),('ADMIN') ON DUPLICATE KEY UPDATE role_name=VALUES(role_name);", True)
    jdbc_url = f'jdbc:mysql://127.0.0.1:13317/{schema}?connectionTimeZone=UTC&forceConnectionTimeZoneToSession=true'
    db_user = 'root'
sql("INSERT INTO UNIVERSITIES(university_name) VALUES('Test University'),('Other University');"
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
environment.update(DB_URL=jdbc_url,
    DB_USERNAME=db_user, DB_PASSWORD='', JWT_SECRET=secrets.token_urlsafe(48), OTP_SECRET=secrets.token_urlsafe(48),
    STUDENT_EMAIL_DOMAINS='1=student.test;2=other.test', MAIL_PROVIDER='SMTP', ALLOW_PERSONAL_EMAIL='false', SMTP_HOST='127.0.0.1',
    SMTP_PORT=str(server.server_address[1]), SMTP_AUTH='false', SMTP_STARTTLS='false', SMTP_STARTTLS_REQUIRED='false',
    SPRING_PROFILES_ACTIVE='integration', SMTP_TEST_CONNECTION='false', UPLOAD_DIRECTORY=str(root/'target'/schema/'uploads'),
    SERVER_PORT='18083', SERVER_ADDRESS='127.0.0.1', MAIL_FROM='test@student.test', GEOAPIFY_API_KEY='', GOOGLE_CLIENT_ID='')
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
        passed('Application starts against real ' + ('PostgreSQL' if args.psql else 'MySQL'))
        from web_integration_checks import check_shell
        check_shell(passed)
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
        challenge = request('POST','/auth/google/challenge')
        assert challenge.get('clientId') is None and challenge.get('nonce') is None
        credential = dict(credential='example',nonce='example')
        request('POST','/auth/google',credential,expected=503)
        request('POST','/me/google',credential,expected=401)
        assert request('GET','/me/google',token=token) == dict(enabled=False,linked=False)
        passed('Google login is disabled without configuration; account linking requires authentication')
        # Sprint 5: fixture accounts are created ONLY in this isolated database.
        sql("INSERT INTO CATEGORIES(category_name) VALUES('Books'); INSERT INTO SUBJECTS(university_id,subject_code,subject_name) VALUES(1,'IT001','Programming'),(2,'OTHER','Other');", True)
        for address, code, role in [('other@student.test','TESTOTHER','MEMBER'),('admin@student.test','TESTADMIN','ADMIN')]:
            sql(f"INSERT INTO USERS(role_id,university_id,campus_id,student_code,full_name,email,password,status) SELECT r.role_id,1,1,'{code}','Fixture','{address}',u.password,'ACTIVE' FROM USERS u CROSS JOIN ROLES r WHERE u.email='an@student.test' AND r.role_name='{role}';",True)
        other=request('POST','/auth/login',dict(email='other@student.test',password='Password123!'))['accessToken']
        admin=request('POST','/auth/login',dict(email='admin@student.test',password='Password123!'))['accessToken']
        from account_integration_checks import check_avatar
        check_avatar(request, passed, token, other)
        item=dict(title='Calculus textbook',description='University calculus textbook for students',categoryId=1,subjectId=1,campusId=1,tradeType='SALE',price=50000,itemCondition=90)
        request('POST','/items',item,expected=401)
        request('POST','/items',dict(item,tradeType='GIVEAWAY'),token,400)
        request('POST','/items',dict(item,subjectId=2),token,400)
        request('POST','/items',dict(item,itemCondition=101),token,400)
        created=request('POST','/items',item,token,201)
        item_id=created['itemId']
        assert created['status']=='PENDING'
        request('GET',f'/items/{item_id}',expected=404)
        request('PUT',f'/items/{item_id}',item,other,403)
        assert request('GET','/items')['totalElements']==0
        assert request('GET','/me/items',token=token)['totalElements']==1
        for kind,price in [('GIVEAWAY',0),('EXCHANGE',None)]:
            request('POST','/items',dict(item,tradeType=kind,price=price),token,201)
        passed('Item creation enforces price/condition/school, ownership and pending visibility')
        request('PUT',f'/admin/items/{item_id}/moderation',dict(approve=True),token,403)
        assert request('GET','/admin/items',token=admin)['totalElements']==3
        request('PUT',f'/admin/items/{item_id}/moderation',dict(approve=True),admin)
        result=request('GET','/items?q=calculus&universityId=1&categoryId=1&subjectId=1&tradeType=SALE&minPrice=10000&maxPrice=60000&minCondition=80&sort=priceAsc')
        assert result['totalElements']==1 and result['content'][0]['itemId']==item_id
        display=result['content'][0]
        assert display['categoryName']=='Books' and display['subjectCode']=='IT001'
        assert display['campusName']=='Main' and display['universityName']=='Test University'
        assert display['owner']['fullName']=='An Updated'
        assert set(display['owner'])=={'userId','fullName','avatar','trustScore'}
        assert 'email' not in display and 'studentCode' not in display
        passed('Listing display metadata is real and never discloses private owner email/student code')
        assert request('GET','/items?minPrice=60001')['totalElements']==0
        assert request('GET','/items?page=1&size=1')['content']==[]
        request('GET','/items?size=100',expected=400)
        request('GET','/items?sort=DROP',expected=400)
        request('GET','/items?minPrice=10&maxPrice=1',expected=400)
        passed('Admin moderation, FULLTEXT search, combined filters and pagination')
        import struct, zlib
        def chunk(kind,data):
            return struct.pack('!I',len(data))+kind+data+struct.pack('!I',zlib.crc32(kind+data)&0xffffffff)
        png=b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('!IIBBBBB',2,2,8,2,0,0,0))+chunk(b'IDAT',zlib.compress(b'\x00'+b'\xff\x00\x00'*2+b'\x00'+b'\xff\x00\x00'*2))+chunk(b'IEND',b'')
        def upload(count, data=png, auth=token):
            boundary='Boundary'+secrets.token_hex(12)
            body=b''
            for i in range(count):
                body+=f'--{boundary}\r\nContent-Disposition: form-data; name="files"; filename="photo.png"\r\nContent-Type: image/png\r\n\r\n'.encode()+data+b'\r\n'
            body+=f'--{boundary}--\r\n'.encode()
            req=urllib.request.Request(f'http://127.0.0.1:18083/api/v1/items/{item_id}/images',data=body,headers={'Content-Type':'multipart/form-data; boundary='+boundary,'Authorization':'Bearer '+auth})
            try: response=urllib.request.urlopen(req,timeout=20)
            except urllib.error.HTTPError as e: response=e
            return response.status,json.loads(response.read())
        assert upload(1,auth=other)[0]==403
        assert upload(1,b'fake image')[0]==400
        assert sql(f'SELECT COUNT(*) FROM ITEM_IMAGES WHERE item_id={item_id}',True)=='0'
        # Racing requests must serialize on the parent row, so only one batch fits.
        import concurrent.futures
        with concurrent.futures.ThreadPoolExecutor(2) as pool:
            outcomes=list(pool.map(lambda _:upload(4),range(2)))
        assert sorted(x[0] for x in outcomes)==[201,400],outcomes
        code,images=upload(2)
        assert code==201 and len(images)==6
        assert sum(x['isThumbnail'] for x in images)==1
        assert upload(1)[0]==400
        assert request('GET',f'/items/{item_id}',token=token)['status']=='PENDING'
        request('GET',f'/items/{item_id}',expected=404)
        last=images[-1]['imageId']
        request('PUT',f'/items/{item_id}/images/{last}/thumbnail',token=token,expected=204)
        request('DELETE',f'/items/{item_id}/images/{last}',token=token,expected=204)
        updated=request('GET',f'/items/{item_id}',token=token)
        assert len(updated['images'])==5 and sum(x['isThumbnail'] for x in updated['images'])==1
        assert sql(f'SELECT COUNT(*) FROM ITEM_IMAGE_CONTENTS b JOIN ITEM_IMAGES i ON i.image_id=b.image_id WHERE i.item_id={item_id}',True)=='5'
        assert sql(f'SELECT COUNT(*) FROM ITEM_IMAGE_CONTENTS WHERE image_id={last}',True)=='0'
        image_url=updated['images'][0]['url']
        request('GET',image_url.removeprefix('/api/v1'),expected=404)
        request('PUT',f'/admin/items/{item_id}/moderation',dict(approve=True),admin)
        with urllib.request.urlopen('http://127.0.0.1:18083'+image_url) as r:
            assert r.headers['Content-Type'].startswith('image/jpeg') and r.read().startswith(b'\xff\xd8')
        passed('Concurrent uploads enforce six images, validate content, JPEG conversion, thumbnail and storage deletion')
        request('PUT',f'/items/{item_id}',dict(item,title='Updated calculus book'),token)
        request('GET',f'/items/{item_id}',expected=404)
        request('PUT',f'/admin/items/{item_id}/moderation',dict(approve=False),admin,400)
        request('PUT',f'/admin/items/{item_id}/moderation',dict(approve=False,reason='Needs clearer description'),admin)
        assert request('GET',f'/items/{item_id}',token=token)['status']=='REJECTED'
        request('PUT',f'/items/{item_id}',item,token)
        request('DELETE',f'/items/{item_id}',token=other,expected=403)
        request('DELETE',f'/items/{item_id}',token=token,expected=204)
        assert request('GET',f'/items/{item_id}',token=token)['status']=='HIDDEN'
        passed('Edits require reapproval, rejection reason enforced, owner can hide without deleting history')
        from sprint6_checks import run as run_sprint6
        run_sprint6(request,sql,passed,token,other,admin,png)
        from sprint7_checks import run as run_sprint7
        run_sprint7(request,sql,passed,token,other,admin)
        from sprint8_checks import run as run_sprint8
        run_sprint8(request,sql,passed,token,other,admin,bool(args.psql))
        # This uniquely named test database belongs to this run. Simulate an upgrade
        # from the old schema and verify the additive migration is repeatable.
        reports_before_migration = sql('SELECT COUNT(*) FROM REPORTS', True)
        sql('DROP TABLE REPORT_IMAGES', True)
        migration = (root/'database/migrations'/('report-images-postgres.sql' if args.psql else 'report-images-mysql.sql')).read_text(encoding='utf-8')
        sql(migration, True)
        sql(migration, True)
        assert sql('SELECT COUNT(*) FROM REPORTS', True) == reports_before_migration
        passed('Evidence migration upgrades existing reports and runs twice without data loss')
        from report_images_checks import run as run_report_images
        run_report_images(request,sql,passed,token,other,admin,png)
        from frontend_regression_checks import run as run_frontend_regressions
        run_frontend_regressions(request,sql,passed,token,other)
        from backend_completion_checks import run as run_backend_completion
        run_backend_completion(request,sql,passed,token,other,admin,png,bool(args.psql))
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
        if args.ui_hold:
            # Only disposable fixtures. Never use production DB or send mail outside the local SMTP sink.
            sql("UPDATE USERS SET status='ACTIVE',banned_reason=NULL WHERE email='an@student.test'",True)
            # Restart only this disposable server to clear the intentional auth rate-limit test.
            process.terminate()
            process.wait(timeout=15)
            process=subprocess.Popen([args.java,'-jar',str(root/'target/bookexchange-0.0.1-SNAPSHOT.jar')],
                cwd=root,env=environment,stdout=log,stderr=subprocess.STDOUT)
            for _ in range(90):
                try:
                    request('GET','/health')
                    break
                except (OSError,AssertionError): time.sleep(0.5)
            else: raise RuntimeError('UI QA restart failed')
            stop_file=root/'target/ui-qa.stop'
            stop_file.unlink(missing_ok=True)
            print('UI QA ready: http://127.0.0.1:18083/ ; an@student.test / ResetPassword123! ; admin@student.test / Password123!',flush=True)
            for _ in range(1800):
                if stop_file.exists(): break
                if process.poll() is not None: raise RuntimeError('UI server stopped unexpectedly')
                time.sleep(1)
    finally:
        process.terminate()
        try:
            process.wait(timeout=15)
        except subprocess.TimeoutExpired:
            process.kill()
            process.wait()
        server.shutdown()
        server.server_close()
