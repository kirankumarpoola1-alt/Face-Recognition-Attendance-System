from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime, date
import pytz
import cv2
import numpy as np
import face_recognition
import base64
import os
import pickle
import warnings
from pymongo import MongoClient
from pymongo.errors import ConnectionFailure
warnings.filterwarnings("ignore")

# ─────────────────── APP INIT ───────────────────
IST = pytz.timezone('Asia/Kolkata')
def now_ist():
    return datetime.now(IST).replace(tzinfo=None)

app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///attendance.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['JWT_SECRET_KEY'] = 'face-attendance-secret-key-2024'
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = False

CORS(app, origins="*")
db = SQLAlchemy(app)
jwt = JWTManager(app)

ENCODINGS_DIR = 'face_encodings'
os.makedirs(ENCODINGS_DIR, exist_ok=True)

# ─────────────────── MONGODB CONNECTION ───────────────────
MONGO_URI = os.environ.get(
    'MONGO_URI',
    'Your Mongo url /face_attendance?retryWrites=true&w=majority'
)

try:
    mongo_client = MongoClient(MONGO_URI, serverSelectionTimeoutMS=5000)
    mongo_client.admin.command('ping')          # verify connection
    mongo_db = mongo_client['face_attendance']
    print("✅ MongoDB Connected Successfully")
except ConnectionFailure as e:
    mongo_client = None
    mongo_db     = None
    print(f"❌ MongoDB Connection Error: {e}")

# ═══════════════════════════════════════════════
#  MODELS  (SQLite — primary data store)
# ═══════════════════════════════════════════════

class Admin(db.Model):
    id         = db.Column(db.Integer, primary_key=True)
    name       = db.Column(db.String(100), nullable=False)
    email      = db.Column(db.String(120), unique=True, nullable=False)
    password   = db.Column(db.String(200), nullable=False)
    college    = db.Column(db.String(200))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Student(db.Model):
    id              = db.Column(db.Integer, primary_key=True)
    student_id      = db.Column(db.String(50), unique=True, nullable=False)
    name            = db.Column(db.String(100), nullable=False)
    email           = db.Column(db.String(120))
    department      = db.Column(db.String(100))
    year            = db.Column(db.String(20))
    section         = db.Column(db.String(10))
    phone           = db.Column(db.String(20))
    face_registered = db.Column(db.Boolean, default=False)
    admin_id        = db.Column(db.Integer, db.ForeignKey('admin.id'))
    created_at      = db.Column(db.DateTime, default=datetime.utcnow)

class Attendance(db.Model):
    id           = db.Column(db.Integer, primary_key=True)
    student_id   = db.Column(db.String(50), nullable=False)
    student_name = db.Column(db.String(100))
    date         = db.Column(db.Date, default=date.today)
    time_in      = db.Column(db.DateTime, default=now_ist)
    subject      = db.Column(db.String(100))
    department   = db.Column(db.String(100))
    admin_id     = db.Column(db.Integer, db.ForeignKey('admin.id'))

# ═══════════════════════════════════════════════
#  MONGODB STATUS ROUTE
# ═══════════════════════════════════════════════

@app.route('/api/mongo-status', methods=['GET'])
def mongo_status():
    if mongo_client is None:
        return jsonify({'status': 'disconnected', 'message': '❌ MongoDB not connected'}), 503
    try:
        mongo_client.admin.command('ping')
        return jsonify({'status': 'connected', 'message': '✅ MongoDB Connected Successfully'})
    except Exception as e:
        return jsonify({'status': 'error', 'message': f'❌ MongoDB Error: {str(e)}'}), 503

# ═══════════════════════════════════════════════
#  AUTH ROUTES
# ═══════════════════════════════════════════════

@app.route('/api/signup', methods=['POST'])
def signup():
    try:
        data     = request.json
        name     = data.get('name', '')
        email    = data.get('email', '')
        password = data.get('password', '')
        college  = data.get('college', '')

        if Admin.query.filter_by(email=email).first():
            return jsonify({'error': 'Email already registered'}), 400

        hashed = generate_password_hash(password)
        admin  = Admin(name=name, email=email, password=hashed, college=college)
        db.session.add(admin)
        db.session.commit()

        # ── Mirror to MongoDB ──
        if mongo_db is not None:
            try:
                mongo_db['admins'].update_one(
                    {'email': email},
                    {'$set': {
                        'name': name, 'email': email, 'college': college,
                        'sqlite_id': admin.id, 'created_at': datetime.utcnow()
                    }},
                    upsert=True
                )
            except Exception as e:
                print(f'MongoDB admin sync error: {e}')

        token = create_access_token(identity=str(admin.id))
        return jsonify({
            'token': token,
            'admin': {'id': admin.id, 'name': admin.name, 'email': admin.email, 'college': admin.college}
        })
    except Exception as e:
        print('Signup error:', e)
        return jsonify({'error': 'Server Error'}), 500


