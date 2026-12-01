"""Update the checked-in OpenAPI contract for the backend completion endpoints."""
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
path = root / 'src/main/resources/static/docs/openapi.json'
doc = json.loads(path.read_text(encoding='utf-8-sig'))
schemas = doc['components']['schemas']


def ref(name):
    return {'$ref': '#/components/schemas/' + name}


def obj(properties, required=(), **extra):
    value = dict(type='object', properties=properties, **extra)
    if required:
        value['required'] = list(required)
    return value


def text(maximum=None, **extra):
    value = dict(type='string', **extra)
    if maximum is not None:
        value['maxLength'] = maximum
    return value


ID = dict(type='integer', format='int64', minimum=1)
TIME = dict(type='string', format='date-time')
LAT = dict(type='number', format='double', minimum=-90, maximum=90)
LON = dict(type='number', format='double', minimum=-180, maximum=180)
LINKS = {'mapUrl': text(format='uri'), 'directionsUrl': text(format='uri')}
schemas['MapPoint'] = obj({'latitude': LAT, 'longitude': LON}, ['latitude', 'longitude'])
schemas['MapConfig'] = obj({'provider': text(enum=['GEOAPIFY']), 'geocodingEnabled': {'type': 'boolean'},
    'coordinateSystem': text(enum=['WGS84']), 'requiresUserLocationPermission': {'type': 'boolean'}})
schemas['MapPlace'] = obj({'placeId': text(), 'address': text(), 'latitude': LAT, 'longitude': LON,
    'city': text(), 'country': text(), **LINKS})
schemas['MapSearchResult'] = obj({'results': dict(type='array', items=ref('MapPlace')),
    'provider': text(), 'attribution': text(), 'attributionUrl': text(format='uri'), 'providerUrl': text(format='uri')})
schemas['MapDistanceRequest'] = obj({'from': ref('MapPoint'), 'to': ref('MapPoint')}, ['from', 'to'])
schemas['MapDistanceResult'] = obj({'distanceMeters': dict(type='integer', format='int64', minimum=0),
    'distanceType': text(enum=['STRAIGHT_LINE'])})
schemas['MeetingUpdate'] = obj({'address': text(255, minLength=1), 'latitude': LAT, 'longitude': LON,
    'meetingTime': TIME, 'expectedVersion': dict(type='integer', minimum=0)},
    ['address', 'latitude', 'longitude', 'meetingTime', 'expectedVersion'])
schemas['MeetingLocation'] = obj({'requestId': ID, 'address': text(nullable=True),
    'meetingTime': dict(TIME, nullable=True), 'latitude': dict(LAT, nullable=True),
    'longitude': dict(LON, nullable=True), 'version': dict(type='integer', minimum=0),
    'updatedBy': dict(ID, nullable=True), 'updatedAt': dict(TIME, nullable=True), **LINKS})
schemas['CampusLocation'] = obj({'campusId': ID, 'universityId': ID, 'campusName': text(),
    'address': text(), 'latitude': dict(LAT, nullable=True), 'longitude': dict(LON, nullable=True),
    'updatedAt': dict(TIME, nullable=True), **LINKS})
schemas['UserAction'] = obj({'action': text(enum=['LOCK', 'UNLOCK', 'WARN']), 'reason': text(500)}, ['action'])
schemas['UserRoleUpdate'] = obj({'role': text(enum=['MEMBER', 'ADMIN'])}, ['role'])
schemas['UserAdminNoteRequest'] = obj({'note': text(1000, minLength=1)}, ['note'])
schemas['UserAdminNote'] = obj({'noteId': ID, 'adminId': ID, 'note': text(), 'createdAt': TIME})
schemas['AdminUser'] = obj({'userId': ID, 'email': text(format='email'), 'fullName': text(),
    'studentCode': text(), 'universityId': ID, 'campusId': dict(ID, nullable=True),
    'phone': text(nullable=True), 'avatar': text(nullable=True), 'trustScore': dict(type='number'),
    'status': text(enum=['PENDING_VERIFICATION', 'ACTIVE', 'LOCKED']), 'role': text(enum=['MEMBER', 'ADMIN']),
    'bannedReason': text(nullable=True), 'createdAt': TIME, 'updatedAt': TIME,
    'notes': dict(type='array', items=ref('UserAdminNote'))})
