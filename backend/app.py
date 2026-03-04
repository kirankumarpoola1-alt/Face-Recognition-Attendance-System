from flask import Flask, request, jsonify, Response
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager, create_access_token, jwt_required, get_jwt_identity
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime, date
import pytz
from pymongo import MongoClient
from pymongo.errors import ConnectionFailure
import cv2
import numpy as np
import face_recognition
import base64
import json
import os
import pickle
import warnings
warnings.filterwarnings("ignore")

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

# ─────────────────── MODELS ───────────────────
class Admin(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password = db.Column(db.String(200), nullable=False)
    college = db.Column(db.String(200))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Student(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.String(50), unique=True, nullable=False)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120))
    department = db.Column(db.String(100))
    year = db.Column(db.String(20))
    section = db.Column(db.String(10))
    phone = db.Column(db.String(20))
    face_registered = db.Column(db.Boolean, default=False)
    admin_id = db.Column(db.Integer, db.ForeignKey('admin.id'))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Attendance(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    student_id = db.Column(db.String(50), nullable=False)
    student_name = db.Column(db.String(100))
    date = db.Column(db.Date, default=date.today)
    time_in = db.Column(db.DateTime, default=now_ist)
    subject = db.Column(db.String(100))
    department = db.Column(db.String(100))
    admin_id = db.Column(db.Integer, db.ForeignKey('admin.id'))

# ─────────────────── STUDENT ROUTES ───────────────────
@app.route('/api/students', methods=['GET'])
@jwt_required()
def get_students():
    admin_id = int(get_jwt_identity())
    students = Student.query.filter_by(admin_id=admin_id).all()
    return jsonify([{
        'id': s.id, 'student_id': s.student_id, 'name': s.name,
        'email': s.email, 'department': s.department, 'year': s.year,
        'section': s.section, 'phone': s.phone, 'face_registered': s.face_registered,
        'created_at': s.created_at.isoformat()
    } for s in students])

@app.route('/api/students', methods=['POST'])
@jwt_required()
def add_student():
    admin_id = int(get_jwt_identity())
    data = request.json
    if Student.query.filter_by(student_id=data['student_id']).first():
        return jsonify({'error': 'Student ID already exists'}), 400
    student = Student(
        student_id=data['student_id'], name=data['name'],
        email=data.get('email', ''), department=data.get('department', ''),
        year=data.get('year', ''), section=data.get('section', ''),
        phone=data.get('phone', ''), admin_id=admin_id
    )
    db.session.add(student)
    db.session.commit()
    return jsonify({'message': 'Student added successfully', 'id': student.id})

@app.route('/api/students/<int:sid>', methods=['PUT'])
@jwt_required()
def update_student(sid):
    student = Student.query.get_or_404(sid)
    data = request.json
    for field in ['name', 'email', 'department', 'year', 'section', 'phone']:
        if field in data:
            setattr(student, field, data[field])
    db.session.commit()
    return jsonify({'message': 'Updated successfully'})

@app.route('/api/students/<int:sid>', methods=['DELETE'])
@jwt_required()
def delete_student(sid):
    student = Student.query.get_or_404(sid)
    # Remove face encoding
    enc_path = os.path.join(ENCODINGS_DIR, f"{student.student_id}.pkl")
    if os.path.exists(enc_path):
        os.remove(enc_path)
    db.session.delete(student)
    db.session.commit()
    return jsonify({'message': 'Deleted successfully'})

# ─────────────────── FACE REGISTRATION ───────────────────
@app.route('/api/register-face', methods=['POST'])
@jwt_required()
def register_face():
    data = request.json
    student_id = data['student_id']
    image_data = data['image']  # base64

    student = Student.query.filter_by(student_id=student_id).first()
    if not student:
        return jsonify({'error': 'Student not found'}), 404

    # Decode image
    img_bytes = base64.b64decode(image_data.split(',')[1] if ',' in image_data else image_data)
    nparr = np.frombuffer(img_bytes, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    rgb_img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)

    # Get face encodings
    face_locs = face_recognition.face_locations(rgb_img)
    if not face_locs:
        return jsonify({'error': 'No face detected. Please ensure good lighting and face the camera directly.'}), 400
    if len(face_locs) > 1:
        return jsonify({'error': 'Multiple faces detected. Please ensure only one person is in frame.'}), 400

    encoding = face_recognition.face_encodings(rgb_img, face_locs)[0]

    # Save encoding
    enc_path = os.path.join(ENCODINGS_DIR, f"{student_id}.pkl")
    with open(enc_path, 'wb') as f:
        pickle.dump({'encoding': encoding, 'name': student.name, 'student_id': student_id}, f)

    student.face_registered = True
    db.session.commit()
    return jsonify({'message': f'Face registered successfully for {student.name}!'})

# ─────────────────── LIVE ATTENDANCE ───────────────────
def load_all_encodings(admin_id):
    admin_students = Student.query.filter_by(admin_id=admin_id, face_registered=True).all()
    known_encodings = []
    known_ids = []
    known_names = []
    for s in admin_students:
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
    admin_id = int(get_jwt_identity())
    data = request.json
    image_data = data['image']
    subject = data.get('subject', 'General')

    img_bytes = base64.b64decode(image_data.split(',')[1] if ',' in image_data else image_data)
    nparr = np.frombuffer(img_bytes, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    rgb_img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)

    known_encodings, known_ids, known_names = load_all_encodings(admin_id)
    if not known_encodings:
        return jsonify({'results': [], 'message': 'No registered faces found'})

    face_locs = face_recognition.face_locations(rgb_img)
    results = []

    if face_locs:
        face_encs = face_recognition.face_encodings(rgb_img, face_locs)
        for (top, right, bottom, left), enc in zip(face_locs, face_encs):
            distances = face_recognition.face_distance(known_encodings, enc)
            best_idx = np.argmin(distances)
            if distances[best_idx] < 0.5:
                sid = known_ids[best_idx]
                sname = known_names[best_idx]
                # Check if already marked today
                today = date.today()
                existing = Attendance.query.filter_by(
                    student_id=sid, date=today, subject=subject, admin_id=admin_id
                ).first()
                if not existing:
                    att = Attendance(
                        student_id=sid, student_name=sname,
                        subject=subject, admin_id=admin_id,
                        time_in=now_ist(),
                        department=Student.query.filter_by(student_id=sid).first().department
                    )
                    db.session.add(att)
                    db.session.commit()
                    status = 'marked'
                else:
                    status = 'already_marked'
                results.append({
                    'student_id': sid, 'name': sname,
                    'status': status, 'confidence': round((1 - distances[best_idx]) * 100, 1),
                    'box': {'top': top, 'right': right, 'bottom': bottom, 'left': left}
                })
            else:
                results.append({
                    'student_id': None, 'name': 'Unknown',
                    'status': 'unknown', 'confidence': 0,
                    'box': {'top': top, 'right': right, 'bottom': bottom, 'left': left}
                })

    return jsonify({'results': results})

# ─────────────────── ATTENDANCE ROUTES ───────────────────
@app.route('/api/attendance', methods=['GET'])
@jwt_required()
def get_attendance():
    admin_id = int(get_jwt_identity())
    date_str = request.args.get('date')
    subject = request.args.get('subject')
    dept = request.args.get('department')

    query = Attendance.query.filter_by(admin_id=admin_id)
    if date_str:
        query = query.filter_by(date=datetime.strptime(date_str, '%Y-%m-%d').date())
    if subject:
        query = query.filter_by(subject=subject)
    if dept:
        query = query.filter_by(department=dept)

    records = query.order_by(Attendance.time_in.desc()).all()
    return jsonify([{
        'id': r.id, 'student_id': r.student_id, 'student_name': r.student_name,
        'date': r.date.isoformat(), 'time_in': r.time_in.strftime('%I:%M:%S %p'),
        'subject': r.subject, 'department': r.department
    } for r in records])

@app.route('/api/attendance/stats', methods=['GET'])
@jwt_required()
def attendance_stats():
    admin_id = int(get_jwt_identity())
    total_students = Student.query.filter_by(admin_id=admin_id).count()
    registered_faces = Student.query.filter_by(admin_id=admin_id, face_registered=True).count()
    today_count = Attendance.query.filter_by(admin_id=admin_id, date=date.today()).count()
    total_records = Attendance.query.filter_by(admin_id=admin_id).count()
    return jsonify({
        'total_students': total_students,
        'registered_faces': registered_faces,
        'today_attendance': today_count,
        'total_records': total_records
    })

@app.route('/api/attendance/<int:aid>', methods=['DELETE'])
@jwt_required()
def delete_attendance(aid):
    record = Attendance.query.get_or_404(aid)
    db.session.delete(record)
    db.session.commit()
    return jsonify({'message': 'Deleted'})

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True, port=5000, use_reloader=False)