@app.route('/api/login', methods=['POST'])
def login():
    try:
        data     = request.json
        email    = data.get('email', '')
        password = data.get('password', '')

        admin = Admin.query.filter_by(email=email).first()
        if not admin or not check_password_hash(admin.password, password):
            return jsonify({'error': 'Invalid credentials'}), 401

        token = create_access_token(identity=str(admin.id))
        return jsonify({
            'token': token,
            'admin': {'id': admin.id, 'name': admin.name, 'email': admin.email, 'college': admin.college}
        })
    except Exception as e:
        print('Login error:', e)
        return jsonify({'error': 'Server Error'}), 500


@app.route('/api/me', methods=['GET'])
@jwt_required()
def me():
    try:
        admin_id = int(get_jwt_identity())
        admin    = Admin.query.get(admin_id)
        if not admin:
            return jsonify({'error': 'Admin not found'}), 404
        return jsonify({'id': admin.id, 'name': admin.name, 'email': admin.email, 'college': admin.college})
    except Exception as e:
        print('Me error:', e)
        return jsonify({'error': 'Server Error'}), 500

# ═══════════════════════════════════════════════
#  STUDENT ROUTES
# ═══════════════════════════════════════════════

@app.route('/api/students', methods=['GET'])
@jwt_required()
def get_students():
    try:
        admin_id = int(get_jwt_identity())
        students = Student.query.filter_by(admin_id=admin_id).order_by(Student.created_at.desc()).all()
        return jsonify([{
            'id': s.id, 'student_id': s.student_id, 'name': s.name,
            'email': s.email, 'department': s.department, 'year': s.year,
            'section': s.section, 'phone': s.phone,
            'face_registered': s.face_registered,
            'created_at': s.created_at.isoformat()
        } for s in students])
    except Exception as e:
        print('Get students error:', e)
        return jsonify({'error': 'Server Error'}), 500


@app.route('/api/students', methods=['POST'])
@jwt_required()
def add_student():
    try:
        admin_id = int(get_jwt_identity())
        data     = request.json

        if not data.get('student_id') or not data.get('name'):
            return jsonify({'error': 'student_id and name are required'}), 400

        if Student.query.filter_by(student_id=data['student_id']).first():
            return jsonify({'error': 'Student ID already exists'}), 400

        student = Student(
            student_id = data['student_id'],
            name       = data['name'],
            email      = data.get('email', ''),
            department = data.get('department', ''),
            year       = data.get('year', ''),
            section    = data.get('section', ''),
            phone      = data.get('phone', ''),
            admin_id   = admin_id
        )
        db.session.add(student)
        db.session.commit()

        # ── Mirror to MongoDB ──
        if mongo_db is not None:
            try:
                mongo_db['students'].update_one(
                    {'student_id': student.student_id},
                    {'$set': {
                        'student_id': student.student_id, 'name': student.name,
                        'email': student.email, 'department': student.department,
                        'year': student.year, 'section': student.section,
                        'phone': student.phone, 'admin_id': admin_id,
                        'face_registered': False, 'sqlite_id': student.id,
                        'created_at': datetime.utcnow()
                    }},
                    upsert=True
                )
            except Exception as e:
                print(f'MongoDB student sync error: {e}')

        return jsonify({'message': 'Student added successfully', 'id': student.id})
    except Exception as e:
        print('Add student error:', e)
        return jsonify({'error': 'Server Error'}), 500


@app.route('/api/students/<int:sid>', methods=['PUT'])
@jwt_required()
def update_student(sid):
    try:
        student = Student.query.get_or_404(sid)
        data    = request.json
        for field in ['name', 'email', 'department', 'year', 'section', 'phone']:
            if field in data:
                setattr(student, field, data[field])
        db.session.commit()

        # ── Mirror to MongoDB ──
        if mongo_db is not None:
            try:
                mongo_db['students'].update_one(
                    {'student_id': student.student_id},
                    {'$set': {k: data[k] for k in ['name','email','department','year','section','phone'] if k in data}}
                )
            except Exception as e:
                print(f'MongoDB student update error: {e}')

        return jsonify({'message': 'Updated successfully'})
    except Exception as e:
        print('Update student error:', e)
        return jsonify({'error': 'Server Error'}), 500