schemas['AuditLog'] = obj({'logId': ID, 'actorId': ID, 'actorName': text(), 'action': text(),
    'targetType': text(), 'targetId': dict(ID, nullable=True), 'summary': text(), 'createdAt': TIME})
schemas['StoredNotification'] = obj({'notificationId': ID, 'title': text(), 'message': text(),
    'type': text(enum=['ITEM', 'EXCHANGE', 'REVIEW', 'REPORT', 'SYSTEM']), 'referenceId': dict(ID, nullable=True),
    'isRead': dict(type='boolean'), 'createdAt': TIME})
schemas['AnnouncementRequest'] = obj({'requestId': text(format='uuid'), 'title': text(200, minLength=1),
    'message': text(1000, minLength=1), 'userIds': dict(type='array', maxItems=1000, items=ID, nullable=True)},
    ['requestId', 'title', 'message'])
schemas['AnnouncementResult'] = obj({'announcementId': ID, 'recipientCount': dict(type='integer'),
    'replayed': dict(type='boolean')})
schemas['NotificationReadResult'] = obj({'updatedCount': dict(type='integer'), 'unreadCount': dict(type='integer')})


def page_schema(name):
    return obj({'content': dict(type='array', items=ref(name)), 'page': dict(type='integer'),
        'size': dict(type='integer'), 'totalElements': dict(type='integer', format='int64'),
        'totalPages': dict(type='integer')})


for name in ['AdminUser', 'AuditLog', 'StoredNotification']:
    schemas[name + 'Page'] = page_schema(name)
schemas['StoredNotificationPage']['properties']['unreadCount'] = dict(type='integer', format='int64')


def param(name, schema, where='query', required=False, description=''):
    return dict(name=name, **{'in': where}, required=required, schema=schema, description=description)


PAGING = [param('page', dict(type='integer', minimum=0, maximum=100000, default=0)),
          param('size', dict(type='integer', minimum=1, maximum=50, default=20))]


def endpoint(url, method, tag, operation, summary, response=None, body=None,
             description='', parameters=(), created=False, public=False, binary=False):
    code = '201' if created else '200' if response or binary else '204'
    success = {'description': 'Thành công.'}
    if response:
        success['content'] = {'application/json': {'schema': ref(response) if isinstance(response, str) else response}}
    if binary:
        success['content'] = {'image/jpeg': {'schema': dict(type='string', format='binary')}}
    responses = {code: success}
    for error in [400, 401, 403, 404, 409, 429, 503]:
        responses[str(error)] = dict(description={400: 'Dữ liệu không hợp lệ.', 401: 'Cần đăng nhập lại.',
            403: 'Không đủ quyền.', 404: 'Không tìm thấy hoặc không được phép xem.',
            409: 'Dữ liệu đã thay đổi/trùng lặp/đang được sử dụng.', 429: 'Vượt hạn mức.',
            503: 'Dịch vụ chưa được cấu hình hoặc tạm thời không sẵn sàng.'}[error],
            content={'application/json': {'schema': ref('Error')}})
    value = dict(tags=[tag], operationId=operation, summary=summary, description=description, responses=responses)
    path_params = [param(name, ID if name != 'imageId' else text(format='uuid'), 'path', True)
                   for name in ['id', 'imageId'] if '{' + name + '}' in url]
    if parameters or path_params:
        value['parameters'] = path_params + list(parameters)
    if body:
        value['requestBody'] = dict(required=True, content={'application/json': {'schema': ref(body)}})
    if public:
        value['security'] = []
    doc['paths'].setdefault(url, {})[method] = value
    return value


endpoint('/api/v1/admin/users', 'get', 'Quản lý tài khoản', 'listAdminUsers', 'Danh sách tài khoản (Admin)',
    'AdminUserPage', parameters=[param('q', text(100)), param('status', text(enum=['PENDING_VERIFICATION', 'ACTIVE', 'LOCKED'])), param('universityId', ID), *PAGING])
endpoint('/api/v1/admin/users/{id}', 'get', 'Quản lý tài khoản', 'getAdminUser', 'Chi tiết tài khoản và tối đa 20 ghi chú nội bộ', 'AdminUser',
    description='Chỉ Admin. Không trả password, OTP hoặc khóa hệ thống.')