@app.route('/api/students/<int:sid>', methods=['DELETE'])
@jwt_required()
def delete_student(sid):
    try:
        student  = Student.query.get_or_404(sid)
        enc_path = os.path.join(ENCODINGS_DIR, f"{student.student_id}.pkl")
        if os.path.exists(enc_path):
            os.remove(enc_path)

        # ── Mirror to MongoDB ──
        if mongo_db is not None:
            try:
                mongo_db['students'].delete_one({'student_id': student.student_id})
            except Exception as e:
                print(f'MongoDB student delete error: {e}')

        db.session.delete(student)
        db.session.commit()
        return jsonify({'message': 'Deleted successfully'})
    except Exception as e:
        print('Delete student error:', e)
        return jsonify({'error': 'Server Error'}), 500

# ═══════════════════════════════════════════════
#  FACE REGISTRATION
# ═══════════════════════════════════════════════

@app.route('/api/register-face', methods=['POST'])
@jwt_required()
def register_face():
    try:
        data       = request.json
        student_id = data['student_id']
        image_data = data['image']   # base64

        student = Student.query.filter_by(student_id=student_id).first()
        if not student:
            return jsonify({'error': 'Student not found'}), 404

        # Decode image
        img_bytes = base64.b64decode(image_data.split(',')[1] if ',' in image_data else image_data)
        nparr     = np.frombuffer(img_bytes, np.uint8)
        img       = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        rgb_img   = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)

        # Detect face
        face_locs = face_recognition.face_locations(rgb_img)
        if not face_locs:
            return jsonify({'error': 'No face detected. Ensure good lighting and face the camera directly.'}), 400
        if len(face_locs) > 1:
            return jsonify({'error': 'Multiple faces detected. Only one person should be in frame.'}), 400

        encoding = face_recognition.face_encodings(rgb_img, face_locs)[0]

        # Save encoding to disk
        enc_path = os.path.join(ENCODINGS_DIR, f"{student_id}.pkl")
        with open(enc_path, 'wb') as f:
            pickle.dump({'encoding': encoding, 'name': student.name, 'student_id': student_id}, f)

        student.face_registered = True
        db.session.commit()

        # ── Mirror to MongoDB ──
        if mongo_db is not None:
            try:
                mongo_db['students'].update_one(
                    {'student_id': student_id},
                    {'$set': {'face_registered': True}}
                )
            except Exception as e:
                print(f'MongoDB face-register sync error: {e}')

        return jsonify({'message': f'Face registered successfully for {student.name}!'})
    except Exception as e:
        print('Register face error:', e)
        return jsonify({'error': 'Server Error'}), 500

# ═══════════════════════════════════════════════
#  LIVE ATTENDANCE / FACE RECOGNITION
# ═══════════════════════════════════════════════

def load_all_encodings(admin_id):
    students        = Student.query.filter_by(admin_id=admin_id, face_registered=True).all()
    known_encodings = []
    known_ids       = []
    known_names     = []
    for s in students:
        enc_path = os.path.join(ENCODINGS_DIR, f"{s.student_id}.pkl")
        if os.path.exists(enc_path):
            with open(enc_path, 'rb') as f:
                data = pickle.load(f)
            known_encodings.append(data['encoding'])
            known_ids.append(s.student_id)
            known_names.append(s.name)
    return known_encodings, known_ids, known_names