endpoint('/api/v1/admin/users/{id}/action', 'put', 'Quản lý tài khoản', 'moderateAdminUser', 'Khóa, mở khóa hoặc nhắc nhở tài khoản', 'AdminUser', 'UserAction',
    description='LOCK/WARN bắt buộc reason. Chỉ khóa ACTIVE; không dùng UNLOCK để xác minh PENDING_VERIFICATION. Không tự khóa hoặc loại bỏ Admin cuối. Khóa làm token cũ mất hiệu lực vĩnh viễn và ẩn bài AVAILABLE/PENDING; mở khóa không tự đăng lại bài.')
endpoint('/api/v1/admin/users/{id}/role', 'put', 'Quản lý tài khoản', 'setAdminUserRole', 'Cấp hoặc thu hồi quyền Admin', 'AdminUser', 'UserRoleUpdate',
    description='Chỉ áp dụng tài khoản ACTIVE; không thay vai trò chính mình. Đổi vai trò làm token cũ mất hiệu lực, cần đăng nhập lại.')
endpoint('/api/v1/admin/users/{id}/note', 'put', 'Quản lý tài khoản', 'addAdminUserNote', 'Thêm ghi chú nội bộ vào tài khoản', 'AdminUser', 'UserAdminNoteRequest')
endpoint('/api/v1/admin/logs', 'get', 'Nhật ký quản trị', 'listAdminAuditLogs', 'Nhật ký thay đổi của Admin', 'AuditLogPage',
    parameters=[param('actorId', ID), param('action', text(64)), *PAGING],
    description='Chỉ đọc; không có API sửa/xóa nhật ký. Không lưu mật khẩu, OTP, API key hoặc vị trí điểm hẹn riêng trong nội dung log.')

catalogs = {
    'universities': ('UniversityAdmin', {'universityName': text(150, minLength=1), 'address': text(255, nullable=True)}, ['universityName'], 'universityId'),
    'campuses': ('CampusAdmin', {'universityId': ID, 'campusName': text(150, minLength=1), 'address': text(255, minLength=1)}, ['universityId', 'campusName', 'address'], 'campusId'),
    'subjects': ('SubjectAdmin', {'universityId': ID, 'subjectCode': text(30, minLength=1), 'subjectName': text(150, minLength=1)}, ['universityId', 'subjectCode', 'subjectName'], 'subjectId'),
    'categories': ('CategoryAdmin', {'categoryName': text(100, minLength=1), 'parentId': dict(ID, nullable=True)}, ['categoryName'], 'categoryId'),
}
for resource, (name, properties, required, key) in catalogs.items():
    schemas[name + 'Write'] = obj(properties, required, additionalProperties=False)
    schemas[name] = obj({key: ID, **properties})
    schemas[name + 'Page'] = page_schema(name)
    url = '/api/v1/admin/catalog/' + resource
    filters = [param('universityId', ID)] if resource in ('campuses', 'subjects') else []
    endpoint(url, 'get', 'Quản lý danh mục', 'list' + name, 'Danh sách ' + resource, name + 'Page', parameters=filters + PAGING)
    endpoint(url, 'post', 'Quản lý danh mục', 'create' + name, 'Tạo ' + resource, name, name + 'Write', created=True)
    endpoint(url + '/{id}', 'get', 'Quản lý danh mục', 'get' + name, 'Chi tiết ' + resource, name)
    endpoint(url + '/{id}', 'put', 'Quản lý danh mục', 'update' + name, 'Cập nhật ' + resource, name, name + 'Write',
        description='PUT thay toàn bộ trường ghi; không chuyển cơ sở/môn sang trường khác. Danh mục cha không được tạo chu trình.')
    endpoint(url + '/{id}', 'delete', 'Quản lý danh mục', 'delete' + name, 'Xóa ' + resource + ' chưa được sử dụng',
        description='Trả 409 khi còn tài khoản, bài đăng, cơ sở/môn hoặc danh mục con tham chiếu. Không xóa lịch sử giao dịch.')

endpoint('/api/v1/me/notifications', 'get', 'Thông báo', 'listMyNotifications', 'Hộp thông báo của tôi', 'StoredNotificationPage',
    parameters=[param('unread', dict(type='boolean')), *PAGING])
endpoint('/api/v1/me/notifications/{id}/read', 'put', 'Thông báo', 'readMyNotification', 'Đánh dấu thông báo đã đọc', 'NotificationReadResult')
endpoint('/api/v1/me/notifications/read-all', 'put', 'Thông báo', 'readAllMyNotifications', 'Đánh dấu toàn bộ thông báo của tôi đã đọc', 'NotificationReadResult')
endpoint('/api/v1/admin/announcements', 'post', 'Thông báo', 'createSystemAnnouncement', 'Gửi thông báo hệ thống (Admin)', 'AnnouncementResult', 'AnnouncementRequest', created=True,
    description='userIds=null/bỏ qua: tất cả tài khoản ACTIVE, tối đa 1000 người/lần. [] không hợp lệ. Gửi lại cùng requestId và cùng payload không tạo thông báo trùng; đổi payload cùng requestId trả 409. Đây là thông báo trong ứng dụng, không gửi email.')
endpoint('/api/v1/maps/config', 'get', 'Bản đồ và điểm hẹn', 'getMapConfig', 'Trạng thái cấu hình dịch vụ bản đồ', 'MapConfig', public=True,
    description='Không bao giờ trả API key. Trình duyệt tự xin quyền navigator.geolocation; backend không tự biết GPS của người dùng.')
endpoint('/api/v1/maps/search', 'get', 'Bản đồ và điểm hẹn', 'searchMapAddress', 'Tìm địa chỉ bằng Geoapify', 'MapSearchResult',
    parameters=[param('q', text(200, minLength=3), required=True), param('country', text(default='vn')), param('limit', dict(type='integer', minimum=1, maximum=5, default=5))],
    description='Cần GEOAPIFY_API_KEY trên backend. 30 yêu cầu/phút/tài khoản; tối đa 2 lần gọi provider/giây và 1000 lần/ngày/instance; cache tối đa 256 truy vấn trong 1 giờ. Thiếu key trả 503; lưu tọa độ/điểm hẹn vẫn hoạt động. UI cần hiển thị attribution từ response.')
endpoint('/api/v1/maps/reverse', 'get', 'Bản đồ và điểm hẹn', 'reverseMapAddress', 'Tra địa chỉ từ vĩ độ/kinh độ', 'MapSearchResult',
    parameters=[param('latitude', LAT, required=True), param('longitude', LON, required=True)],
    description='Chỉ gọi khi người dùng yêu cầu tra cứu vị trí. Dùng cùng hạn mức với tìm địa chỉ; không ghi GPS vào log quản trị.')
endpoint('/api/v1/maps/distance', 'post', 'Bản đồ và điểm hẹn', 'calculateStraightLineDistance', 'Tính khoảng cách đường chim bay (mét)', 'MapDistanceResult', 'MapDistanceRequest',
    description='Không cần API key; Haversine trên WGS84, không phải quãng đường/ETA của tuyến lái xe.')
endpoint('/api/v1/maps/campuses', 'get', 'Bản đồ và điểm hẹn', 'listCampusMapPoints', 'Danh sách cơ sở và điểm bản đồ đã cấu hình',
    obj({'content': dict(type='array', items=ref('CampusLocation')), 'size': dict(type='integer'), 'limit': dict(type='integer')}),
    parameters=[param('universityId', ID)], public=True, description='Tối đa 200 cơ sở. latitude/longitude=null nếu Admin chưa đặt vị trí; không tự gán tọa độ giả.')
endpoint('/api/v1/admin/catalog/campuses/{id}/location', 'put', 'Bản đồ và điểm hẹn', 'setCampusMapPoint', 'Đặt điểm bản đồ cho cơ sở (Admin)', 'CampusLocation', 'MapPoint')
endpoint('/api/v1/exchange-requests/{id}/meeting', 'get', 'Bản đồ và điểm hẹn', 'getExchangeMeeting', 'Xem điểm hẹn riêng của giao dịch', 'MeetingLocation',
    description='Chỉ hai bên giao dịch; kể cả Admin không tham gia cũng nhận 404. Chưa chọn tọa độ: version=0, latitude/longitude=null.')