@app.route('/api/recognize', methods=['POST'])
@jwt_required()
def recognize_face():
    try:
        admin_id   = int(get_jwt_identity())
        data       = request.json
        image_data = data['image']
        subject    = data.get('subject', 'General')

        img_bytes = base64.b64decode(image_data.split(',')[1] if ',' in image_data else image_data)
        nparr     = np.frombuffer(img_bytes, np.uint8)
        img       = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        rgb_img   = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)

        known_encodings, known_ids, known_names = load_all_encodings(admin_id)
        if not known_encodings:
            return jsonify({'results': [], 'message': 'No registered faces found'})

        face_locs = face_recognition.face_locations(rgb_img)
        results   = []

        if face_locs:
            face_encs = face_recognition.face_encodings(rgb_img, face_locs)
            for (top, right, bottom, left), enc in zip(face_locs, face_encs):
                distances = face_recognition.face_distance(known_encodings, enc)
                best_idx  = int(np.argmin(distances))
                if distances[best_idx] < 0.5:
                    sid   = known_ids[best_idx]
                    sname = known_names[best_idx]
                    today = date.today()
                    existing = Attendance.query.filter_by(
                        student_id=sid, date=today, subject=subject, admin_id=admin_id
                    ).first()
                    if not existing:
                        s = Student.query.filter_by(student_id=sid).first()
                        att = Attendance(
                            student_id=sid, student_name=sname,
                            subject=subject, admin_id=admin_id,
                            time_in=now_ist(),
                            department=s.department if s else ''
                        )
                        db.session.add(att)
                        db.session.commit()

                        # ── Mirror attendance to MongoDB ──
                        if mongo_db is not None:
                            try:
                                mongo_db['attendance'].insert_one({
                                    'student_id':   sid,
                                    'student_name': sname,
                                    'subject':      subject,
                                    'department':   s.department if s else '',
                                    'admin_id':     admin_id,
                                    'date':         today.isoformat(),
                                    'time_in':      now_ist().strftime('%I:%M:%S %p'),
                                    'status':       'present',
                                    'sqlite_id':    att.id,
                                    'created_at':   datetime.utcnow()
                                })
                            except Exception as e:
                                print(f'MongoDB attendance sync error: {e}')

                        status = 'marked'
                    else:
                        status = 'already_marked'

                    results.append({
                        'student_id': sid, 'name': sname, 'status': status,
                        'confidence': round((1 - distances[best_idx]) * 100, 1),
                        'box': {'top': top, 'right': right, 'bottom': bottom, 'left': left}
                    })
                else:
                    results.append({
                        'student_id': None, 'name': 'Unknown',
                        'status': 'unknown', 'confidence': 0,
                        'box': {'top': top, 'right': right, 'bottom': bottom, 'left': left}
                    })

        return jsonify({'results': results})
    except Exception as e:
        print('Recognize error:', e)
        return jsonify({'error': 'Server Error'}), 500

# ═══════════════════════════════════════════════
#  ATTENDANCE ROUTES
# ═══════════════════════════════════════════════

@app.route('/api/attendance', methods=['GET'])
@jwt_required()
def get_attendance():
    try:
        admin_id = int(get_jwt_identity())
        date_str = request.args.get('date')
        subject  = request.args.get('subject')
        dept     = request.args.get('department')

        query = Attendance.query.filter_by(admin_id=admin_id)
        if date_str:
            query = query.filter_by(date=datetime.strptime(date_str, '%Y-%m-%d').date())
        if subject:
            query = query.filter_by(subject=subject)
        if dept:
            query = query.filter_by(department=dept)

        records = query.order_by(Attendance.time_in.desc()).all()
        return jsonify([{
            'id':           r.id,
            'student_id':   r.student_id,
            'student_name': r.student_name,
            'date':         r.date.isoformat(),
            'time_in':      r.time_in.strftime('%I:%M:%S %p'),
            'subject':      r.subject,
            'department':   r.department
        } for r in records])
    except Exception as e:
        print('Get attendance error:', e)
        return jsonify({'error': 'Server Error'}), 500


@app.route('/api/attendance/stats', methods=['GET'])
@jwt_required()
def attendance_stats():
    try:
        admin_id         = int(get_jwt_identity())
        total_students   = Student.query.filter_by(admin_id=admin_id).count()
        registered_faces = Student.query.filter_by(admin_id=admin_id, face_registered=True).count()
        today_count      = Attendance.query.filter_by(admin_id=admin_id, date=date.today()).count()
        total_records    = Attendance.query.filter_by(admin_id=admin_id).count()
        return jsonify({
            'total_students':   total_students,
            'registered_faces': registered_faces,
            'today_attendance': today_count,
            'total_records':    total_records
        })
    except Exception as e:
        print('Stats error:', e)
        return jsonify({'error': 'Server Error'}), 500


@app.route('/api/attendance/<int:aid>', methods=['DELETE'])
@jwt_required()
def delete_attendance(aid):
    try:
        record = Attendance.query.get_or_404(aid)

        # ── Mirror delete to MongoDB ──
        if mongo_db is not None:
            try:
                mongo_db['attendance'].delete_one({'sqlite_id': aid})
            except Exception as e:
                print(f'MongoDB attendance delete error: {e}')

        db.session.delete(record)
        db.session.commit()
        return jsonify({'message': 'Deleted'})
    except Exception as e:
        print('Delete attendance error:', e)
        return jsonify({'error': 'Server Error'}), 500

# ═══════════════════════════════════════════════
#  SERVER START
# ═══════════════════════════════════════════════
if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True, port=5000, use_reloader=False)