endpoint('/api/v1/exchange-requests/{id}/meeting', 'put', 'Bản đồ và điểm hẹn', 'updateExchangeMeeting', 'Cập nhật điểm hẹn, thời gian và tọa độ', 'MeetingLocation', 'MeetingUpdate',
    description='Chỉ hai bên, cả hai ACTIVE, giao dịch PENDING/ACCEPTED trước xác nhận bàn giao. meetingTime ở tương lai. Gửi expectedVersion lấy từ GET, lần đầu 0; cập nhật đồng thời sai version trả 409. Phát MEETING_UPDATED riêng cho hai bên.')

operation = endpoint('/api/v1/conversations/{id}/images', 'post', 'Tin nhắn', 'uploadConversationImage', 'Upload một ảnh và gửi tin nhắn IMAGE',
    created=True, response='ChatMessage' if 'ChatMessage' in schemas else obj({'messageId': ID, 'conversationId': ID, 'senderId': ID, 'content': text(), 'messageType': text(enum=['IMAGE']), 'isRead': dict(type='boolean'), 'createdAt': TIME}),
    description='Chỉ hai người tham gia ACTIVE. JPEG/PNG, tối đa 5MB và 20 megapixel; giải mã/nén lại thành JPEG, lưu DB. Response content là URL API riêng tư; đọc ảnh bằng Bearer rồi tạo Blob URL trên frontend.')
operation['requestBody'] = dict(required=True, content={'multipart/form-data': {'schema': obj({'file': dict(type='string', format='binary')}, ['file'])}})
endpoint('/api/v1/conversations/{id}/images/{imageId}', 'get', 'Tin nhắn', 'getConversationImage', 'Đọc ảnh chat riêng tư', binary=True,
    description='Chỉ hai người trong đúng hội thoại, trả image/jpeg và Cache-Control: no-store; người ngoài/Admin không tham gia nhận 404.')

schemas['BatchItemModeration'] = obj({'ids': dict(type='array', minItems=1, maxItems=20, items=ID),
    'decision': text(enum=['approve', 'reject']), 'reasons': dict(type='array', maxItems=10, items=text(500, minLength=1)), 'note': text(500)}, ['ids', 'decision'])
endpoint('/api/v1/admin/items/batch/moderation', 'put', 'Quản trị bài đăng', 'batchModerateItems',
    'Duyệt hoặc từ chối tối đa 20 bài trong một transaction', obj({'updatedCount': dict(type='integer'), 'ids': dict(type='array', items=text())}), 'BatchItemModeration',
    description='Tất cả bài phải PENDING. Một bài không hợp lệ làm rollback toàn bộ. Lý do ghép từ reasons/note tối đa 500 ký tự, bắt buộc khi reject; ids trùng được gộp.')

dashboard = schemas.get('AdminDashboard', schemas.get('AdminDashboardResponse', {}))
for name, schema in schemas.items():
    properties = schema.get('properties', {})
    if 'topSubjects' in properties and 'newItems' in properties:
        properties.update(newMembers=dict(type='integer', format='int64'), giveawayItems=dict(type='integer', format='int64'),
            giveawayShare=dict(type='number'), dailyItems=dict(type='array', items=obj({'day': text(format='date'), 'count': dict(type='integer', format='int64')})))
doc['info']['version'] = '1.7.0'
doc['info']['description'] += '\n\nBản 1.7.0 bổ sung quản lý tài khoản/danh mục, nhật ký Admin, thông báo có idempotency, Geoapify/điểm hẹn và ảnh chat; ảnh bài đăng mới lưu bền vững trong database.' if 'Bản 1.7.0' not in doc['info']['description'] else ''
for tag in ['Quản lý tài khoản', 'Quản lý danh mục', 'Nhật ký quản trị', 'Thông báo', 'Bản đồ và điểm hẹn']:
    if not any(value['name'] == tag for value in doc.get('tags', [])):
        doc.setdefault('tags', []).append(dict(name=tag))
operations = [value['operationId'] for item in doc['paths'].values() for method, value in item.items() if method in ('get', 'put', 'post', 'delete', 'patch')]
assert len(operations) == len(set(operations)), 'Duplicate operationId'
path.write_text(json.dumps(doc, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(f'OpenAPI 1.7.0: {len(doc["paths"])} paths, {len(operations)} operations.')
